import { canonicalFor, getSiteOrigin } from "../../../lib/site-seo";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import importedProductData from "../../../data/new-products.json";
import importedProductImageManifest from "../../../data/imported-product-images.json";
import { ProductEnquiry } from "../../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../../lib/enquiry-button-svg";
import ProductImageGallery from "../../../components/product-image-gallery";
import { whatsappPhone } from "../../../lib/whatsapp";

type ImportedProduct = (typeof importedProductData.products)[number];
const importedLocalImages = importedProductImageManifest as Record<string, { images: string[] }>;

export function generateStaticParams() {
  return importedProductData.products.map((product) => ({ slug: product.slug }));
}

export const dynamicParams = true;

function findImportedProduct(slug: string): ImportedProduct | undefined {
  return importedProductData.products.find((product) => product.slug === slug);
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ wa_preview?: string }>;
}): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const imported = findImportedProduct(slug);
  if (!imported) return { title: "Product not found | Petra Steel Door" };
  const title = `${imported.name} | Petra Steel Door`;
  const description = imported.short_description || imported.meta_description || imported.description;
  const isWhatsAppPreview = query.wa_preview === "2" || query.wa_preview === "3";
  const previewQuery = isWhatsAppPreview ? `?wa_preview=${query.wa_preview}` : "";
  const url = new URL(`/products/${slug}${previewQuery}`, getSiteOrigin()).href;
  const previewImage = importedLocalImages[String(imported.id)]?.images[0] || "/og/whatsapp-products.jpg";

  return {
    ...canonicalFor(`/products/${slug}`),
    title,
    description,
    openGraph: {
      type: "website",
      url,
      title,
      description,
      images: [{ url: new URL(previewImage, getSiteOrigin()).href, alt: `${imported.name} steel door` }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const imported = findImportedProduct(slug);
  if (!imported) redirect("/products");
  return <ImportedProductPage product={imported} />;
}

function ImportedProductPage({ product }: { product: ImportedProduct }) {
  const images = importedLocalImages[String(product.id)]?.images || [];
  const specifications = Object.entries(product.specifications || {});
  const category = product.category || product.categories?.[0] || "Steel Doors";
  const description = product.short_description || product.description;
  const buttonSvg = getEnquiryButtonSvg();

  return (
    <main className="product-page">
      <div className="product-page__inner">
        <nav className="product-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/products">Products</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <section className="product-detail" aria-labelledby="product-title">
          <div className="product-detail__visual">
            <ProductImageGallery images={images} productName={product.name} />
          </div>

          <div className="product-detail__content">
            <span className="product-detail__collection">{category}</span>
            <h1 id="product-title">{product.name}</h1>
            {product.model && <p className="product-detail__model">Model: {product.model}</p>}
            {product.sku && product.sku !== product.model && <p className="product-detail__model">SKU: {product.sku}</p>}
            <div className="product-detail__actions">
              <ProductEnquiry product={{ id: String(product.id), name: product.name, image: images[0] || "" }} buttonSvg={buttonSvg} />
              <a
                className="product-detail__whatsapp"
                href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(`Hi, I'm interested in ${product.name}: https://www.petrasteeldoors.com/products/${product.slug}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ask about ${product.name} on WhatsApp`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.7 8.7 0 0 1-12.9 7.6L3 20.5l1.2-4.5a8.7 8.7 0 1 1 16.3-4.3Z" /><path d="M8.2 7.8c.3-.3.7-.3.9.1l1.1 2.1c.1.3.1.5-.2.8l-.7.8c.7 1.5 1.8 2.6 3.4 3.3l.8-.9c.2-.2.5-.3.8-.1l2.1 1c.4.2.5.5.3.9-.4.9-1.2 1.3-2.1 1.1-3.5-.7-6.2-3.3-7.3-6.6-.3-1 .1-1.9.9-2.5Z" /></svg>
                WhatsApp inquiry
              </a>
            </div>

            {(product.description || description) && (
              <section className="product-detail__info" aria-labelledby="product-description-title">
                <h2 id="product-description-title">Description</h2>
                <p className="product-detail__description">{product.description || description}</p>
              </section>
            )}

            {product.tags?.length > 0 && (
              <section className="product-detail__info product-detail__features" aria-labelledby="product-features-title">
                <h2 id="product-features-title">Features</h2>
                <ul>
                  {product.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </section>
            )}

            {specifications.length > 0 && (
              <section className="product-specifications" aria-labelledby="product-specifications-title">
                <div className="product-specifications__heading"><h2 id="product-specifications-title">Specifications</h2></div>
                <dl className="product-specifications__list">
                  {specifications.map(([label, value]) => (
                    <div className="product-specifications__row" key={label}><dt>{label}</dt><dd>{String(value)}</dd></div>
                  ))}
                </dl>
              </section>
            )}

            {product.price && product.price !== "₹0.00" && <p className="product-detail__description">Price: {product.price}</p>}
          </div>
        </section>

      </div>
    </main>
  );
}
