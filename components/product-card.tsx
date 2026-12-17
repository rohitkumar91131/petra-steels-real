import Link from "next/link";
import Image from "./loading-image";
import { ProductEnquiry } from "./product-enquiry";
import { whatsappPhone } from "../lib/whatsapp";

export type ProductCardProps = {
  id: string;
  name: string;
  href: string;
  image: string;
  model?: string;
  category?: string;
  buttonSvg: string;
  imageSizes?: string;
};

export default function ProductCard({
  id,
  name,
  href,
  image,
  model,
  category,
  buttonSvg,
  imageSizes = "(max-width: 560px) 44vw, (max-width: 900px) 30vw, 22vw",
}: ProductCardProps) {
  return (
    <li className="products-card">
      <Link href={href} aria-label={`View ${name}`}>
        <span className="products-card__image-wrap">
          {image && <Image src={image} alt={`${name} steel door`} fill sizes={imageSizes} />}
        </span>
        <span className="products-card__details">
          <span className="products-card__name">{name}</span>
          {model && <span className="products-card__model">{model}</span>}
          {category && <span className="products-card__model">{category}</span>}
        </span>
      </Link>
      <div className="product-card-actions product-card-actions--inline">
        <ProductEnquiry variant="card" buttonSvg={buttonSvg} product={{ id, name, image }} />
        <a
          className="product-card-whatsapp"
          href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(`Hi, I'm interested in ${name}: https://www.petrasteeldoors.com${href}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ask about ${name} on WhatsApp`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.7 8.7 0 0 1-12.9 7.6L3 20.5l1.2-4.5a8.7 8.7 0 1 1 16.3-4.3Z" /><path d="M8.2 7.8c.3-.3.7-.3.9.1l1.1 2.1c.1.3.1.5-.2.8l-.7.8c.7 1.5 1.8 2.6 3.4 3.3l.8-.9c.2-.2.5-.3.8-.1l2.1 1c.4.2.5.5.3.9-.4.9-1.2 1.3-2.1 1.1-3.5-.7-6.2-3.3-7.3-6.6-.3-1 .1-1.9.9-2.5Z" /></svg>
          WhatsApp
        </a>
      </div>
    </li>
  );
}
