import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { Document } from "mongodb";
import { getMongoClient } from "./mongodb";

export const ACCESS_COOKIE_NAME = "petra_admin_access";
export const REFRESH_COOKIE_NAME = "petra_admin_refresh";
export const ACCESS_TOKEN_LIFETIME_SECONDS = 15 * 60;
export const REFRESH_TOKEN_LIFETIME_SECONDS = 7 * 24 * 60 * 60;
const SESSION_MAX_LIFETIME_SECONDS = 30 * 24 * 60 * 60;
const SESSION_COLLECTION = "admin_sessions";

type TokenPayload = {
  iss?: string;
  aud?: string;
  sub: "admin";
  kind: "access" | "refresh";
  sid: string;
  jti?: string;
  iat: number;
  exp: number;
};

type AdminSession = Document & {
  _id: string;
  refreshHash: string;
  createdAt: Date;
  lastUsedAt: Date;
  expiresAt: Date;
  absoluteExpiresAt: Date;
};

const jwtHeader = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");

function getTokenSecret() {
  const secret = process.env.ADMIN_TOKEN_SECRET;
  if (!secret || secret.length < 32) throw new Error("ADMIN_TOKEN_SECRET must contain at least 32 characters");
  return Buffer.from(secret, "utf8");
}

function sign(input: string) {
  return createHmac("sha256", getTokenSecret()).update(input).digest("base64url");
}

function signToken(payload: TokenPayload) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const input = `${jwtHeader}.${encodedPayload}`;
  return `${input}.${sign(input)}`;
}

