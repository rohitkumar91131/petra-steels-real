import { getSiteOrigin } from "../../lib/site-seo";
import { sitemapEntries } from "../../lib/sitemap-catalog";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export function GET() {
  const origin = getSiteOrigin();
  if (!origin) {
    return new Response("Set SITE_URL to the canonical HTTPS origin to generate the sitemap.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  const urls = sitemapEntries.map(({ path }) =>
    `  <url><loc>${escapeXml(new URL(path, origin).href)}</loc></url>`,
  ).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
