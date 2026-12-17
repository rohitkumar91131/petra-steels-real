import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { canonicalFor, getSiteOrigin } from "../../../lib/site-seo";
import { findNewProductCollection, newProductCollections, productsForNewCollection } from "../../../lib/new-product-collections";
import ProductCard from "../../../components/product-card";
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
            <ProductCard
              key={product.id}
              id={String(product.id)}
              name={product.name}
              href={product.productUrl}
              image={product.localImages[0] || ""}
              model={product.model}
              category={collection.name}
              buttonSvg={buttonSvg}
            />
          ))}
        </ul>
      </div>
    </main>
  );
}
