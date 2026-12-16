"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "./loading-image";

export default function ProductImageGallery({ images, productName }: { images: string[]; productName: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeImage = images[activeIndex] || images[0];

  function openViewer() {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }

  function closeViewer() {
    if (dialogRef.current?.open) dialogRef.current.close();
  }

  function moveImage(direction: -1 | 1) {
    setActiveIndex((current) => (current + direction + images.length) % images.length);
  }

  function handleViewerKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft") { event.preventDefault(); moveImage(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); moveImage(1); }
  }

  if (!activeImage) return <div className="product-detail__image-wrap" aria-label="No product image available" />;

  return (
    <div className="product-image-gallery">
      <button className="product-detail__image-wrap product-detail__image-button" type="button" onClick={openViewer} aria-label={`Enlarge ${productName} image`}>
        <Image src={activeImage} alt={`${productName} steel door`} fill priority sizes="(max-width: 760px) 100vw, 55vw" />
      </button>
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
      <dialog
        ref={dialogRef}
        className="product-image-modal"
        aria-label={`${productName} image viewer`}
        onKeyDown={handleViewerKeyDown}
        onClick={(event) => { if (event.target === event.currentTarget) closeViewer(); }}
      >
        <button className="product-image-modal__close" type="button" onClick={closeViewer} aria-label="Close image viewer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
        <div className="product-image-modal__stage">
          <Image src={activeImage} alt={`${productName}, image ${activeIndex + 1} of ${images.length}`} fill sizes="92vw" />
        </div>
        <div className="product-image-modal__controls">
          <button type="button" onClick={() => moveImage(-1)} aria-label="Previous image">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg><span>Previous</span>
          </button>
          <span aria-live="polite">{activeIndex + 1} / {images.length}</span>
          <button type="button" onClick={() => moveImage(1)} aria-label="Next image">
            <span>Next</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </dialog>
    </div>
  );
}
