import type { ObjectId } from "mongodb";
import productData from "../data/product.json";
import importedProductData from "../data/new-products.json";
import collectionData from "../data/collection.json";
import { getImportedProductImages } from "./imported-product-images";
import { isEnquiryStatus, type AdminEnquiry, type EnquiryStatus } from "./enquiry-types";
import { isGoogleMapsUrl } from "./maps-url";

export type EnquiryDocument = {
  _id: ObjectId;
  name: string;
  email: string;
  phone?: string;
  interest: string;
  message: string;
  createdAt: Date | string;
  status?: EnquiryStatus;
  readAt?: Date | null;
  notes?: { id: string; text: string; createdAt: Date | string }[];
  productId?: string;
  productName?: string;
  productSlug?: string;
  collectionId?: string;
  collectionName?: string;
  locationUrl?: string;
  location?: string;
  updatedAt?: Date;
};

export function serializeEnquiry(document: EnquiryDocument): AdminEnquiry {
  const product = productData.products.find((item) => item.id === document.productId);
  const importedProduct = importedProductData.products.find((item) =>
    item.id === document.productId || `imported:${item.id}` === document.productId,
  );
  const collection = collectionData.collections.find((item) => item.id === document.collectionId);
  const isoDate = (value: Date | string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  };
  return {
    id: document._id.toString(),
    name: document.name,
    email: document.email,
    phone: document.phone || "",
    interest: document.interest,
    message: document.message,
    createdAt: isoDate(document.createdAt),
    status: isEnquiryStatus(document.status) ? document.status : "pending",
    isNew: document.readAt === null,
    ...(typeof document.location === "string" && document.location.trim() ? { location: document.location } : {}),
    ...(typeof document.locationUrl === "string" && isGoogleMapsUrl(document.locationUrl) ? { locationUrl: document.locationUrl } : {}),
    notes: (document.notes || []).map((note) => ({ ...note, createdAt: isoDate(note.createdAt) })),
    ...(product ? {
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      productImage: product.image,
    } : document.productId ? {
      productId: importedProduct?.id || document.productId,
      productName: importedProduct?.name || document.productName,
      productSlug: importedProduct?.slug || document.productSlug,
      productImage: importedProduct ? getImportedProductImages(importedProduct.id)[0] : undefined,
    } : {}),
    ...(collection ? {
      collectionId: collection.id, collectionName: collection.name, collectionImage: collection.coverImage,
    } : document.collectionId ? { collectionId: document.collectionId, collectionName: document.collectionName } : {}),
  };
}
