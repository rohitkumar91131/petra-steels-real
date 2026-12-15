import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { getSitemapEntries } from "../lib/sitemap-paths.mjs";

const readData = async (name) => JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), "utf8"));
const [products, collections, blogs] = await Promise.all(["product", "collection", "blogs"].map(readData));
const catalog = { products: products.products, collections: collections.collections, blogs: blogs.blogs };
const entries = getSitemapEntries(catalog);
const paths = new Set(entries.map(({ path }) => path));

test("all catalog pages and main pages appear once", () => {
  assert.equal(paths.size, entries.length);
  for (const path of ["/", "/products", "/collections", "/blog", "/contact", "/privacy-policy", "/cookie-policy"]) {
    assert.ok(paths.has(path), path);
  }
  for (const product of catalog.products) assert.ok(paths.has(`/products/${product.slug}`));
  for (const collection of catalog.collections) assert.ok(paths.has(`/collections/${collection.id}`));
  for (const blog of catalog.blogs) assert.ok(paths.has(`/blog/${blog.slug}`));
});

test("each listed route has a page or a matching dynamic page", async () => {
  for (const { path } of entries) {
    const page = /^\/(products|collections|blog)\//.test(path)
      ? `${path.split("/")[1]}/[slug]/page.tsx`
      : `${path === "/" ? "" : path.slice(1) + "/"}page.tsx`;
    await access(new URL(`../app/${page}`, import.meta.url));
  }
});

test("private, unavailable and non-page routes are absent", () => {
  for (const path of paths) {
    assert.doesNotMatch(path, /^\/(admin|api|showrooms)(\/|$)/);
    assert.doesNotMatch(path, /^\/dealers(\/|$)/);
    assert.doesNotMatch(path, /[?#]/);
  }
});

test("duplicate or invalid slugs fail loudly", () => {
  assert.throws(() => getSitemapEntries({ ...catalog, products: [catalog.products[0], catalog.products[0]] }));
  assert.throws(() => getSitemapEntries({ ...catalog, blogs: [{ slug: "../admin", title: "Invalid" }] }));
});

test("production domain is detected without a custom SITE_URL", async () => {
  const { resolveSiteOrigin } = await import("../lib/site-origin.mjs");
  assert.equal(resolveSiteOrigin({ NODE_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "PetraSteelDoors.com" }), "https://petrasteeldoors.com");
  assert.equal(resolveSiteOrigin({ NODE_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "example.vercel.app" }), "https://example.vercel.app");
  assert.equal(resolveSiteOrigin({ NODE_ENV: "production" }), "https://petrasteeldoors.com");
  for (const invalid of ["evil.example/path", "user@evil.example", "https://evil.example", "evil.example?x=1"]) {
    assert.equal(resolveSiteOrigin({ NODE_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: invalid }), "https://petrasteeldoors.com");
  }
  assert.equal(resolveSiteOrigin({ NODE_ENV: "development", PORT: "3001" }), "http://localhost:3001");
});
