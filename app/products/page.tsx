import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../components/loading-image";
import { ProductEnquiry } from "../../components/product-enquiry";
import { productApprovalCatalog } from "../../lib/product-approval-catalog";
import { getEnquiryButtonSvg } from "../../lib/enquiry-button-svg";
import { newProductCollections } from "../../lib/new-product-collections";

export const metadata: Metadata = {
  ...canonicalFor("/products"),
  title: "PTR Products | Petra Steel Door",
  description: "Browse Petra Steel Door's new PTR steel door designs.",
};

const ptrProducts = productApprovalCatalog.filter((product) =>
  product.source === "New product import" && /\bPTR\b/i.test(`${product.name} ${product.model} ${product.sku}`),
);

export default function ProductsPage() {
  const buttonSvg = getEnquiryButtonSvg();
  return (
    <main className="products-page">
      <div className="products-page__inner">
        <header className="products-page__intro">
          <span className="products-page__eyebrow">Petra Steel Door</span>
          <h1>Our PTR Products</h1>
          <p>Explore our new PTR steel door designs.</p>
        </header>
        {newProductCollections.map((collection) => {
          const products = ptrProducts.filter((product) => product.category === collection.category);
          return (
          <section className="products-section" id={collection.slug} key={collection.slug} aria-labelledby={`collection-${collection.slug}`}>
          <header className="products-section__heading">
            <div><h2 id={`collection-${collection.slug}`}>{collection.name}</h2><p>{products.length} PTR steel door designs</p></div>
            <a href={`/collections/${collection.slug}`}>View collection</a>
          </header>
          <ul className="products-grid">
            {products.map((product) => (
              <li className="products-card" key={product.productKey}>
                <a href={product.productUrl} aria-label={`View ${product.name}`}>
                  <span className="products-card__image-wrap">
                    {product.images[0] && <Image src={product.images[0]} alt={`${product.name} steel door`} fill sizes="(max-width: 560px) 44vw, (max-width: 900px) 30vw, 22vw" />}
                  </span>
                  <span className="products-card__details">
                    <span className="products-card__name">{product.name}</span>
                    {product.model && <span className="products-card__model">{product.model}</span>}
                    {product.category && <span className="products-card__model">{product.category}</span>}
                  </span>
                </a>
                <div className="product-card-actions">
                  <ProductEnquiry variant="card" buttonSvg={buttonSvg} product={{ id: product.productKey, name: product.name, image: product.images[0] || "" }} />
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
