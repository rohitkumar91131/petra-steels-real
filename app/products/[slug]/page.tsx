import { canonicalFor, getSiteOrigin } from "../../../lib/site-seo";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import importedProductData from "../../../data/new-products.json";
import importedProductImageManifest from "../../../data/imported-product-images.json";
import { ProductEnquiry } from "../../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../../lib/enquiry-button-svg";
import ProductImageGallery from "../../../components/product-image-gallery";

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
  const isWhatsAppPreview = query.wa_preview === "2";
  const url = new URL(`/products/${slug}${isWhatsAppPreview ? "?wa_preview=2" : ""}`, getSiteOrigin()).href;
  const previewImage = isWhatsAppPreview ? "/og/whatsapp-products.jpg" : importedLocalImages[String(imported.id)]?.images[0] || "/og/whatsapp-products.jpg";

  return {
    ...canonicalFor(`/products/${slug}`),
    title,
    description,
    openGraph: {
      type: "website",
      url,
      title,
      description,
      images: [{ url: new URL(previewImage, getSiteOrigin()).href, alt: isWhatsAppPreview ? "Four Petra Steel Door designs" : `${imported.name} steel door` }],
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
            <ProductEnquiry product={{ id: String(product.id), name: product.name, image: images[0] || "" }} buttonSvg={buttonSvg} />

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
