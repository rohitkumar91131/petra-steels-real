import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../components/loading-image";
import Link from "next/link";
import collectionData from "../../data/collection.json";
import { ProductEnquiry } from "../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../lib/enquiry-button-svg";

export const metadata: Metadata = {
  ...canonicalFor("/collections"),
  title: "Collections | Petra Steel Door",
  description: collectionData.pageDescription,
};

export default function CollectionsPage() {
  const buttonSvg = getEnquiryButtonSvg();
  return (
    <main className="collection-index">
      <div className="collection-index__inner">
        <nav className="collection-index__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Collections</span>
        </nav>

        <header className="collection-index__intro">
          <h1>{collectionData.pageHeading}</h1>
          <p>{collectionData.pageDescription}</p>
        </header>

        <ul className="collection-index__grid">
          {collectionData.collections.map((collection) => (
            <li key={collection.id}>
              <Link className="collection-index-card" href={`/collections/${collection.id}`}>
                <span className="collection-index-card__image-wrap">
                  <Image
                    src={collection.coverImage}
                    alt={collection.coverAlt}
                    width={collection.imageWidth}
                    height={collection.imageHeight}
                    sizes="(max-width: 700px) 42vw, 18vw"
                  />
                </span>
                <span className="collection-index-card__content">
                  <span className="collection-index-card__count">{collection.productCount} DESIGNS</span>
                  <span className="collection-index-card__name">{collection.name}</span>
                  <span className="collection-index-card__tagline">{collection.tagline}</span>
                  <span className="collection-index-card__description">{collection.description}</span>
                  <span className="collection-index-card__action">
                    Explore Collection
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                  </span>
                </span>
              </Link>
              <div className="product-card-actions">
                <ProductEnquiry variant="card" buttonSvg={buttonSvg} collection={{ id: collection.id, name: collection.name, image: collection.coverImage }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
