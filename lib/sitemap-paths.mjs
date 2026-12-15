/**
 * Build the public page inventory from the same catalog data used by the pages.
 * @param {{ products: Array<{ slug: string; name: string }>; collections: Array<{ id: string; name: string }>; blogs: Array<{ slug: string; title: string }> }} catalog
 */
export function getSitemapEntries({ products, collections, blogs }) {
  const entries = [
    { path: "/", title: "Home", group: "Main pages" },
    { path: "/products", title: "Products", group: "Main pages" },
    { path: "/collections", title: "Collections", group: "Main pages" },
    { path: "/blog", title: "Blog", group: "Main pages" },
    { path: "/contact", title: "Contact", group: "Main pages" },
    { path: "/privacy-policy", title: "Privacy Policy", group: "Policies" },
    { path: "/cookie-policy", title: "Cookie Policy", group: "Policies" },
    ...collections.map(({ id, name }) => ({ path: `/collections/${id}`, title: name, group: "Collections" })),
    ...products.map(({ slug, name }) => ({ path: `/products/${slug}`, title: name, group: "Products" })),
    ...blogs.map(({ slug, title }) => ({ path: `/blog/${slug}`, title, group: "Blog articles" })),
  ];

  const seen = new Set();
  for (const entry of entries) {
    if (!/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/.test(entry.path) || seen.has(entry.path)) {
      throw new Error(`Invalid or duplicate sitemap path: ${entry.path}`);
    }
    seen.add(entry.path);
  }
  return entries;
}
