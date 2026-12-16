import { NextRequest, NextResponse } from "next/server";
import importedProductData from "../../../data/new-products.json";
import importedProductImageManifest from "../../../data/imported-product-images.json";

const importedLocalImages = importedProductImageManifest as Record<string, { images: string[] }>;

function normalize(value: string) {
  return value.toLocaleLowerCase("en-IN").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function scoreResult(name: string, searchableText: string, query: string, terms: string[]) {
  const normalizedName = normalize(name);
  const normalizedText = normalize(searchableText);
  if (!terms.every((term) => normalizedText.includes(term))) return 0;

  let score = terms.length * 3;
  if (normalizedName === query) score += 100;
  else if (normalizedName.startsWith(query)) score += 65;
  else if (normalizedName.includes(query)) score += 45;
  for (const term of terms) if (normalizedName.includes(term)) score += 12;
  if (normalizedText.includes(query)) score += 18;
  return score;
}

export function GET(request: NextRequest) {
  const query = normalize(request.nextUrl.searchParams.get("q") ?? "");
  if (!query) return NextResponse.json({ results: [] });
  const terms = query.split(/\s+/).filter(Boolean);

  const products = importedProductData.products.flatMap((product) => {
    if (!/\bPTR\b/i.test(`${product.name} ${product.model} ${product.sku}`)) return [];
    const specifications = Object.entries(product.specifications || {}).flat();
    const searchableText = [product.name, product.model, product.category, product.description, ...specifications].join(" ");
    const score = scoreResult(product.name, searchableText, query, terms);
    return score ? [{
      kind: "product" as const,
      name: product.name,
      detail: product.category || product.categories?.[0] || "PTR Steel Door",
      context: product.model || product.sku,
      image: importedLocalImages[String(product.id)]?.images[0] || "",
      href: `/products/${product.slug}`,
      score,
    }] : [];
  });

  const results = products
    .sort((left, right) => right.score - left.score || left.name.localeCompare(right.name))
    .slice(0, 12)
    .map(({ score: _score, ...result }) => result);

  return NextResponse.json({ results });
}
