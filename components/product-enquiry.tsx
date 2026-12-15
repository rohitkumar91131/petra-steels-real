"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";

type ProductEnquiryProps = {
  product: { id: string; name: string; image: string };
};

export function ProductEnquiry({ product }: ProductEnquiryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const previousOverflow = useRef<string | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"success" | "error" | null>(null);

  useEffect(() => () => {
    requestRef.current?.abort();
    if (previousOverflow.current !== null) document.body.style.overflow = previousOverflow.current;
  }, []);

  function openDialog() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    nameRef.current?.focus();
  }

  function handleClose() {
    requestRef.current?.abort();
    requestRef.current = null;
    if (previousOverflow.current !== null) {
      document.body.style.overflow = previousOverflow.current;
      previousOverflow.current = null;
    }
    formRef.current?.reset();
    setSending(false);
    setStatus(null);
  }

  function handleBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      event.currentTarget.close();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
    const controller = new AbortController();
    requestRef.current = controller;
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, productId: product.id }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Submission failed");
      if (!controller.signal.aborted) setStatus("success");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setSending(false);
      }
    }
  }

  return (
    <>
      <button className="product-enquiry__trigger" type="button" onClick={openDialog} aria-haspopup="dialog" aria-label={`Inquire about ${product.name}`}>
        <Image src="/enquiry%20button%20svg/petro-steel-inquiry-button.svg" alt="" width={230} height={61} unoptimized />
      </button>
      <dialog ref={dialogRef} className="product-enquiry" aria-labelledby="product-enquiry-title" onClose={handleClose} onClick={handleBackdrop}>
        <button className="product-enquiry__close" type="button" aria-label="Close enquiry" onClick={() => dialogRef.current?.close()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
        <h2 id="product-enquiry-title">Product enquiry</h2>
        <div className="product-enquiry__product">
          <Image src={product.image} alt="" width={64} height={80} />
          <div><strong>{product.name}</strong><span>Product ID {product.id}</span></div>
        </div>
        {status === "success" ? (
          <div className="product-enquiry__success" role="status">
            <p>Thank you. Your product enquiry has been sent.</p>
            <button className="product-enquiry__submit" type="button" onClick={() => dialogRef.current?.close()}>Close</button>
          </div>
        ) : (
          <form ref={formRef} className="product-enquiry__form" onSubmit={handleSubmit}>
            <label>Customer name<input ref={nameRef} name="name" autoComplete="name" required maxLength={100} /></label>
            <label>Customer email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
            <label>Customer number<input name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label>
            <label>Enquiry<textarea name="message" required minLength={10} maxLength={5000} rows={4} /></label>
            <label className="product-enquiry__trap" aria-hidden="true">Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
            {status === "error" && <p className="product-enquiry__error" role="alert">We couldn’t send your enquiry. Please try again.</p>}
            <button className="product-enquiry__submit" type="submit" disabled={sending}>{sending ? "Sending…" : "Submit enquiry"}</button>
          </form>
        )}
      </dialog>
    </>
  );
}
