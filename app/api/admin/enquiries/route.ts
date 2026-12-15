import { NextRequest, NextResponse } from "next/server";
import { privateHeaders, requireAdmin } from "../../../../lib/admin-api";
import { serializeEnquiry, type EnquiryDocument } from "../../../../lib/admin-enquiries";
import { getDatabaseName, getMongoClient } from "../../../../lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const client = await getMongoClient();
    const documents = await client.db(getDatabaseName())
      .collection<EnquiryDocument>("contact_enquiries")
      .find({}, { projection: {
        name: 1, email: 1, phone: 1, interest: 1, message: 1, createdAt: 1,
        productId: 1, productName: 1, productSlug: 1, status: 1, notes: 1, readAt: 1,
        collectionId: 1, collectionName: 1,
        locationUrl: 1, location: 1,
      } })
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json({ enquiries: documents.map(serializeEnquiry) }, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}
