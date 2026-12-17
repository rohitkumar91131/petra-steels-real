import type { Metadata } from "next";
import Image from "../../../components/loading-image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { canonicalFor, getSiteOrigin } from "../../../lib/site-seo";
import { findNewProductCollection, newProductCollections, productsForNewCollection } from "../../../lib/new-product-collections";
import { ProductEnquiry } from "../../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../../lib/enquiry-button-svg";
import { whatsappPhone } from "../../../lib/whatsapp";

export function generateStaticParams() {
  return newProductCollections.map((collection) => ({ slug: collection.slug }));
}

export const dynamicParams = true;

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ wa_preview?: string }> }): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const collection = findNewProductCollection(slug);
  if (!collection) return { title: "Collection not found | Petra Steel Door" };
  const isWhatsAppPreview = query.wa_preview === "4";
  const previewQuery = isWhatsAppPreview ? "?wa_preview=4" : "";
  const url = new URL(`/collections/${slug}${previewQuery}`, getSiteOrigin()).href;
  const firstProduct = productsForNewCollection(collection.category)[0];
  const image = firstProduct?.localImages[0] || "/og/whatsapp-products.jpg";
  return {
    ...canonicalFor(`/collections/${slug}`),
    title: `${collection.name} | Petra Steel Door`,
    description: collection.description,
    openGraph: {
      type: "website",
      url,
      title: collection.name,
      description: collection.description,
      images: [{ url: new URL(image, getSiteOrigin()).href, alt: `${collection.name} steel doors` }],
    },
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = findNewProductCollection(slug);
  if (!collection) redirect("/collections");
  const products = productsForNewCollection(collection.category);
  const buttonSvg = getEnquiryButtonSvg();

  return (
    <main className="products-page">
      <div className="products-page__inner">
        <nav className="product-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/collections">Collections</Link><span aria-hidden="true">/</span><span aria-current="page">{collection.name}</span>
        </nav>
        <header className="products-page__intro">
          <span className="products-page__eyebrow">{products.length} designs</span>
          <h1>{collection.name}</h1>
          <p>{collection.description}</p>
        </header>
        <ul className="products-grid">
          {products.map((product) => (
            <li className="products-card" key={product.id}>
              <Link href={product.productUrl} aria-label={`View ${product.name}`}>
                <span className="products-card__image-wrap">
                  {product.localImages[0] && <Image src={product.localImages[0]} alt={`${product.name} steel door`} fill sizes="(max-width: 560px) 44vw, (max-width: 900px) 30vw, 22vw" />}
                </span>
                <span className="products-card__details">
                  <span className="products-card__name">{product.name}</span>
                  {product.model && <span className="products-card__model">{product.model}</span>}
                  <span className="products-card__model">{collection.name}</span>
                </span>
              </Link>
              <div className="product-card-actions product-card-actions--inline">
                <ProductEnquiry variant="card" buttonSvg={buttonSvg} product={{ id: String(product.id), name: product.name, image: product.localImages[0] || "" }} />
                <a
                  className="product-card-whatsapp"
                  href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(`Hi, I'm interested in ${product.name}: https://www.petrasteeldoors.com${product.productUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ask about ${product.name} on WhatsApp`}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.7 8.7 0 0 1-12.9 7.6L3 20.5l1.2-4.5a8.7 8.7 0 1 1 16.3-4.3Z" /><path d="M8.2 7.8c.3-.3.7-.3.9.1l1.1 2.1c.1.3.1.5-.2.8l-.7.8c.7 1.5 1.8 2.6 3.4 3.3l.8-.9c.2-.2.5-.3.8-.1l2.1 1c.4.2.5.5.3.9-.4.9-1.2 1.3-2.1 1.1-3.5-.7-6.2-3.3-7.3-6.6-.3-1 .1-1.9.9-2.5Z" /></svg>
                  WhatsApp
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
