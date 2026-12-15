import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../components/loading-image";
import Link from "next/link";
import collectionData from "../../data/collection.json";
import productData from "../../data/product.json";
import { ProductEnquiry } from "../../components/product-enquiry";
import { getInquiryButtonSvg } from "../../lib/inquiry-button-svg";

export const metadata: Metadata = {
  ...canonicalFor("/products"),
  title: "Products | Petra Steel Door",
  description: "Browse steel door designs across the Petra Steel Door collections.",
};

export default function ProductsPage() {
  const buttonSvg = getInquiryButtonSvg();
  return (
    <main className="products-page">
      <div className="products-page__inner">
        <header className="products-page__intro">
          <span className="products-page__eyebrow">Petra Steel Door</span>
          <h1>Explore Our Products</h1>
          <p>Browse all {productData.products.length} steel door designs across our four collections.</p>
        </header>

        <nav className="products-page__collections" aria-label="Product collections">
          {collectionData.collections.map((collection) => (
            <Link key={collection.id} href={`/collections/${collection.id}`}>
              {collection.shortName}<span>{collection.productCount}</span>
            </Link>
          ))}
        </nav>

        {collectionData.collections.map((collection) => {
          const products = productData.products.filter((product) => product.collection === collection.id);
          return (
            <section className="products-section" id={collection.id} key={collection.id} aria-labelledby={`products-${collection.id}`}>
              <header className="products-section__heading">
                <div>
                  <h2 id={`products-${collection.id}`}>{collection.name}</h2>
                  <p>{collection.tagline}</p>
                </div>
                <Link href={`/collections/${collection.id}`}>Explore collection</Link>
              </header>
              <ul className="products-grid">
                {products.map((product) => (
                  <li className="products-card" key={product.id}>
                    <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
                      <span className="products-card__image-wrap">
                        <Image
                          src={product.image}
                          alt={`${product.name} steel door`}
                          fill
                          sizes="(max-width: 560px) 44vw, (max-width: 900px) 30vw, 22vw"
                        />
                      </span>
                      <span className="products-card__details">
                        <span className="products-card__name">{product.name}</span>
                        <span className="products-card__model">{product.model}</span>
                      </span>
                    </Link>
                    <div className="product-card-actions">
                      <ProductEnquiry variant="card" buttonSvg={buttonSvg} product={{ id: product.id, name: product.name, image: product.image }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
