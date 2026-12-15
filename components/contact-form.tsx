"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { mapsUrlForLocation } from "../lib/maps-url";
import { emptyContactDetails, loadContactDetails, removeContactDetails, saveContactDetails, type ContactDetails } from "../lib/contact-storage";

export function ContactForm({ collections }: { collections: string[] }) {
  const [details, setDetails] = useState<ContactDetails>(emptyContactDetails);
  const [saved, setSaved] = useState(false);
  const [pendingSave, setPendingSave] = useState<ContactDetails | null>(null);
  const [storageNotice, setStorageNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<"success" | "error" | "invalid" | null>(null);
  const [feedback, setFeedback] = useState("");
  const feedbackRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setReady(true);
    const stored = loadContactDetails();
    if (stored) {
      if (stored.interest && stored.interest !== "General enquiry" && !collections.includes(stored.interest)) stored.interest = "";
      setDetails(stored);
      setSaved(true);
    }
  }, [collections]);

  useEffect(() => {
    if (status !== "success" && status !== "error") return;
    const element = feedbackRef.current;
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "nearest" });
  }, [status]);

  function change(key: keyof ContactDetails, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  function saveDetails(value: ContactDetails) {
    if (saveContactDetails(value)) {
      setSaved(true);
      setPendingSave(null);
      setStorageNotice("Details saved in this browser.");
    } else {
      setStorageNotice("Browser storage is unavailable. Your details were not saved.");
    }
  }

  function forgetDetails() {
    if (removeContactDetails()) {
      setSaved(false);
      setPendingSave(null);
      setDetails({ ...emptyContactDetails });
      setStorageNotice("Saved details removed from this browser.");
    } else {
      setStorageNotice("Couldn’t remove saved details. Check your browser settings.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const invalid = form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input:invalid, select:invalid, textarea:invalid");
    const messageField = form.elements.namedItem("message");
    if (invalid || (messageField instanceof HTMLTextAreaElement && messageField.value.trim().length < 10)) {
      setStatus("invalid");
      setFeedback("Please complete the required fields and enter at least 10 characters in your message.");
      const field = invalid || messageField as HTMLTextAreaElement;
      field.focus();
      if (invalid) invalid.reportValidity();
      return;
    }
    const payload = Object.fromEntries(new FormData(form).entries());
    setSending(true);
    setStatus(null);
    setFeedback("Sending your enquiry…");
    setPendingSave(null);
    setStorageNotice("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Submission failed");
      const message = form.elements.namedItem("message");
      if (message instanceof HTMLTextAreaElement) message.value = "";
      setStatus("success");
      setFeedback("Thank you. Your enquiry has been sent.");
      if (loadContactDetails()) saveDetails(details);
      else { setSaved(false); setPendingSave({ ...details }); }
    } catch {
      setStatus("error");
      setFeedback(controller.signal.aborted ? "The request timed out. Please check your connection and try again." : "We couldn’t send your enquiry. Please try again or contact us by email.");
    } finally {
      window.clearTimeout(timeout);
      setSending(false);
    }
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
      <div className="enquiry-form__fields">
        <label>Your name<input name="name" autoComplete="name" required maxLength={100} value={details.name} onChange={(e) => change("name", e.target.value)} /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} value={details.email} onChange={(e) => change("email", e.target.value)} /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={30} value={details.phone} onChange={(e) => change("phone", e.target.value)} /></label>
        <label>Collection of interest
          <select name="interest" required value={details.interest} onChange={(e) => change("interest", e.target.value)}>
            <option value="" disabled>Choose a collection</option>
            {collections.map((name) => <option key={name} value={name}>{name}</option>)}
            <option value="General enquiry">General enquiry</option>
          </select>
        </label>
        <div className="enquiry-form__wide enquiry-form__location">
          <label>Location (optional)
            <input name="location" type="text" autoComplete="address-level2" maxLength={2048} placeholder="City, address or Google Maps link"
              value={details.location} onChange={(e) => change("location", e.target.value)} />
          </label>
          <a href={mapsUrlForLocation(details.location)} target="_blank" rel="noopener noreferrer">Open Google Maps</a>
          <small>Enter a city like Patna, an address, or paste a Maps link.</small>
        </div>
        <label className="enquiry-form__wide">Your message
          <textarea name="message" required minLength={10} maxLength={5000} rows={5} />
        </label>
      </div>
      <label className="enquiry-form__trap" aria-hidden="true">
        Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="enquiry-form__actions">
        <p>We use your details to respond to your enquiry.</p>
        <button className="enquiry-form__submit" type="submit" disabled={!ready || sending}>
          {sending && <span className="enquiry-form__spinner" aria-hidden="true" />}
          {!ready ? "Loading form…" : sending ? "Sending…" : "Send enquiry"}
        </button>
      </div>
      <p ref={feedbackRef} tabIndex={-1} className={`enquiry-form__status${status ? ` enquiry-form__status--${status}` : ""}`} role="status" aria-live="polite">
        {sending || status ? feedback : ""}
      </p>
      {pendingSave && <div className="enquiry-form__save">
        <p>Save your details in this browser for next time? Avoid saving on a shared device.</p>
        <div>
          <button type="button" onClick={() => saveDetails(pendingSave)}>Save details</button>
          <button type="button" onClick={() => setPendingSave(null)}>No thanks</button>
        </div>
      </div>}
      {saved && <button className="enquiry-form__forget" type="button" onClick={forgetDetails}>Forget saved details</button>}
      {storageNotice && <p className="enquiry-form__status" role="status">{storageNotice}</p>}
    </form>
  );
}
