"use client";

import { useState } from "react";
import Image from "./loading-image";

export default function ProductImageGallery({ images, productName }: { images: string[]; productName: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] || images[0];

  if (!activeImage) return <div className="product-detail__image-wrap" aria-label="No product image available" />;

  return (
    <div className="product-image-gallery">
      <div className="product-detail__image-wrap">
        <Image src={activeImage} alt={`${productName} steel door`} fill priority sizes="(max-width: 760px) 100vw, 55vw" />
      </div>
      {images.length > 1 && (
        <div className="product-detail__thumbnails" role="group" aria-label="Choose product image">
          {images.slice(0, 8).map((image, index) => (
            <button
              className={`product-detail__thumbnail${index === activeIndex ? " is-active" : ""}`}
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show ${productName}, image ${index + 1}`}
              aria-pressed={index === activeIndex}
            >
              <Image src={image} alt="" fill sizes="72px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
