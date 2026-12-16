import importedProductData from "../data/new-products.json";
import blogData from "../data/blogs.json";
import { getSitemapEntries } from "./sitemap-paths.mjs";

export const sitemapEntries = getSitemapEntries({
  products: importedProductData.products.filter((product) => /\bPTR\b/i.test(`${product.name} ${product.model} ${product.sku}`)),
  collections: [],
  blogs: blogData.blogs,
});
