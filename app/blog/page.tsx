import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "../components/BlogCard";
import { blogs } from "../lib/blogs";

export const metadata: Metadata = {
  ...canonicalFor("/blog"),
  title: "Steel Door Insights & Ideas | Petra Steel Door",
  description: "Explore practical guides, design ideas, and the latest insights on steel doors for Indian homes.",
};

export default function BlogIndexPage() {
  return (
    <main className="blog-index">
      <div className="blog-index__inner">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Blog</span>
        </nav>
        <header className="blog-index__intro">
          <h1>Ideas for a stronger entrance.</h1>
          <p>Door design, home security, and practical guidance for choosing a door that fits your home.</p>
        </header>
        <div className="blog-index__grid" aria-label="Blog articles">
          {blogs.map((blog) => <BlogCard key={blog.slug} blog={blog} />)}
        </div>
      </div>
    </main>
  );
}
