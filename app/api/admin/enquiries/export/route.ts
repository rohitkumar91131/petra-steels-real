import { NextRequest, NextResponse } from "next/server";
import { privateHeaders, requireAdmin } from "../../../../../lib/admin-api";
import { serializeEnquiry, type EnquiryDocument } from "../../../../../lib/admin-enquiries";
import { enquiryCsvHeader, enquiryCsvRow } from "../../../../../lib/enquiry-csv";
import { enquiryStatuses, isEnquiryStatus } from "../../../../../lib/enquiry-types";
import { getDatabaseName, getMongoClient } from "../../../../../lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const status = request.nextUrl.searchParams.get("status") || "all";
  if (status !== "all" && !isEnquiryStatus(status)) {
    return NextResponse.json({ errorCode: "invalid_status" }, { status: 400, headers: privateHeaders });
  }

  try {
    const client = await getMongoClient();
    // Older enquiries without a valid status are displayed as pending in the dashboard.
    const filter = status === "all" ? {} : status === "pending"
      ? { status: { $nin: enquiryStatuses.filter((value) => value !== "pending") } }
      : { status };
    const cursor = client.db(getDatabaseName()).collection<EnquiryDocument>("contact_enquiries")
      .find(filter).sort({ createdAt: -1 });
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          controller.enqueue(encoder.encode(enquiryCsvHeader()));
          for await (const document of cursor) {
            controller.enqueue(encoder.encode(enquiryCsvRow(serializeEnquiry(document))));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        } finally {
          await cursor.close().catch(() => {});
        }
      },
      async cancel() { await cursor.close().catch(() => {}); },
    });
    const date = new Date().toISOString().slice(0, 10);
    return new Response(stream, { headers: {
      ...privateHeaders,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="petra-enquiries-${status}-${date}.csv"`,
      "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}
