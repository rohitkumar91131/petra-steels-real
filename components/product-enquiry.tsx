"use client";

import Image from "./loading-image";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { emptyContactDetails, loadContactDetails, saveContactDetails, type ContactDetails } from "../lib/contact-storage";
import { mapsUrlForLocation } from "../lib/maps-url";
import { ContactProfileSettings } from "./contact-profile-settings";

type EnquirySubject = { id: string; name: string; image: string };
type ProductEnquiryProps = ({ product: EnquirySubject; collection?: never } | { collection: EnquirySubject; product?: never }) & {
  buttonSvg?: string;
  variant?: "detail" | "card";
};

function fillContactFields(form: HTMLFormElement | null, details: ContactDetails) {
  if (!form) return;
  for (const key of ["name", "email", "phone", "location"] as const) {
    const input = form.elements.namedItem(key);
    if (input instanceof HTMLInputElement) input.value = details[key];
  }
}

export function ProductEnquiry({ product, collection, buttonSvg, variant = "detail" }: ProductEnquiryProps) {
  const subject = (product ?? collection)!;
  const titleId = useId();
  const svgId = `enquiry-${titleId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  const uniqueButtonSvg = (buttonSvg || "")
    .replace(/\bid="([^"]+)"/g, (_, id: string) => `id="${svgId}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${svgId}-${id})`);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const previousOverflow = useRef<string | null>(null);
  const lastDetails = useRef<ContactDetails | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"success" | "error" | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [location, setLocation] = useState("");
  const [pendingSave, setPendingSave] = useState<ContactDetails | null>(null);
  const [storageNotice, setStorageNotice] = useState("");

  const prepareForm = useCallback(() => {
    const stored = loadContactDetails();
    const details = stored || emptyContactDetails;
    fillContactFields(formRef.current, details);
    setLocation(details.location);
    setPendingSave(null);
    setStorageNotice("");
    lastDetails.current = null;
  }, []);

  useEffect(() => {
    if (!cardOpen) return;
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    prepareForm();
    dialog.showModal();
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    nameRef.current?.focus();
  }, [cardOpen, prepareForm]);

  useEffect(() => () => {
    requestRef.current?.abort();
    if (previousOverflow.current !== null) document.body.style.overflow = previousOverflow.current;
  }, []);

  function openDialog() {
    if (variant === "card") { setCardOpen(true); return; }
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    prepareForm();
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
    setCardOpen(false);
    setPendingSave(null);
    setStorageNotice("");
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
    const stored = loadContactDetails();
    const field = (key: string) => typeof fields[key] === "string" ? fields[key].trim() : "";
    const details: ContactDetails = {
      name: field("name"), email: field("email"), phone: field("phone"), location: field("location"),
      interest: stored ? stored.interest : collection?.name || "",
    };
    lastDetails.current = details;
    const controller = new AbortController();
    requestRef.current = controller;
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, ...(product ? { productId: product.id } : { collectionId: subject.id }) }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Submission failed");
      if (!controller.signal.aborted) {
        setStatus("success");
        if (JSON.stringify(stored) !== JSON.stringify(details)) setPendingSave(details);
      }
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setSending(false);
      }
    }
  }

  function saveDetails(details: ContactDetails) {
    if (saveContactDetails(details)) {
      setPendingSave(null);
      setStorageNotice("Details saved in this browser.");
    } else setStorageNotice("Browser storage is unavailable. Your details were not saved.");
  }

  function currentDetails(): ContactDetails | null {
    if (!formRef.current) return lastDetails.current;
    const fields = new FormData(formRef.current);
    const field = (key: string) => String(fields.get(key) || "").trim();
    return { name: field("name"), email: field("email"), phone: field("phone"), location: field("location"),
      interest: loadContactDetails()?.interest || collection?.name || "" };
  }

  return (
    <>
      <button className={`product-enquiry__trigger${variant === "card" ? " product-card-enquiry" : ""}`} type="button" onClick={openDialog} aria-haspopup="dialog" aria-label={`Enquire about ${subject.name}`}>
        <span className="product-enquiry__art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: uniqueButtonSvg }} />
      </button>
      <dialog ref={dialogRef} className="product-enquiry" aria-labelledby={titleId} onClose={handleClose} onClick={handleBackdrop}>
        {(variant !== "card" || cardOpen) && <>
        <button className="product-enquiry__close" type="button" aria-label="Close enquiry" onClick={() => dialogRef.current?.close()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
        <h2 id={titleId}>{collection ? "Collection enquiry" : "Product enquiry"}</h2>
        <ContactProfileSettings getDetails={currentDetails} onApply={(details) => {
          fillContactFields(formRef.current, details); setLocation(details.location); setPendingSave(null);
        }} />
        <div className="product-enquiry__product">
          <Image src={subject.image} alt="" width={64} height={80} />
          <div><strong>{subject.name}</strong></div>
        </div>
        {status === "success" ? (
          <div className="product-enquiry__success" role="status">
            <p>Thank you. Your {collection ? "collection" : "product"} enquiry has been sent.</p>
            {pendingSave && <div className="enquiry-form__save">
              <p>Save your details in this browser for next time? Avoid saving on a shared device.</p>
              <div>
                <button type="button" onClick={() => saveDetails(pendingSave)}>Save as new profile</button>
                <button type="button" onClick={() => setPendingSave(null)}>No thanks</button>
              </div>
            </div>}
            {storageNotice && <p role="status">{storageNotice}</p>}
            <button className="product-enquiry__submit" type="button" onClick={() => dialogRef.current?.close()}>Close</button>
          </div>
        ) : (
          <form ref={formRef} className="product-enquiry__form" onSubmit={handleSubmit}>
            <label>Your name<input ref={nameRef} name="name" autoComplete="name" required maxLength={100} /></label>
            <label>Your email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
            <label>Your phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label>
            <div className="enquiry-form__location">
              <label>Location (optional)<input name="location" autoComplete="address-level2" maxLength={2048}
                placeholder="City, address or Google Maps link" onChange={(event) => setLocation(event.target.value)} /></label>
              <a href={mapsUrlForLocation(location)} target="_blank" rel="noopener noreferrer">Open Google Maps</a>
            </div>
            <label>Your enquiry<textarea name="message" required minLength={10} maxLength={5000} rows={4} /></label>
            <label className="product-enquiry__trap" aria-hidden="true">Leave empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
            {status === "error" && <p className="product-enquiry__error" role="alert">We couldn’t send your enquiry. Please try again.</p>}
            {storageNotice && <p role="status">{storageNotice}</p>}
            <button className="product-enquiry__submit" type="submit" disabled={sending}>{sending ? "Sending…" : "Submit enquiry"}</button>
          </form>
        )}
        </>}
      </dialog>
    </>
  );
}
