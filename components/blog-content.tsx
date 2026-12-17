import { createElement, type ReactNode } from "react";
import Image from "./loading-image";
import { sanitizeBlogHtml } from "../app/lib/blogs";

type BlogHtmlNode = {
  tag: string;
  attributes: Record<string, string>;
  children: Array<BlogHtmlNode | string>;
};

const voidTags = new Set(["br"]);

function parseBlogHtml(html: string): Array<BlogHtmlNode | string> {
  const root: BlogHtmlNode = { tag: "root", attributes: {}, children: [] };
  const stack = [root];
  const tokens = html.match(/<[^>]*>|[^<]+/g) || [];

  for (const token of tokens) {
    const tagMatch = token.match(/^<\s*(\/?)\s*([a-z0-9]+)\b([^>]*)>/i);
    if (!tagMatch) {
      if (!token.startsWith("<")) stack[stack.length - 1].children.push(token);
      continue;
    }

    const [, closing, rawTag, rawAttributes] = tagMatch;
    const tag = rawTag.toLowerCase();
    if (closing) {
      const openIndex = stack.findLastIndex((node) => node.tag === tag);
      if (openIndex > 0) stack.length = openIndex;
      continue;
    }

    const attributes: Record<string, string> = {};
    for (const [, name, value] of rawAttributes.matchAll(/\s([a-z-]+)=["']([^"']*)["']/gi)) {
      if (name.toLowerCase() === "src" || name.toLowerCase() === "href" || name.toLowerCase() === "alt") {
        attributes[name.toLowerCase()] = value;
      }
    }
    const node: BlogHtmlNode = { tag, attributes, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!voidTags.has(tag)) stack.push(node);
  }

  return root.children;
}

function renderNode(node: BlogHtmlNode | string, key: number): ReactNode {
  if (typeof node === "string") {
    return createElement("span", { key, dangerouslySetInnerHTML: { __html: node } });
  }

  if (node.tag === "blog-image") {
    return <Image key={key} className="blog-detail__image" src={node.attributes.src} alt={node.attributes.alt || ""} width={1200} height={800} sizes="(max-width: 760px) 100vw, 760px" />;
  }
  if (node.tag === "br") return createElement("br", { key });

  const props = node.tag === "a" && node.attributes.href ? { href: node.attributes.href } : {};
  return createElement(node.tag, { ...props, key }, node.children.map((child, index) => renderNode(child, index)));
}

export default function BlogContent({ html }: { html: string }) {
  const nodes = parseBlogHtml(sanitizeBlogHtml(html));
  return <div className="blog-detail__content">{nodes.map((node, index) => renderNode(node, index))}</div>;
}
