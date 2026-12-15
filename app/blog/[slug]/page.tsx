import { canonicalFor } from "../../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../../components/loading-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogCard from "../../components/BlogCard";
import { blogs, getBlogBySlug, getBlogImage, getBlogImageSize, getReadingTime, sanitizeBlogHtml } from "../../lib/blogs";

type BlogPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return blogs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);
  if (!blog) return { title: "Article not found | Petra Steel Door" };
  return {
    ...canonicalFor(`/blog/${slug}`),
    title: blog.seo_title || `${blog.title} | Petra Steel Door`,
    description: blog.description,
  };
}

export default async function BlogDetailPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);
  if (!blog) notFound();

  const relatedBlogs = blogs.filter((item) => item.slug !== blog.slug).slice(0, 3);
  const imageSize = getBlogImageSize(blog);

  return (
    <main className="blog-detail">
      <div className="blog-detail__inner">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog">Blog</Link><span aria-hidden="true">/</span><span aria-current="page">{blog.title}</span>
        </nav>

        <article>
          <header className="blog-detail__header">
            <Link className="blog-detail__back" href="/blog">All articles</Link>
            <h1>{blog.title}</h1>
            <p className="blog-detail__summary">{blog.description}</p>
            <div className="blog-detail__meta">
              <span>{blog.author || "Petra Steel Door"}</span>
              {blog.published_date && <><span aria-hidden="true">·</span><time>{blog.published_date}</time></>}
              <span aria-hidden="true">·</span><span>{getReadingTime(blog)} min read</span>
            </div>
          </header>

          <div className="blog-detail__hero-image">
            <Image src={getBlogImage(blog)} alt={blog.title} width={imageSize.width} height={imageSize.height} priority sizes="(max-width: 900px) 100vw, 1200px" />
          </div>

          <div className="blog-detail__content" dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(blog.content_html) }} />

          {blog.faqs && blog.faqs.length > 0 && (
            <section className="blog-detail__faqs" aria-labelledby="blog-faq-heading">
              <h2 id="blog-faq-heading">Frequently asked questions</h2>
              {blog.faqs.map((faq) => (
                <article key={faq.question}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </section>
          )}
        </article>

        <section className="blog-related" aria-labelledby="blog-related-heading">
          <div className="blog-related__heading">
            <h2 id="blog-related-heading">More from the journal</h2>
            <Link href="/blog">All articles <span aria-hidden="true">→</span></Link>
          </div>
          <div className="blog-related__grid">
            {relatedBlogs.map((related) => <BlogCard key={related.slug} blog={related} />)}
          </div>
        </section>
      </div>
    </main>
  );
}
