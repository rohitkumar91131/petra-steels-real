# WhatsApp link previews

WhatsApp creates a link card by fetching the page URL and reading its Open Graph metadata (`og:title`, `og:description`, and `og:image`). The share link should therefore contain the canonical product or collection URL. The preview image is served from the website; it is not uploaded to WhatsApp.

## Current automatic behavior

- Imported product pages use `generateMetadata` in `app/products/[slug]/page.tsx`. It finds the product by slug in `data/new-products.json`, then uses the first local image listed for that product in `data/imported-product-images.json` as `og:image`. If there is no local image, it falls back to `/og/whatsapp-products.jpg`.
- Collection pages use `generateMetadata` in `app/collections/[slug]/page.tsx`. The collection list and its category mapping come from `lib/new-product-collections.ts`; the first local image of the first product in that category becomes the collection's `og:image`.
- The collection index (`/collections`) uses the first available local product image for each collection as its Open Graph images.
- As a result, when a new imported product has a slug, category, and local image manifest entry, its page metadata picks up that image automatically. A new collection also needs to be added to `newProductCollections` in `lib/new-product-collections.ts`; its products must use the matching category and have local images.

## Adding an imported product

1. Add the product and its stable `slug` and `category` to `data/new-products.json`.
2. Add its locally stored image paths to `data/imported-product-images.json`, keyed by the product's `id`. Use paths rooted at `/`, for example `/products/doors/model-a.webp`.
3. Ensure those image files are in `public/` at the matching paths. The first path in the array is used for the WhatsApp preview.
4. The product route and its metadata are generated from the data. Share `https://www.petrasteeldoors.com/products/<slug>`.

## Adding a collection

1. Add a collection entry in `lib/new-product-collections.ts` with a unique `slug`, display `name`, and a `category` value.
2. Set each included product's `category` (or first `categories` entry) in `data/new-products.json` to exactly match that collection category.
3. Ensure at least one product in that category has a local image manifest entry. The first product with a local image supplies the collection preview image.
4. The route is `/collections/<slug>`. Its metadata is generated from the collection and products; no collection-specific image needs to be created for the current behavior.

## Branded preview image generator

`scripts/generate-social-previews.py` can create custom 1200×630 JPEG cards and stores them under `public/og/`:

- `public/og/products/<slug>.jpg`
- `public/og/collections/<id>.jpg`
- `public/og/whatsapp-products.jpg` (the shared collage)

Run it from the repository root with Python 3 and Pillow installed:

```bash
python3 scripts/generate-social-previews.py
```

The generator currently reads `data/product.json` and `data/collection.json`. Its generated per-product and per-collection cards are not currently wired into the newer imported product and collection metadata described above; those routes use local product images directly. To use generated branded cards for future imported products or collections, extend the generator to read `data/new-products.json`, `data/imported-product-images.json`, and `lib/new-product-collections.ts`'s collection definitions, then point each route's `openGraph.images` at the matching generated file. Keep the generated image paths under `public/` so they are publicly fetchable.

## WhatsApp cache

WhatsApp may cache a preview after the first fetch. When correcting an image or metadata, check the page's public Open Graph tags and share a fresh URL or a temporary query string to prompt a new fetch. The product share buttons include the product URL in the message; the metadata for that page determines the preview.
