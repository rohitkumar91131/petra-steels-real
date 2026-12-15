import blogData from "../../data/blogs.json";

export type Blog = {
  title: string;
  slug: string;
  author?: string;
  published_date?: string;
  featured_image?: string;
  featured_image_width?: number;
  featured_image_height?: number;
  description: string;
  seo_title?: string;
  content_text: string;
  content_html: string;
  faqs?: Array<{ question: string; answer: string }>;
};

export const blogs = blogData.blogs as Blog[];

export function getBlogBySlug(slug: string) {
  return blogs.find((blog) => blog.slug === slug);
}

export function getBlogImage(blog: Blog) {
  return blog.featured_image || "/blogs/best-steel-doors-in-india/featured.jpeg";
}

export function getBlogImageSize(blog: Blog) {
  return blog.featured_image_width && blog.featured_image_height
    ? { width: blog.featured_image_width, height: blog.featured_image_height }
    : { width: 1200, height: 630 };
}

export function getReadingTime(blog: Blog) {
  const words = blog.content_text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 220));
}

const allowedTags = new Set([
  "p", "h2", "h3", "h4", "br", "strong", "b", "em", "i", "ul", "ol", "li",
  "blockquote", "figure", "figcaption", "table", "thead", "tbody", "tr", "td", "th", "span",
]);

export function sanitizeBlogHtml(html: string) {
  return html
    .replace(/<!--[^]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|video|audio)\b[^>]*>[^]*?<\/\1\s*>/gi, "")
    .replace(/<img\b[^>]*\/?\s*>/gi, "")
    .replace(/<a\b[^>]*>/gi, "<span>")
    .replace(/<\/a\s*>/gi, "</span>")
    .replace(/<([^>]+)>/g, (tag) => {
      const match = tag.match(/^<\s*(\/?)\s*([a-z0-9]+)\b/i);
      if (!match) return "";
      const [, closing, name] = match;
      const normalizedName = name.toLowerCase();
      return allowedTags.has(normalizedName) ? `<${closing ? "/" : ""}${normalizedName}>` : "";
    });
}
