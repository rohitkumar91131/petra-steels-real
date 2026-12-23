import { NextResponse } from "next/server";
import { getDatabaseName, getMongoClient } from "../../../lib/mongodb";
import { isGoogleMapsUrl } from "../../../lib/maps-url";
import collectionData from "../../../data/collection.json";
import productData from "../../../data/product.json";
import importedProductData from "../../../data/new-products.json";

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
  const location = field("location");
  const locationUrl = field("locationUrl");
  if (("location" in data && typeof data.location !== "string") || location.length > 2048 ||
      ("locationUrl" in data && typeof data.locationUrl !== "string") || (locationUrl && !isGoogleMapsUrl(locationUrl))) {
    return NextResponse.json({ error: "Invalid location" }, { status: 400 });
  }
  const isProductEnquiry = "productId" in data;
  const isCollectionEnquiry = "collectionId" in data;
  if (isProductEnquiry && isCollectionEnquiry) {
    return NextResponse.json({ error: "Choose a product or collection" }, { status: 400 });
  }
  const product = isProductEnquiry ? productData.products.find((item) => item.id === field("productId")) : undefined;
  const importedProduct = isProductEnquiry
    ? importedProductData.products.find((item) => item.id === field("productId") || `imported:${item.id}` === field("productId"))
    : undefined;
  const collection = isCollectionEnquiry
    ? collectionData.collections.find((item) => item.id === field("collectionId"))
    : !isProductEnquiry ? collectionData.collections.find((item) => item.name === field("interest")) : undefined;
  if (isProductEnquiry && !product && !importedProduct) {
    return NextResponse.json({ error: "Product not found" }, { status: 400 });
  }
  if (isCollectionEnquiry && !collection) {
    return NextResponse.json({ error: "Collection not found" }, { status: 400 });
  }
  const interest = product?.collection_name ?? collection?.name ?? importedProduct?.category ?? field("interest");
  const message = field("message");
  const phoneDigits = phone.replace(/\D/g, "");
  if (!name || name.length > 100 || !emailPattern.test(email) || email.length > 254 ||
      phone.length > 30 || ((isProductEnquiry || isCollectionEnquiry) && (!/^\+?[\d\s().-]+$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15)) ||
      (!isProductEnquiry && !interests.has(interest)) || message.length < 10 || message.length > 5000) {
    return NextResponse.json({ error: "Please check the submitted details" }, { status: 400 });
  }

  try {
    const client = await getMongoClient();
    await client.db(getDatabaseName()).collection("contact_enquiries").insertOne({
      name, email, phone, interest, message, createdAt: new Date(),
      status: "pending", notes: [], readAt: null,
      ...(location ? { location } : {}),
      ...(locationUrl ? { locationUrl } : {}),
      source: product || importedProduct ? "website-product-enquiry" : isCollectionEnquiry ? "website-collection-enquiry" : "website-contact-form",
      ...(product ? { productId: product.id, productName: product.name, productSlug: product.slug } : {}),
      ...(importedProduct ? { productId: importedProduct.id, productName: importedProduct.name, productSlug: importedProduct.slug, productCategory: importedProduct.category || importedProduct.categories?.[0] } : {}),
      ...(collection ? { collectionId: collection.id, collectionName: collection.name } : {}),
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to submit enquiry" }, { status: 503 });
  }
}