function readToken(token: string | undefined, allowExpired = false): TokenPayload | null {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payloadPart, suppliedSignature] = parts;
    const input = `${header}.${payloadPart}`;
    const expected = Buffer.from(sign(input));
    const supplied = Buffer.from(suppliedSignature);
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;

    const parsedHeader = JSON.parse(Buffer.from(header, "base64url").toString("utf8")) as { alg?: string; typ?: string };
    const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8")) as TokenPayload;
    if (parsedHeader.alg !== "HS256" || parsedHeader.typ !== "JWT" || payload.sub !== "admin") return null;
    if (payload.iss !== "petra-steel-door" || payload.aud !== "petra-admin") return null;
    if (typeof payload.sid !== "string" || !payload.sid || !["access", "refresh"].includes(payload.kind)) return null;
    if (!Number.isInteger(payload.exp) || !Number.isInteger(payload.iat)) return null;
    if (!allowExpired && payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function refreshHash(jti: string) {
  return createHash("sha256").update(jti).digest("hex");
}

export function verifyAdminPassword(candidate: string, password: string) {
  const expected = createHmac("sha256", "petra-admin-password-check").update(password).digest();
  const actual = createHmac("sha256", "petra-admin-password-check").update(candidate).digest();
  return timingSafeEqual(expected, actual);
}

export async function allowAdminLogin(clientAddress: string) {
  const windowMs = 15 * 60 * 1000;
  const window = Math.floor(Date.now() / windowMs);
  const expiresAt = new Date((window + 1) * windowMs);
  const addressHash = createHmac("sha256", getTokenSecret()).update(clientAddress).digest("hex");
  const client = await getMongoClient();
  const attempts = client.db(process.env.MONGODB_DB || "petra_steel")
    .collection<{ _id: string; attempts: number; expiresAt: Date }>("admin_login_attempts");
  await attempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  async function count(key: string) {
    const entry = await attempts.findOneAndUpdate(
      { _id: key },
      { $inc: { attempts: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, returnDocument: "after" },
    );
    return entry?.attempts ?? Infinity;
  }

  // The global limit also applies when a proxy supplies an untrusted client IP.
  if (await count(`global:${window}`) > 100) return false;
  return await count(`${window}:${addressHash}`) <= 10;
}

function issueTokenPair(sid: string, jti: string, refreshExpiresAt: Date) {
  const now = Math.floor(Date.now() / 1000);
  const absoluteRefreshExp = Math.floor(refreshExpiresAt.getTime() / 1000);
  const accessToken = signToken({
    iss: "petra-steel-door", aud: "petra-admin", sub: "admin", kind: "access", sid, iat: now,
    exp: now + ACCESS_TOKEN_LIFETIME_SECONDS,
  });
  const refreshToken = signToken({
    iss: "petra-steel-door", aud: "petra-admin", sub: "admin", kind: "refresh", sid, jti, iat: now, exp: absoluteRefreshExp,
  });
  return {
    accessToken,
    refreshToken,
    accessMaxAge: ACCESS_TOKEN_LIFETIME_SECONDS,
    refreshMaxAge: Math.max(0, absoluteRefreshExp - now),
  };
}

export async function createAdminTokenPair() {
  getTokenSecret();
  const sid = randomUUID();
  const jti = randomUUID();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + REFRESH_TOKEN_LIFETIME_SECONDS * 1000);
  const absoluteExpiresAt = new Date(now.getTime() + SESSION_MAX_LIFETIME_SECONDS * 1000);
  const client = await getMongoClient();
  const sessions = client.db(process.env.MONGODB_DB || "petra_steel").collection<AdminSession>(SESSION_COLLECTION);
  await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await sessions.insertOne({
    _id: sid,
    refreshHash: refreshHash(jti),
    createdAt: now,
    lastUsedAt: now,
    expiresAt,
    absoluteExpiresAt,
  });
  return issueTokenPair(sid, jti, expiresAt);
}

export async function rotateAdminRefreshToken(token: string | undefined) {
  const payload = readToken(token);
  if (!payload || payload.kind !== "refresh" || typeof payload.jti !== "string" || !payload.jti) return null;

  const now = new Date();
  const nextJti = randomUUID();
  const client = await getMongoClient();
  const sessions = client.db(process.env.MONGODB_DB || "petra_steel").collection<AdminSession>(SESSION_COLLECTION);
  const session = await sessions.findOne({
    _id: payload.sid,
    refreshHash: refreshHash(payload.jti),
    expiresAt: { $gt: now },
    absoluteExpiresAt: { $gt: now },
  }, { projection: { absoluteExpiresAt: 1 } });
  if (!session?.absoluteExpiresAt) return null;

  const expiresAt = new Date(Math.min(
    now.getTime() + REFRESH_TOKEN_LIFETIME_SECONDS * 1000,
    new Date(session.absoluteExpiresAt).getTime(),
  ));
  const result = await sessions.updateOne({
    _id: payload.sid,
    refreshHash: refreshHash(payload.jti),
    expiresAt: { $gt: now },
    absoluteExpiresAt: { $gt: now },
  }, { $set: { refreshHash: refreshHash(nextJti), expiresAt, lastUsedAt: now } });
  if (result.modifiedCount !== 1) return null;
  return issueTokenPair(payload.sid, nextJti, expiresAt);
}

export async function authenticateAdminAccessToken(token: string | undefined) {
  const payload = readToken(token);
  if (!payload || payload.kind !== "access") return null;

  const now = new Date();
  const client = await getMongoClient();
  const session = await client.db(process.env.MONGODB_DB || "petra_steel")
    .collection<AdminSession>(SESSION_COLLECTION)
    .findOne({ _id: payload.sid, expiresAt: { $gt: now }, absoluteExpiresAt: { $gt: now } }, { projection: { _id: 1 } });
  return session ? payload.sid : null;
}

export async function revokeAdminSession(accessToken?: string, refreshToken?: string) {
  const access = readToken(accessToken, true);
  const refresh = readToken(refreshToken, true);
  const sid = refresh?.kind === "refresh" ? refresh.sid : access?.kind === "access" ? access.sid : null;
  if (!sid) return;

  const client = await getMongoClient();
  await client.db(process.env.MONGODB_DB || "petra_steel").collection<AdminSession>(SESSION_COLLECTION).deleteOne({ _id: sid });
}
