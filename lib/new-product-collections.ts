import productData from "../data/new-products.json";
import imageManifest from "../data/imported-product-images.json";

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

const localImages = imageManifest as Record<string, { images: string[] }>;

export function findNewProductCollection(slug: string) {
  return newProductCollections.find((collection) => collection.slug === slug);
}

export function productsForNewCollection(category: string) {
  return productData.products
    .filter((product) => (product.category || product.categories?.[0]) === category)
    .map((product) => ({
      ...product,
      localImages: localImages[String(product.id)]?.images || [],
      productUrl: `/products/${product.slug}`,
    }));
}
