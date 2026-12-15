import { NextResponse } from "next/server";
import { getDatabaseName, getMongoClient } from "../../../lib/mongodb";
import collectionData from "../../../data/collection.json";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const interests = new Set([...collectionData.collections.map((collection) => collection.name), "General enquiry"]);

export async function POST(request: Request) {
  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 10_000) {
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  if (typeof data.website === "string" && data.website.trim()) return NextResponse.json({ ok: true });
  const field = (key: string) => typeof data[key] === "string" ? data[key].trim() : "";
  const name = field("name");
  const email = field("email").toLowerCase();
  const phone = field("phone");
  const interest = field("interest");
  const message = field("message");
  if (!name || name.length > 100 || !emailPattern.test(email) || email.length > 254 ||
      phone.length > 30 || !interests.has(interest) || message.length < 10 || message.length > 5000) {
    return NextResponse.json({ error: "Please check the submitted details" }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    await client.db(getDatabaseName()).collection("contact_enquiries").insertOne({
      name, email, phone, interest, message, createdAt: new Date(), source: "website-contact-form",
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to submit enquiry" }, { status: 503 });
  }
}
