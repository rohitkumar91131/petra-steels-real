import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "../components/BlogCard";
import { blogs } from "../lib/blogs";

export const metadata: Metadata = {
  ...canonicalFor("/blog"),
  title: "Steel Door Guides | Petra Steel Door",
  description: "Local guidance for choosing steel doors, including Petra’s guide to finding the right steel door in Kochi.",
};

export default function BlogIndexPage() {
  return (
    <main className="blog-index">
      <div className="blog-index__inner">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Guides</span>
        </nav>
        <header className="blog-index__intro">
          <h1>Guides for choosing a stronger entrance.</h1>
          <p>Practical advice for choosing, installing, and caring for Petra steel doors.</p>
        </header>
        <div className="blog-index__grid" aria-label="Articles">
          {blogs.map((blog) => <BlogCard key={blog.slug} blog={blog} />)}
        </div>
      </div>
    </main>
  );
}
