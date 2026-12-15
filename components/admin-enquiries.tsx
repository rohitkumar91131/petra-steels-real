"use client";

import Image from "./loading-image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { enquiryStatuses, statusLabels, type AdminEnquiry, type EnquiryStatus } from "../lib/enquiry-types";
import { isGoogleMapsUrl, mapsUrlForLocation } from "../lib/maps-url";

export type EnquiryUpdate = { status: EnquiryStatus } | { note: string } | { read: true };
type UpdateEnquiry = (id: string, update: EnquiryUpdate) => Promise<void>;

function AdminModal({ title, onClose, children, busy = false }: { title: string; onClose: () => void; children: ReactNode; busy?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  function handleBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (busy) return;
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
  }

  return (
    <dialog ref={dialogRef} className="admin-modal" aria-labelledby={titleId} onClose={onClose} onClick={handleBackdrop}
      onCancel={(event) => { if (busy) event.preventDefault(); }}>
      <div className="admin-modal__heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="admin-modal__close" aria-label="Close dialog" disabled={busy} onClick={() => dialogRef.current?.close()}>×</button>
      </div>
      {children}
    </dialog>
  );
}

function DeleteControl({ enquiry, onDelete }: { enquiry: AdminEnquiry; onDelete: (id: string) => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(false);
  async function remove() {
    setDeleting(true);
    setError(false);
    try { await onDelete(enquiry.id); setConfirming(false); }
    catch { setError(true); }
    finally { setDeleting(false); }
  }
  return <>
    <button type="button" className="admin-delete-button" aria-label={`Delete enquiry from ${enquiry.name}`}
      onClick={() => { setError(false); setConfirming(true); }}>Delete</button>
    {confirming && <AdminModal title="Delete enquiry?" busy={deleting} onClose={() => setConfirming(false)}>
      <p>Delete the enquiry from {enquiry.name}? This permanently removes it and its notes from the database.</p>
      {error && <p className="admin-inline-error" role="alert">Couldn’t delete the enquiry. Please try again.</p>}
      <div className="admin-delete-actions">
        <button type="button" className="admin-text-button" disabled={deleting} onClick={() => setConfirming(false)}>Cancel</button>
        <button type="button" className="admin-delete-button admin-delete-confirm" disabled={deleting} onClick={() => void remove()}>
          {deleting ? "Deleting…" : "Delete permanently"}
        </button>
      </div>
    </AdminModal>}
  </>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString();
}

function CustomerDetails({ enquiry, showName = true }: { enquiry: AdminEnquiry; showName?: boolean }) {
  const location = enquiry.location || enquiry.locationUrl;
  return (
    <div className="admin-customer">
      {showName && <strong>{enquiry.name}</strong>}
      <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a>
      {enquiry.phone && <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`}>{enquiry.phone}</a>}
      {location && <>
        {!isGoogleMapsUrl(location) && <span>{location}</span>}
        <a href={mapsUrlForLocation(location)} target="_blank" rel="noopener noreferrer">View location</a>
      </>}
    </div>
  );
}

function NewIndicator({ enquiry, onUpdate }: { enquiry: AdminEnquiry; onUpdate: UpdateEnquiry }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  if (!enquiry.isNew) return null;
  async function markRead() {
    setSaving(true);
    setError(false);
    try { await onUpdate(enquiry.id, { read: true }); }
    catch { setError(true); }
    finally { setSaving(false); }
  }
  return <div className="admin-new-indicator">
    <span className="admin-new-tag">New</span>
    <button type="button" onClick={() => void markRead()} disabled={saving} aria-label={`Mark enquiry from ${enquiry.name} as read`}>
      {saving ? "Saving…" : "Mark read"}
    </button>
    {error && <span className="admin-inline-error" role="alert">Couldn’t mark as read.</span>}
  </div>;
}

function EnquiryThumbnail({ enquiry, onPreview }: { enquiry: AdminEnquiry; onPreview: () => void }) {
  const image = enquiry.productImage || enquiry.collectionImage;
  const name = enquiry.productName || enquiry.collectionName;
  const id = enquiry.productId || enquiry.collectionId;
  const kind = enquiry.productId ? "Product" : "Collection";
  if (!image) return <span className="admin-muted">{name || "General enquiry"}</span>;
  return (
    <div className="admin-enquiry-subject">
      <button className="admin-product-thumb" type="button" onClick={onPreview} aria-label={`Preview ${name || kind}`}>
        <Image src={image} alt="" width={48} height={60} />
        <span>{name}</span>
      </button>
      {id && <span className="admin-muted">{kind} ID: {id}</span>}
    </div>
  );
}

function StatusControl({ enquiry, onUpdate }: { enquiry: AdminEnquiry; onUpdate: UpdateEnquiry }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function change(status: EnquiryStatus) {
    setSaving(true);
    setError("");
    try { await onUpdate(enquiry.id, { status }); }
    catch { setError("Couldn’t update status."); }
    finally { setSaving(false); }
  }
  return (
    <div className="admin-status">
      <select aria-label={`Status for ${enquiry.name}`} className={`admin-status--${enquiry.status}`}
        value={enquiry.status} disabled={saving} onChange={(event) => void change(event.target.value as EnquiryStatus)}>
        {enquiryStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
      </select>
      {error && <span className="admin-inline-error" role="alert">{error}</span>}
    </div>
  );
}

function NotesModal({ enquiry, onUpdate, onClose }: { enquiry: AdminEnquiry; onUpdate: UpdateEnquiry; onClose: () => void }) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note.trim()) return;
    setSaving(true);
    setError("");
    try { await onUpdate(enquiry.id, { note: note.trim() }); setNote(""); }
    catch { setError("Couldn’t save the note. Please try again."); }
    finally { setSaving(false); }
  }
  return (
    <AdminModal title={`Notes for ${enquiry.name}`} onClose={onClose}>
      {enquiry.notes.length ? (
        <ul className="admin-notes">
          {[...enquiry.notes].reverse().map((item) => (
            <li key={item.id}><p>{item.text}</p><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></li>
          ))}
        </ul>
      ) : <p className="admin-muted">No notes yet.</p>}
      <form className="admin-note-form" onSubmit={save}>
        <label>Add a note<textarea value={note} onChange={(event) => setNote(event.target.value)} required maxLength={2000} rows={4} /></label>
        {error && <p className="admin-inline-error" role="alert">{error}</p>}
        <button type="submit" disabled={saving || !note.trim()}>{saving ? "Saving…" : "Save note"}</button>
      </form>
    </AdminModal>
  );
}

export function AdminEnquiries({ enquiries, onUpdate, onDelete, filter, onFilter }: {
  enquiries: AdminEnquiry[]; onUpdate: UpdateEnquiry;
  onDelete: (id: string) => Promise<void>;
  filter: "all" | EnquiryStatus; onFilter: (filter: "all" | EnquiryStatus) => void;
}) {
  const [notesId, setNotesId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const notesEnquiry = enquiries.find((item) => item.id === notesId);
  const preview = enquiries.find((item) => item.id === previewId);
  const visibleEnquiries = filter === "all" ? enquiries : enquiries.filter((item) => item.status === filter);
  const notesButton = (item: AdminEnquiry) => (
    <button className="admin-text-button" type="button" aria-label={`Notes for ${item.name} (${item.notes.length})`} onClick={() => setNotesId(item.id)}>Notes ({item.notes.length})</button>
  );

  return (
    <>
      <div className="admin-filters" role="group" aria-label="Filter enquiries by status">
        {(["all", ...enquiryStatuses] as const).map((value) => {
          const count = value === "all" ? enquiries.length : enquiries.filter((item) => item.status === value).length;
          const label = value === "all" ? "All" : statusLabels[value];
          return (
            <button key={value} type="button" aria-label={`${label} enquiries (${count})`} title={label}
              aria-pressed={filter === value} onClick={() => onFilter(value)}>
              <Image className="admin-filter-icon" src={`/status-icons/${value === "archived" ? "archive" : value.replace("_", "-")}.svg`}
                alt="" width={24} height={24} unoptimized />
              <span className="admin-filter-label">{label}</span>
              <span className="admin-filter-count">{count}</span>
              <span className="admin-filter-badge" aria-hidden="true">{count > 9 ? "9+" : count}</span>
            </button>
          );
        })}
      </div>
      {visibleEnquiries.length === 0 && (
        <p className="admin-empty" role="status">
          {enquiries.length === 0 ? "No enquiries yet." : `No ${statusLabels[filter as EnquiryStatus].toLowerCase()} enquiries.`}
        </p>
      )}
      {visibleEnquiries.length > 0 && <>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <caption className="visually-hidden">Website enquiries</caption>
          <thead><tr>
            <th scope="col">Customer</th><th scope="col">Enquiry for</th><th scope="col">Collection</th>
            <th scope="col">Message</th><th scope="col">Status</th><th scope="col">Notes</th><th scope="col">Received</th><th scope="col">Actions</th>
          </tr></thead>
          <tbody>{visibleEnquiries.map((item) => (
            <tr key={item.id}>
              <td><NewIndicator enquiry={item} onUpdate={onUpdate} /><CustomerDetails enquiry={item} /></td>
              <td><EnquiryThumbnail enquiry={item} onPreview={() => setPreviewId(item.id)} /></td>
              <td>{item.interest}</td>
              <td className="admin-message">{item.message}</td>
              <td><StatusControl enquiry={item} onUpdate={onUpdate} /></td>
              <td>{notesButton(item)}</td>
              <td><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></td>
              <td><DeleteControl enquiry={item} onDelete={onDelete} /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="admin-cards">
        {visibleEnquiries.map((item) => (
          <article className="admin-enquiry-card" key={item.id}>
            <div className="admin-enquiry-card__head">
              <h2>{item.name}</h2><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
            </div>
            <NewIndicator enquiry={item} onUpdate={onUpdate} />
            <CustomerDetails enquiry={item} showName={false} />
            <div className="admin-enquiry-card__section">
              <span>Enquiry for</span><EnquiryThumbnail enquiry={item} onPreview={() => setPreviewId(item.id)} />
            </div>
            <div className="admin-enquiry-card__section"><span>Collection</span>{item.interest}</div>
            <div className="admin-enquiry-card__section"><span>Message</span><p className="admin-message">{item.message}</p></div>
            <div className="admin-enquiry-card__actions">
              <StatusControl enquiry={item} onUpdate={onUpdate} />{notesButton(item)}<DeleteControl enquiry={item} onDelete={onDelete} />
            </div>
          </article>
        ))}
      </div>
      </>}
      {notesEnquiry && <NotesModal key={notesEnquiry.id} enquiry={notesEnquiry} onUpdate={onUpdate} onClose={() => setNotesId(null)} />}
      {(preview?.productImage || preview?.collectionImage) && (
        <AdminModal title={preview.productName || preview.collectionName || "Enquiry preview"} onClose={() => setPreviewId(null)}>
          <div className="admin-product-preview">
            <Image src={(preview.productImage || preview.collectionImage)!} alt={preview.productName || preview.collectionName || "Enquiry"} fill sizes="(max-width: 600px) 85vw, 480px" />
          </div>
          {preview.productSlug && (
            <Link className="admin-view-product" href={`/products/${encodeURIComponent(preview.productSlug)}`} target="_blank" rel="noreferrer">
              View product <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </Link>
          )}
          {preview.collectionId && (
            <Link className="admin-view-product" href={`/collections/${encodeURIComponent(preview.collectionId)}`} target="_blank" rel="noreferrer">
              View collection <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </Link>
          )}
        </AdminModal>
      )}
    </>
  );
}
