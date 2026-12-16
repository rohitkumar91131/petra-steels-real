import { canonicalFor } from "../../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../../components/loading-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { productApprovalCatalog } from "../../../lib/product-approval-catalog";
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
  const imageSize = getBlogImageSize(blog);
  const relatedProducts = (blog.related_products || [])
    .map((productSlug) => productApprovalCatalog.find((product) => product.productUrl === `/products/${productSlug}`))
    .filter((product): product is (typeof productApprovalCatalog)[number] => Boolean(product));

  return (
    <main className="blog-detail">
      <div className="blog-detail__inner">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog">Guides</Link><span aria-hidden="true">/</span><span aria-current="page">{blog.title}</span>
        </nav>

        <article>
          <header className="blog-detail__header">
            <Link className="blog-detail__back" href="/blog">All guides</Link>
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
        </article>

        <section className="blog-related" aria-labelledby="blog-related-heading">
          <div className="blog-related__heading">
            <h2 id="blog-related-heading">Explore Petra products</h2>
            <Link href="/products">Browse all products <span aria-hidden="true">→</span></Link>
          </div>
          <div className="blog-index__grid">
            {relatedProducts.map((product) => (
              <Link className="blog-card" href={product.productUrl} key={product.productKey}>
                <span className="blog-card__image-wrap">
                  {product.images[0] && <Image src={product.images[0]} alt={`${product.name} steel door`} width={900} height={900} sizes="(max-width: 700px) 100vw, 33vw" className="blog-card__image" />}
                </span>
                <span className="blog-card__body">
                  <span className="blog-card__meta">Petra Steel Door</span>
                  <span className="blog-card__title">{product.name}</span>
                  <span className="blog-card__description">See product details, available images, and enquiry options.</span>
                </span>
              </Link>
            ))}
          </div>
          <p><Link href="/collections">Explore Petra door collections</Link> for more designs.</p>
        </section>
      </div>
    </main>
  );
}
