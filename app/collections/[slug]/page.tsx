import { canonicalFor, getSiteOrigin } from "../../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../../components/loading-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import collectionsData from "../../../data/collection.json";
import productData from "../../../data/product.json";
import { ProductEnquiry } from "../../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../../lib/enquiry-button-svg";

type Collection = (typeof collectionsData.collections)[number];
type Product = (typeof productData.products)[number];

export function generateStaticParams() {
  return collectionsData.collections.map((collection) => ({ slug: collection.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const collection = collectionsData.collections.find((item) => item.id === slug);
  if (!collection) return { title: "Collection not found | Petra Steel Door" };

  const title = `${collection.name} | Petra Steel Door`;
  const description = collection.description;
  const url = new URL(`/collections/${slug}`, getSiteOrigin()).href;

  return {
    ...canonicalFor(`/collections/${slug}`),
    title,
    description,
    openGraph: {
      type: "website",
      url,
      title,
      description,
      images: [{ url: new URL(`/og/collections/${slug}.jpg`, getSiteOrigin()).href, alt: collection.coverAlt }],
    },
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = collectionsData.collections.find((item) => item.id === slug) as Collection | undefined;
  if (!collection) notFound();
  const buttonSvg = getEnquiryButtonSvg();

  const byId = new Map(productData.products.map((product) => [product.id, product]));
  const products = collection.products
    .map((id) => byId.get(id))
    .filter((product): product is Product => Boolean(product));

  return (
    <main className="collection-page">
      <div className="collection-page__inner">
        <nav className="collection-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/collections">Collections</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{collection.name}</span>
        </nav>

        <header className="collection-page__intro">
          <h1>{collectionsData.pageHeading}</h1>
          <p>{collectionsData.pageDescription}</p>
        </header>

        <section className="collection-detail" aria-labelledby="collection-title">
          <div className="collection-detail__image-wrap">
            <Image
              src={collection.coverImage}
              alt={collection.coverAlt}
              width={collection.imageWidth}
              height={collection.imageHeight}
              sizes="(max-width: 760px) 90vw, 40vw"
              className="collection-detail__image"
              priority
            />
          </div>

          <div className="collection-detail__copy">
            <span className="collection-detail__eyebrow">{collection.productCount} designs</span>
            <h2 id="collection-title">{collection.name}</h2>
            <h3>{collection.tagline}</h3>
            <p className="collection-detail__description">{collection.description}</p>
            <ul className="collection-detail__points">
              {collection.bulletPoints.map((point) => (
                <li key={point.title}>
                  <strong>{point.title}</strong>
                  <span>{point.description}</span>
                </li>
              ))}
            </ul>
            <div className="collection-detail__enquiry">
              <ProductEnquiry variant="card" buttonSvg={buttonSvg} collection={{ id: collection.id, name: collection.name, image: collection.coverImage }} />
            </div>
          </div>
        </section>

        <section className="collection-products" aria-labelledby="collection-products-title">
          <div className="collection-products__heading">
            <div>
              <h2 id="collection-products-title">Explore the {collection.shortName} Collection</h2>
              <p>Find the design that feels right for your home.</p>
            </div>
            <span>{products.length} Designs</span>
          </div>

          <ul className="collection-products__grid">
            {products.map((product) => (
              <li className="collection-product" key={product.id}>
                <Link className="collection-product__card" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
                  <span className="collection-product__image-wrap">
                    <Image
                      src={product.image}
                      alt={`${product.name} steel door`}
                      fill
                      sizes="(max-width: 560px) 44vw, (max-width: 900px) 30vw, 22vw"
                    />
                  </span>
                  <span className="collection-product__details">
                    <span>{product.name}</span>
                    <span className="collection-product__model">{product.model}</span>
                  </span>
                </Link>
                <div className="product-card-actions">
                  <ProductEnquiry variant="card" buttonSvg={buttonSvg} product={{ id: product.id, name: product.name, image: product.image }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
