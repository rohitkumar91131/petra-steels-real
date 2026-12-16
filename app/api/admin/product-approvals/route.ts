import { NextRequest, NextResponse } from "next/server";
import { isSameOriginMutation, privateHeaders, requireAdmin } from "../../../../lib/admin-api";
import { productApprovalCatalog, productApprovalKeys } from "../../../../lib/product-approval-catalog";
import { getDatabaseName, getMongoClient } from "../../../../lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ApprovalStatus = "pending" | "approved" | "removed";
type ProductApprovalDocument = {
  _id: string;
  status: ApprovalStatus;
  productName: string;
  source: string;
  notes?: string;
  updatedAt: Date;
};

const collectionName = "product_approvals";

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const client = await getMongoClient();
    const documents = await client.db(getDatabaseName())
      .collection<ProductApprovalDocument>(collectionName)
      .find({}, { projection: { status: 1, notes: 1, updatedAt: 1 } })
      .toArray();
    const approvals = Object.fromEntries(documents.map((document) => [document._id, {
      status: document.status,
      notes: document.notes || "",
      updatedAt: document.updatedAt,
    }]));
    return NextResponse.json({ approvals }, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}

export async function PATCH(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ errorCode: "invalid_origin" }, { status: 403, headers: privateHeaders });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 20_000) {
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
  const { productKey, notes } = data;
  if (Object.keys(data).some((key) => !["productKey", "notes"].includes(key)) ||
      typeof productKey !== "string" || !productApprovalKeys.has(productKey) ||
      typeof notes !== "string" || notes.length > 3000) {
    return NextResponse.json({ errorCode: "invalid_notes" }, { status: 400, headers: privateHeaders });
  }

  const product = productApprovalCatalog.find((item) => item.productKey === productKey);
  if (!product) return NextResponse.json({ errorCode: "not_found" }, { status: 404, headers: privateHeaders });

  try {
    const updatedAt = new Date();
    const client = await getMongoClient();
    const collection = client.db(getDatabaseName()).collection<ProductApprovalDocument>(collectionName);
    const existing = await collection.findOne({ _id: productKey }, { projection: { status: 1 } });
    const status = existing?.status || "pending";
    await collection.updateOne(
      { _id: productKey },
      { $set: { notes, productName: product.name, source: product.source, updatedAt }, $setOnInsert: { status } },
      { upsert: true },
    );
    return NextResponse.json({ approval: { productKey, notes, status, updatedAt } }, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ errorCode: "invalid_origin" }, { status: 403, headers: privateHeaders });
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
  const { productKey, status } = data;
  if (Object.keys(data).some((key) => !["productKey", "status"].includes(key)) ||
      typeof productKey !== "string" || !productApprovalKeys.has(productKey) ||
      !["pending", "approved", "removed"].includes(String(status))) {
    return NextResponse.json({ errorCode: "invalid_update" }, { status: 400, headers: privateHeaders });
  }

  const product = productApprovalCatalog.find((item) => item.productKey === productKey);
  if (!product) return NextResponse.json({ errorCode: "not_found" }, { status: 404, headers: privateHeaders });

  try {
    const updatedAt = new Date();
    const client = await getMongoClient();
    await client.db(getDatabaseName()).collection<ProductApprovalDocument>(collectionName).updateOne(
      { _id: productKey },
      { $set: { status: status as ApprovalStatus, productName: product.name, source: product.source, updatedAt } },
      { upsert: true },
    );
    return NextResponse.json({ approval: { productKey, status, updatedAt } }, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ errorCode: "storage_unavailable" }, { status: 503, headers: privateHeaders });
  }
}
