# Sitemap and Google Search Console

## What is published

The site serves an XML sitemap at `/sitemap.xml`. It lists the public HTML pages in [the full inventory](sitemap-inventory.md), using the same product, collection and blog data as the app. New catalog entries are included when the updated app is deployed. The sitemap is generated from an explicit allowlist of routes.

The `/robots.txt` response references the sitemap. Each listed page declares its canonical URL.

## Domain detection

Vercel supplies `VERCEL_PROJECT_PRODUCTION_URL` at build and runtime. The app uses it automatically for sitemap and canonical URLs. No custom `SITE_URL` is needed. Preview deployments also point to the production domain.

If the Vercel variable is unavailable or invalid, production uses `https://petrasteeldoors.com`. Local development uses `http://localhost:3000` or the configured `PORT`.

In Vercel, ensure **Enable access to System Environment Variables** is checked under Environment Variables and the preferred domain is attached to the project. Redeploy after changing domain settings. Vercel chooses the shortest production custom domain, or a `vercel.app` domain if none is attached. Configure the preferred hostname and redirects in Vercel Domains.

See [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables).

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
