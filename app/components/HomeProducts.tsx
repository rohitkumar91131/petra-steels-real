import Image from "../../components/loading-image";
import { ProductEnquiry } from "../../components/product-enquiry";
import { productApprovalCatalog } from "../../lib/product-approval-catalog";
import { getEnquiryButtonSvg } from "../../lib/enquiry-button-svg";
import footerData from "../../data/footer.json";

const ptrProducts = productApprovalCatalog.filter((product) =>
  product.source === "New product import" && /\bPTR\b/i.test(`${product.name} ${product.model} ${product.sku}`),
);

export default function HomeProducts() {
  const buttonSvg = getEnquiryButtonSvg();
  const whatsappPhone = footerData.directContact.phone.replace(/\D/g, "");

  return (
    <section className="products-page home-products" id="products" aria-labelledby="home-products-title">
      <div className="products-page__inner">
        <header className="products-section__heading">
          <div>
            <h2 id="home-products-title">PTR Products</h2>
            <p>Explore our PTR steel door designs.</p>
          </div>
          <span>{ptrProducts.length} Designs</span>
        </header>

        <ul className="products-grid home-products__grid" aria-label="PTR steel door products">
          {ptrProducts.slice(0, 8).map((product) => (
            <li className="products-card" key={product.productKey}>
              <a className="products-card__link" href={product.productUrl || "#products"} aria-label={`View ${product.name}`}>
                <span className="products-card__image-wrap">
                  {product.images[0] && (
                    <Image
                      src={product.images[0]}
                      alt={`${product.name} steel door`}
                      fill
                      sizes="(max-width: 560px) 46vw, (max-width: 900px) 30vw, 22vw"
                    />
                  )}
                </span>
                <span className="products-card__details">
                  <span className="products-card__name">{product.name}</span>
                  {product.model && <span className="products-card__model">{product.model}</span>}
                  {product.category && <span className="products-card__model">{product.category}</span>}
                </span>
              </a>
              <div className="product-card-actions">
                <ProductEnquiry
                  variant="card"
                  buttonSvg={buttonSvg}
                  product={{ id: product.productKey, name: product.name, image: product.images[0] || "" }}
                />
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
        <a className="home-products__view-all" href="/products">
          View all products
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12h14m-6-6 6 6-6 6" /></svg>
        </a>
      </div>
    </section>
  );
}
