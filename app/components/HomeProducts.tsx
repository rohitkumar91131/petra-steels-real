import ProductCard from "../../components/product-card";
import Link from "next/link";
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
            <ProductCard
              key={product.productKey}
              id={product.productKey}
              name={product.name}
              href={product.productUrl || "#products"}
              image={product.images[0] || ""}
              model={product.model}
              category={product.category}
              buttonSvg={buttonSvg}
              imageSizes="(max-width: 560px) 46vw, (max-width: 900px) 30vw, 22vw"
            />
          ))}
        </ul>
        <Link className="home-products__view-all" href="/products">
          View all products
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12h14m-6-6 6 6-6 6" /></svg>
        </Link>
      </div>
    </section>
  );
}
