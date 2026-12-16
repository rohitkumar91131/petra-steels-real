import type { Metadata } from "next";
import Image from "../../components/loading-image";
import Link from "next/link";
import { canonicalFor, getSiteOrigin } from "../../lib/site-seo";
import { newProductCollections, productsForNewCollection } from "../../lib/new-product-collections";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ wa_preview?: string }> }): Promise<Metadata> {
  const query = await searchParams;
  const isWhatsAppPreview = query.wa_preview === "4";
  const previewQuery = isWhatsAppPreview ? "?wa_preview=4" : "";
  const url = new URL(`/collections${previewQuery}`, getSiteOrigin()).href;
  const images = newProductCollections.flatMap((collection) => {
    const image = productsForNewCollection(collection.category)[0]?.localImages[0];
    return image ? [{ url: new URL(image, getSiteOrigin()).href, alt: `${collection.name} steel doors` }] : [];
  });
  return {
    ...canonicalFor("/collections"),
    title: "PTR Collections | Petra Steel Door",
    description: "Browse Petra Steel Door's Premium Door and Luxury Steel Door collections.",
    openGraph: {
      type: "website",
      url,
      title: "PTR Collections | Petra Steel Door",
      description: "Browse Petra Steel Door's Premium Door and Luxury Steel Door collections.",
      images,
    },
  };
}

export default function CollectionsPage() {
  return (
    <main className="collection-index">
      <div className="collection-index__inner">
        <nav className="collection-index__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Collections</span>
        </nav>
        <header className="collection-index__intro">
          <h1>PTR Collections</h1>
          <p>Explore our new steel door designs in two collections.</p>
        </header>
        <ul className="collection-index__grid">
          {newProductCollections.map((collection) => {
            const products = productsForNewCollection(collection.category);
            const image = products[0]?.localImages[0];
            return (
              <li key={collection.slug}>
                <Link className="collection-index-card" href={`/collections/${collection.slug}`}>
                  <span className="collection-index-card__image-wrap">
                    {image && <Image src={image} alt={`${collection.name} steel door`} fill sizes="(max-width: 700px) 42vw, 18vw" />}
                  </span>
                  <span className="collection-index-card__content">
                    <span className="collection-index-card__count">{products.length} DESIGNS</span>
                    <span className="collection-index-card__name">{collection.name}</span>
                    <span className="collection-index-card__tagline">{collection.description}</span>
                    <span className="collection-index-card__action">Explore Collection <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
