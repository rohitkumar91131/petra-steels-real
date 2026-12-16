import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../components/loading-image";
import { ProductEnquiry } from "../../components/product-enquiry";
import { productApprovalCatalog } from "../../lib/product-approval-catalog";
import { getEnquiryButtonSvg } from "../../lib/enquiry-button-svg";
import { newProductCollections } from "../../lib/new-product-collections";
import footerData from "../../data/footer.json";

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
  const whatsappPhone = footerData.directContact.phone.replace(/\D/g, "");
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
          </section>
          );
        })}
      </div>
    </main>
  );
}
