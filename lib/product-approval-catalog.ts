import currentCatalog from "../data/product.json";
import scrapedCatalog from "../data/new-products.json";
import importedImageManifest from "../data/imported-product-images.json";

export type ProductApprovalDetail = { label: string; value: string };

export type ProductApprovalProduct = {
  productKey: string;
  source: "Existing Petra catalog" | "New product import";
  name: string;
  model: string;
  sku: string;
  category: string;
  productUrl: string;
  images: string[];
  imageCount: number;
  details: ProductApprovalDetail[];
};

const publicOrigin = "https://www.petrasteeldoors.com";
const localImportedImages = importedImageManifest as Record<string, { images: string[] }>;

function absoluteImageUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return new URL(value.startsWith("/") ? value : `/${value}`, publicOrigin).href;
}

function detail(label: string, value: unknown): ProductApprovalDetail | null {
  if (value === undefined || value === null || value === "") return null;
  const text = Array.isArray(value)
    ? value.map((item) => typeof item === "string" ? item : JSON.stringify(item)).join(", ")
    : typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
  return text ? { label, value: text } : null;
}

const existingProducts: ProductApprovalProduct[] = currentCatalog.products.map((product) => {
  const images = [...new Set(product.images.map(absoluteImageUrl))];
  return {
    productKey: `existing:${product.slug}`,
    source: "Existing Petra catalog",
    name: product.name,
    model: product.model,
    sku: "",
    category: product.collection_name,
    productUrl: `${publicOrigin}/products/${product.slug}`,
    images,
    imageCount: images.length,
    details: [
      detail("Collection", product.collection_name),
      detail("Product ID", product.id),
      detail("Description", product.description || product.meta_description),
      detail("Specifications", product.specifications),
      detail("Page title", product.page_title),
    ].filter((item): item is ProductApprovalDetail => item !== null),
  };
});

const importedProducts: ProductApprovalProduct[] = scrapedCatalog.products.map((product) => {
  const images = localImportedImages[String(product.id)]?.images || [];
  return {
    productKey: `imported:${product.id || product.sku || product.slug}`,
    source: "New product import",
    name: product.name,
    model: product.model || "",
    sku: product.sku || "",
    category: product.category || product.categories?.[0] || "",
    productUrl: product.product_url || "",
    images,
    imageCount: images.length,
    details: [
      detail("SKU", product.sku),
      detail("Categories", product.categories || product.category),
      detail("Price", product.price),
      detail("Short description", product.short_description),
      detail("Description", product.description),
      detail("Specifications", product.specifications),
      detail("Additional information", product.additional_information),
      detail("Tags", product.tags),
    ].filter((item): item is ProductApprovalDetail => item !== null),
  };
});

export const productApprovalCatalog: ProductApprovalProduct[] = [
  ...existingProducts,
  ...importedProducts,
];

export const productApprovalKeys = new Set(productApprovalCatalog.map((product) => product.productKey));
