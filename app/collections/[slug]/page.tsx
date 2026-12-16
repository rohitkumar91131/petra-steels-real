import type { Metadata } from "next";
import Image from "../../../components/loading-image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { canonicalFor, getSiteOrigin } from "../../../lib/site-seo";
import { findNewProductCollection, newProductCollections, productsForNewCollection } from "../../../lib/new-product-collections";
import { ProductEnquiry } from "../../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../../lib/enquiry-button-svg";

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
              <div className="product-card-actions">
                <ProductEnquiry variant="card" buttonSvg={buttonSvg} product={{ id: String(product.id), name: product.name, image: product.localImages[0] || "" }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
