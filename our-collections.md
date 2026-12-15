# Our Collections

The home section links to four collection pages in `data/collection.json`: Classic, Elegant, Ivory, and Royal. Collection counts and product IDs are derived from `data/product.json`; each transparent PNG thumbnail comes from `public/collection/` and keeps its 941px-wide natural aspect ratio.

Each `/collections/[slug]` page shows its collection thumbnail, tagline, description, five collection-specific design points, and every product in that collection. Product cards link to local product detail pages. The layout uses the shared warm-white and terracotta palette.

All site content and product data JSON files are kept in `data/`. The product downloader writes both `data/product.json` and the corresponding four-category `data/collection.json`.

Implementation: `app/components/OurCollections.tsx`, `app/collections/[slug]/page.tsx`, and `app/globals.css`.
