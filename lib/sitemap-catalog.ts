import productData from "../data/product.json";
import collectionData from "../data/collection.json";
import blogData from "../data/blogs.json";
import { getSitemapEntries } from "./sitemap-paths.mjs";

export const sitemapEntries = getSitemapEntries({
  products: productData.products,
  collections: collectionData.collections,
  blogs: blogData.blogs,
});
