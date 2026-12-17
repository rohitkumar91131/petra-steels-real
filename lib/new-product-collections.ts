import productData from "../data/new-products.json";
import { getImportedProductImages } from "./imported-product-images";

export const newProductCollections = [
  {
    slug: "premium-door",
    name: "Premium Door",
    category: "Premium Door",
    description: "Explore our premium PTR steel door designs.",
  },
  {
    slug: "luxury-steel-door",
    name: "Luxury Steel Door",
    category: "Luxury Steel Door",
    description: "Explore our luxury PTR steel door designs.",
  },
] as const;

export function findNewProductCollection(slug: string) {
  return newProductCollections.find((collection) => collection.slug === slug);
}

export function productsForNewCollection(category: string) {
  return productData.products
    .filter((product) => (product.category || product.categories?.[0]) === category)
    .map((product) => ({
      ...product,
      localImages: getImportedProductImages(product.id),
      productUrl: `/products/${product.slug}`,
    }));
}
