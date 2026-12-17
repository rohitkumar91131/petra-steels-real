import imageManifest from "../data/imported-product-images.json";

const localImages = imageManifest as Record<string, { images: string[] }>;

export function getImportedProductImages(id: string | number | null | undefined): string[] {
  const keys = id === null || id === undefined ? ["None", String(id)] : [String(id)];
  for (const key of keys) {
    const images = localImages[key]?.images;
    if (images?.length) return images;
  }
  return [];
}
