"use client";

import { useState, type FormEvent } from "react";
import { isGoogleMapsUrl } from "../lib/maps-url";

export function ContactForm({ collections }: { collections: string[] }) {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"success" | "error" | null>(null);
  const [locationError, setLocationError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const locationUrl = String(payload.locationUrl || "").trim();
    if (locationUrl && !isGoogleMapsUrl(locationUrl)) {
      setLocationError("Please paste a valid Google Maps link.");
      return;
    }
    setLocationError("");
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit}>
      <div className="enquiry-form__fields">
        <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={30} /></label>
        <label>Collection of interest
          <select name="interest" required defaultValue="">
            <option value="" disabled>Choose a collection</option>
            {collections.map((name) => <option key={name} value={name}>{name}</option>)}
            <option value="General enquiry">General enquiry</option>
          </select>
        </label>
        <label className="enquiry-form__wide">Google Maps location link (optional)
          <input name="locationUrl" type="url" maxLength={2048} placeholder="https://maps.app.goo.gl/..."
            aria-describedby="location-help" aria-invalid={!!locationError} onChange={() => setLocationError("")} />
          <small id="location-help">Share your location in Google Maps and paste the link here.</small>
          {locationError && <span className="enquiry-form__status--error" role="alert">{locationError}</span>}
        </label>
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
    </form>
  );
}
