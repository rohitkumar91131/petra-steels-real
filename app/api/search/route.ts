import { NextRequest, NextResponse } from "next/server";
import collectionData from "../../../data/collection.json";
import productData from "../../../data/product.json";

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

  const products = productData.products.flatMap((product) => {
    const specifications = Object.entries(product.specifications).flat();
    const searchableText = [product.name, product.model, product.collection_name, product.description, ...specifications].join(" ");
    const score = scoreResult(product.name, searchableText, query, terms);
    return score ? [{
      kind: "product" as const,
      name: product.name,
      detail: product.collection_name,
      context: product.model,
      image: product.image,
      href: `/products/${product.slug}`,
      score,
    }] : [];
  });

  const collections = collectionData.collections.flatMap((collection) => {
    const bulletText = collection.bulletPoints.flatMap((point) => [point.title, point.description]);
    const searchableText = [collection.name, collection.shortName, collection.tagline, collection.description, ...bulletText].join(" ");
    const score = scoreResult(collection.name, searchableText, query, terms);
    return score ? [{
      kind: "collection" as const,
      name: collection.name,
      detail: "Collection",
      context: collection.tagline,
      image: collection.coverImage,
      href: `/collections/${collection.id}`,
      score,
    }] : [];
  });

  const results = [...products, ...collections]
    .sort((left, right) => right.score - left.score || left.name.localeCompare(right.name))
    .slice(0, 12)
    .map(({ score: _score, ...result }) => result);

  return NextResponse.json({ results });
}
