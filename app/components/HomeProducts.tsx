import Image from "../../components/loading-image";
import { ProductEnquiry } from "../../components/product-enquiry";
import { productApprovalCatalog } from "../../lib/product-approval-catalog";
import { getEnquiryButtonSvg } from "../../lib/enquiry-button-svg";

const ptrProducts = productApprovalCatalog.filter((product) =>
  product.source === "New product import" && /\bPTR\b/i.test(`${product.name} ${product.model} ${product.sku}`),
);

export default function HomeProducts() {
  const buttonSvg = getEnquiryButtonSvg();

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
