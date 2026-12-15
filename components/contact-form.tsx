"use client";

import { useEffect, useState, type FormEvent } from "react";
import { mapsUrlForLocation } from "../lib/maps-url";

type ContactDetails = {
  name: string;
  email: string;
  phone: string;
  interest: string;
  location: string;
};

const storageKey = "petra-contact-details";
const emptyDetails: ContactDetails = { name: "", email: "", phone: "", interest: "", location: "" };

function readSavedDetails(value: string): ContactDetails | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    const details = { ...emptyDetails };
    for (const key of Object.keys(details) as (keyof ContactDetails)[]) {
      if (typeof record[key] === "string") details[key] = record[key].slice(0, key === "location" ? 2048 : 254);
    }
    return details;
  } catch { return null; }
}

export function ContactForm({ collections }: { collections: string[] }) {
  const [details, setDetails] = useState<ContactDetails>(emptyDetails);
  const [saved, setSaved] = useState(false);
  const [pendingSave, setPendingSave] = useState<ContactDetails | null>(null);
  const [storageNotice, setStorageNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    try {
      const value = localStorage.getItem(storageKey);
      const stored = value ? readSavedDetails(value) : null;
      if (stored) {
        if (stored.interest && stored.interest !== "General enquiry" && !collections.includes(stored.interest)) stored.interest = "";
        setDetails(stored);
        setSaved(true);
      }
    } catch { /* Browser storage may be unavailable. */ }
  }, [collections]);

  function change(key: keyof ContactDetails, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  function saveDetails(value: ContactDetails) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
      setSaved(true);
      setPendingSave(null);
      setStorageNotice("Details saved in this browser.");
    } catch {
      setStorageNotice("Browser storage is unavailable. Your details were not saved.");
    }
  }

  function forgetDetails() {
    try {
      localStorage.removeItem(storageKey);
      setSaved(false);
      setPendingSave(null);
      setDetails({ ...emptyDetails });
      setStorageNotice("Saved details removed from this browser.");
    } catch {
      setStorageNotice("Couldn’t remove saved details. Check your browser settings.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    setSending(true);
    setStatus(null);
    setPendingSave(null);
    setStorageNotice("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Submission failed");
      const message = form.elements.namedItem("message");
      if (message instanceof HTMLTextAreaElement) message.value = "";
      setStatus("success");
      if (saved) saveDetails(details);
      else setPendingSave({ ...details });
    } catch {
      setStatus("error");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit}>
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
        <button type="submit" disabled={sending}>{sending ? "Sending…" : "Send enquiry"}</button>
      </div>
      <p className={`enquiry-form__status${status ? ` enquiry-form__status--${status}` : ""}`} role="status" aria-live="polite">
        {status === "success" ? "Thank you. Your enquiry has been sent." : status === "error" ? "We couldn’t send your enquiry. Please try again or contact us by email." : ""}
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
