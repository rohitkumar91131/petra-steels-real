# Sitemap and Google Search Console

## What is published

The site serves an XML sitemap at `/sitemap.xml`. It lists the public HTML pages in [the full inventory](sitemap-inventory.md), using the same product, collection and blog data as the app. New catalog entries are included when the updated app is deployed. The sitemap is generated from an explicit allowlist of routes.

The `/robots.txt` response references the sitemap when `SITE_URL` is configured. The sitemap uses absolute URLs on that origin. Each listed page also declares its canonical URL when the origin is configured.

## Configure the production domain

1. Find the exact public HTTPS origin used by the website, including `www` if that is the preferred host.
2. Set `SITE_URL` in the hosting environment to that origin, for example `https://www.example.com`. Replace the example with the real domain. Do not add a path, query or fragment.
3. Set the variable during both the Next.js build and runtime. Static page metadata can be generated during the build.
4. Deploy the app. The sitemap returns HTTP 503 if the origin is missing or invalid. This prevents accidentally submitting URLs for the wrong host.
5. Confirm the alternate HTTP or non-preferred hostname redirects permanently to the preferred HTTPS hostname at the hosting layer.

For local testing, `SITE_URL=http://localhost:3000 npm run dev` is accepted in development. Use HTTPS in production.

## Verify before submitting

- Open the preferred origin followed by `/sitemap.xml`. It should return HTTP 200 and XML with a `urlset` root.
- Open `/robots.txt` and check its `Sitemap:` line.
- Check several product, collection and blog URLs from the XML. They should return HTTP 200 on the preferred host and show the intended content.
- Check page source for the matching canonical URL. Confirm no `/admin`, `/api/`, or unavailable location-detail URLs appear in the XML.
- Check that the production site is publicly accessible and does not send a site-wide `noindex` directive.

## Submit to Google

1. Open [Google Search Console](https://search.google.com/search-console/) and select the property for the production site.
2. Verify ownership if needed. A Domain property can be verified using DNS. A URL-prefix property must match the preferred protocol and host.
3. Open **Sitemaps** in the left navigation.
4. Enter the sitemap URL for the verified property and select **Submit**. If the interface already displays the property prefix, enter `sitemap.xml`.
5. Check the status after Google fetches it. Use the **Page indexing** report and **URL Inspection** to investigate individual URLs that are not indexed.

Google may discover and index pages over time. A successful sitemap submission does not guarantee indexing. See [Google’s sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) and [sitemap overview](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview).

## Exclusions and access control

- `/admin` is excluded and carries a noindex directive. The existing login and API authentication remain responsible for protecting enquiry data. A sitemap omission and robots rules do not make a URL secret.
- `/api/*` contains application endpoints and is excluded.
- `/dealers`, `/dealers/[slug]` and `/showrooms/[slug]` currently return 404. Add location URLs only after restoring real, useful public pages and checking their responses.
- Search filters, in-page anchors, image assets and external destinations are excluded.
- No `lastmod` values are emitted because the catalog does not reliably record the last significant change to each page. Add accurate modification dates if that data becomes available.

## Maintenance

After changing products, collections or blogs, run `npm run sitemap:inventory` to refresh the readable inventory. Run `npm run sitemap:check` to check the inventory and path rules. Review the allowlist in `lib/sitemap-paths.mjs` when adding or removing top-level pages.

## References

- [Google sitemap requirements](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google guidance on blocking indexing](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
