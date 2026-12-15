# Adding Products and Collections

Product and collection content lives in `data/`. The product and collection pages read these JSON files directly, so adding records there creates the matching pages at the next build.

## Add a product to an existing collection

1. Add its image under `public/product/<collection-id>/<product-slug>/`. Use a transparent PNG when the product image has its background removed.
2. Add a product object to `products` in `data/product.json`.
3. Add its ID to the matching collection's `products` list in `data/collection.json`, then update that collection's `productCount` and the top-level `total_products` count.

Product records follow this shape:

```json
{
  "id": "unique-source-id",
  "name": "Product name shown on the page",
  "model": "MODEL-CODE",
  "collection": "classic",
  "collection_name": "Classic Steel Doors",
  "slug": "product-name-unique-source-id",
  "product_url": "https://example.com/original-product-page",
  "page_title": "Page title",
  "meta_description": "Short search description",
  "description": "Verified product description, or an empty string if none is available.",
  "specifications": {
    "Product Name": "Product name",
    "Height": "Verified value",
    "width": "Verified value",
    "Thickness": "Verified value",
    "No of locks": "Verified value",
    "Frame Size": "Verified value",
    "Peephole": "Verified value"
  },
  "image": "/product/classic/product-name-unique-source-id/image-01.png",
  "images": ["/product/classic/product-name-unique-source-id/image-01.png"],
  "source_images": ["https://example.com/original-image.jpg"]
}
```

Keep `id` and `slug` unique. The `collection` value must exactly match a collection `id`; `collection_name` is its readable label. `image` must point to an existing file in `public/`. Put the first gallery image in `image`; list every local gallery image in `images`. PDP specifications are read from `specifications`. Do not add unverified technical claims.

## Add a new collection

1. Add a transparent collection thumbnail in `public/collection/`.
2. Add a collection object to `collections` in `data/collection.json`.
3. Add each product with the new collection ID in `data/product.json`; set its `collection_name` to the readable collection name.
4. Update the top-level `collections` list in `data/product.json`.

Collection objects need these fields:

```json
{
  "id": "new-collection",
  "name": "New Collection Steel Doors",
  "shortName": "New Collection",
  "tagline": "Collection tagline.",
  "description": "Collection description.",
  "bulletPoints": [
    { "title": "Distinct design point", "description": "Verified supporting copy." }
  ],
  "productCount": 1,
  "coverImage": "/collection/New%20Collection%20Doors.png",
  "imageWidth": 941,
  "imageHeight": 1671,
  "coverAlt": "New Collection Steel Doors collection thumbnail",
  "products": ["unique-source-id"]
}
```

Use five distinct design-focused entries in `bulletPoints`, matching the existing collections. Do not use the design copy to claim technical performance. `products` contains product IDs from `data/product.json`; keep it, `productCount`, and the product records in sync. Keep the shared `pageHeading` and `pageDescription` near the top of `data/collection.json` unless the all-collections page copy is changing too.

## If using the product downloader

`public/download-products.mjs` writes `data/product.json` and refreshes each existing collection's product count and product IDs in `data/collection.json`. Before importing products for a brand-new collection, add its collection object and thumbnail path to `data/collection.json` first.

The downloader also has collection-specific mappings. Update these when adding a category that appears in the source data:

- `collectionNames` for the readable collection label in each product record.
- The source collection matching/normalization near `sourceSlug` if the source uses a new category name.
- `thumbnails` for the new collection's image path.

The home collection cards, `/collections` index, `/collections/[id]` pages, `/products` listing, and `/products/[slug]` PDPs all map over the JSON data. New IDs and slugs therefore get their routes from `generateStaticParams`; those components do not need a hard-coded product list.

## Image and content checklist

- Keep collection image files in `public/collection/` and product files in `public/product/`.
- Match every JSON image path to the file name and extension on disk. Spaces in URLs should be URL-encoded, such as `%20`.
- Record the actual image dimensions in `imageWidth` and `imageHeight` for collection thumbnails.
- Keep product `collection`, product `collection_name`, and collection `id` consistent.
- Keep collection `products` IDs and counts consistent with `data/product.json`.
- Only add descriptions and specifications supported by source material.
