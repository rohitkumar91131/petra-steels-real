import { canonicalFor, getSiteOrigin } from "../../../lib/site-seo";
import type { Metadata } from "next";
import Image from "../../../components/loading-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import collectionData from "../../../data/collection.json";
import productData from "../../../data/product.json";
import importedProductData from "../../../data/new-products.json";
import importedProductImageManifest from "../../../data/imported-product-images.json";
import { ProductEnquiry } from "../../../components/product-enquiry";
import { getEnquiryButtonSvg } from "../../../lib/enquiry-button-svg";

type Product = (typeof productData.products)[number];
type ImportedProduct = (typeof importedProductData.products)[number];
const importedLocalImages = importedProductImageManifest as Record<string, { images: string[] }>;

const labelFor = (label: string) => {
  if (label.toLowerCase() === "width") return "Width";
  if (label.toLowerCase() === "no of locks") return "Number of locks";
  return label;
};

export function generateStaticParams() {
  return [
    ...productData.products.map((product) => ({ slug: product.slug })),
    ...importedProductData.products.map((product) => ({ slug: product.slug })),
  ];
}

export const dynamicParams = false;

function findProduct(slug: string): Product | undefined {
  return productData.products.find((product) => product.slug === slug);
}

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
  const product = findProduct(slug);
  if (!product) {
    const imported = findImportedProduct(slug);
    if (!imported) return { title: "Product not found | Petra Steel Door" };

    const title = `${imported.name} | Petra Steel Door`;
    const description = imported.short_description || imported.meta_description || imported.description;
    const isWhatsAppPreview = query.wa_preview === "2";
    const url = new URL(`/products/${slug}${isWhatsAppPreview ? "?wa_preview=2" : ""}`, getSiteOrigin()).href;
    const image = isWhatsAppPreview
      ? "/og/whatsapp-products.jpg"
      : importedLocalImages[String(imported.id)]?.images[0] || "/og/whatsapp-products.jpg";

    return {
      ...canonicalFor(`/products/${slug}`),
      title,
      description,
      openGraph: {
        type: "website",
        url,
        title,
        description,
        images: [{ url: new URL(image, getSiteOrigin()).href, alt: isWhatsAppPreview ? "Four Petra Steel Door designs" : `${imported.name} steel door` }],
      },
    };
  }

  const title = `${product.name} | ${product.collection_name} | Petra Steel Door`;
  const description = product.description || product.meta_description;
  const isWhatsAppPreview = query.wa_preview === "2";
  const url = new URL(`/products/${slug}${isWhatsAppPreview ? "?wa_preview=2" : ""}`, getSiteOrigin()).href;
  const previewImage = isWhatsAppPreview ? "/og/whatsapp-products.jpg" : `/og/products/${slug}.jpg`;

  return {
    ...canonicalFor(`/products/${slug}`),
    title,
    description,
    openGraph: {
      type: "website",
      url,
      title,
      description,
      images: [{ url: new URL(previewImage, getSiteOrigin()).href, alt: isWhatsAppPreview ? "Four Petra Steel Door designs" : `${product.name} steel door` }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) {
    const imported = findImportedProduct(slug);
    if (!imported) notFound();
    return <ImportedProductPage product={imported} />;
  }

  const collection = collectionData.collections.find((item) => item.id === product.collection);
  const specifications = Object.entries(product.specifications).filter(([label]) => label !== "Product Name");

  return (
    <main className="product-page">
      <div className="product-page__inner">
        <nav className="product-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          {collection ? <Link href={`/collections/${collection.id}`}>{collection.name}</Link> : <span>{product.collection_name}</span>}
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <section className="product-detail" aria-labelledby="product-title">
          <div className="product-detail__visual">
            <div className="product-detail__image-wrap">
              <Image
                src={product.image}
                alt={`${product.name} steel door`}
                fill
                priority
                sizes="(max-width: 760px) 100vw, 55vw"
              />
            </div>
            {product.images.length > 1 && (
              <div className="product-detail__thumbnails" aria-label="More product views">
                {product.images.map((image, index) => (
                  <div className="product-detail__thumbnail" key={`${image}-${index}`}>
                    <Image src={image} alt={`${product.name}, view ${index + 1}`} fill sizes="88px" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="product-detail__content">
            <span className="product-detail__collection">{product.collection_name}</span>
            <h1 id="product-title">{product.name}</h1>
            <p className="product-detail__model">Model: {product.model}</p>
            {product.description.trim() && <p className="product-detail__description">{product.description}</p>}
            <ProductEnquiry product={{ id: product.id, name: product.name, image: product.image }} buttonSvg={getEnquiryButtonSvg()} />

            {specifications.length > 0 && (
              <section className="product-specifications" aria-labelledby="product-specifications-title">
                <div className="product-specifications__heading">
                  <h2 id="product-specifications-title">Specifications</h2>
                </div>
                <dl className="product-specifications__list">
                  {specifications.map(([label, value]) => (
                    <div className="product-specifications__row" key={label}>
                      <dt>{labelFor(label)}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </section>

        {collection && (
          <p className="product-page__return">
            <Link href={`/collections/${collection.id}`}>Browse more from {collection.name}</Link>
          </p>
        )}
      </div>
    </main>
  );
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
            <div className="product-detail__image-wrap">
              {images[0] && <Image src={images[0]} alt={`${product.name} steel door`} fill priority sizes="(max-width: 760px) 100vw, 55vw" />}
            </div>
            {images.length > 1 && (
              <div className="product-detail__thumbnails" aria-label="Product images">
                {images.slice(0, 8).map((image, index) => (
                  <div className="product-detail__thumbnail" key={`${image}-${index}`}>
                    <Image src={image} alt={`${product.name}, view ${index + 1}`} fill sizes="88px" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="product-detail__content">
            <span className="product-detail__collection">{category}</span>
            <h1 id="product-title">{product.name}</h1>
            {product.model && <p className="product-detail__model">Model: {product.model}</p>}
            {product.sku && product.sku !== product.model && <p className="product-detail__model">SKU: {product.sku}</p>}
            {description && <p className="product-detail__description">{description}</p>}
            <ProductEnquiry product={{ id: String(product.id), name: product.name, image: images[0] || "" }} buttonSvg={buttonSvg} />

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

        {product.description && product.description !== description && (
          <section className="product-detail__content" aria-label="Product description">
            <p className="product-detail__description">{product.description}</p>
          </section>
        )}
        {product.tags?.length > 0 && <p className="product-page__return">Features: {product.tags.join(" · ")}</p>}
      </div>
    </main>
  );
}
