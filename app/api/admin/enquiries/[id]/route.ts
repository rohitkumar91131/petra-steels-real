import { randomUUID } from "node:crypto";
import { ObjectId, type UpdateFilter } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { isSameOriginMutation, privateHeaders, requireAdmin } from "../../../../../lib/admin-api";
import { serializeEnquiry, type EnquiryDocument } from "../../../../../lib/admin-enquiries";
import { isEnquiryStatus } from "../../../../../lib/enquiry-types";
import { getDatabaseName, getMongoClient } from "../../../../../lib/mongodb";

export const runtime = "nodejs";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ errorCode: "invalid_origin" }, { status: 403, headers: privateHeaders });
  }
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return NextResponse.json({ errorCode: "invalid_id" }, { status: 400, headers: privateHeaders });
  }
  try {
    const client = await getMongoClient();
    const result = await client.db(getDatabaseName()).collection<EnquiryDocument>("contact_enquiries")
      .deleteOne({ _id: new ObjectId(id) });
    if (!result.deletedCount) return NextResponse.json({ errorCode: "not_found" }, { status: 404, headers: privateHeaders });
    return NextResponse.json({ ok: true }, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ errorCode: "invalid_origin" }, { status: 403, headers: privateHeaders });
  }

  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return NextResponse.json({ errorCode: "invalid_id" }, { status: 400, headers: privateHeaders });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 10_000) {
      return NextResponse.json({ errorCode: "request_too_large" }, { status: 413, headers: privateHeaders });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ errorCode: "invalid_request" }, { status: 400, headers: privateHeaders });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ errorCode: "invalid_request" }, { status: 400, headers: privateHeaders });
  }
  const data = body as Record<string, unknown>;
  const keys = Object.keys(data);
  const now = new Date();
  let update: UpdateFilter<EnquiryDocument>;
  if (keys.length === 1 && keys[0] === "status" && isEnquiryStatus(data.status)) {
    update = { $set: { status: data.status, updatedAt: now } };
  } else if (keys.length === 1 && keys[0] === "read" && data.read === true) {
    update = { $set: { readAt: now, updatedAt: now } };
  } else if (keys.length === 1 && keys[0] === "note" && typeof data.note === "string" &&
             data.note.trim().length > 0 && data.note.trim().length <= 2000) {
    update = {
      $set: { updatedAt: now },
      $push: { notes: { id: randomUUID(), text: data.note.trim(), createdAt: now } },
    };
  } else {
    return NextResponse.json({ errorCode: "invalid_update" }, { status: 400, headers: privateHeaders });
  }

  try {
    const client = await getMongoClient();
    const document = await client.db(getDatabaseName()).collection<EnquiryDocument>("contact_enquiries")
      .findOneAndUpdate({ _id: new ObjectId(id) }, update, { returnDocument: "after" });
    if (!document) return NextResponse.json({ errorCode: "not_found" }, { status: 404, headers: privateHeaders });
    return NextResponse.json({ enquiry: serializeEnquiry(document) }, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}
