"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "./loading-image";
import type { ProductApprovalProduct } from "../lib/product-approval-catalog";

type Status = "pending" | "approved" | "removed";
type ApprovalMap = Record<string, { status: Status; notes?: string; updatedAt?: string }>;
type Filter = "all" | Status;
type GalleryState = { product: ProductApprovalProduct; imageIndex: number } | null;

const filters: Filter[] = ["all", "pending", "approved", "removed"];
const statusLabels: Record<Filter, string> = {
  all: "All products",
  pending: "Pending",
  approved: "Approved",
  removed: "Removed",
};

export function ProductApprovalClient({ products }: { products: ProductApprovalProduct[] }) {
  const [approvals, setApprovals] = useState<ApprovalMap>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const [gallery, setGallery] = useState<GalleryState>(null);

  const apiRequest = useCallback(async (url: string, init?: RequestInit) => {
    let response = await fetch(url, { ...init, cache: "no-store" });
    if (response.status === 401) {
      const refresh = await fetch("/api/admin/refresh", { method: "POST", cache: "no-store" });
      if (refresh.ok) response = await fetch(url, { ...init, cache: "no-store" });
    }
    return response;
  }, []);

  const loadApprovals = useCallback(async () => {
    setLoading(true);
    setAuthRequired(false);
    setError("");
    try {
      const response = await apiRequest("/api/admin/product-approvals");
      if (response.status === 401) {
        setAuthRequired(true);
        return;
      }
      if (!response.ok) throw new Error(response.status === 503 ? "Database is unavailable. Please try again." : "Could not load approval statuses.");
      const data = await response.json() as { approvals: ApprovalMap };
      setApprovals(data.approvals || {});
      setNoteDrafts(Object.fromEntries(Object.entries(data.approvals || {}).map(([key, approval]) => [key, approval.notes || ""])));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load approval statuses.");
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => { void loadApprovals(); }, [loadApprovals]);

  useEffect(() => {
    if (!gallery) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGallery(null);
      if (event.key === "ArrowRight") setGallery((current) => current && ({
        ...current,
        imageIndex: (current.imageIndex + 1) % current.product.images.length,
      }));
      if (event.key === "ArrowLeft") setGallery((current) => current && ({
        ...current,
        imageIndex: (current.imageIndex - 1 + current.product.images.length) % current.product.images.length,
      }));
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [gallery]);

  async function updateStatus(product: ProductApprovalProduct, status: Status) {
    const previousApproval = approvals[product.productKey];
    setApprovals((current) => ({
      ...current,
      [product.productKey]: { ...current[product.productKey], status },
    }));
    setSaving(product.productKey);
    setError("");
    try {
      const response = await apiRequest("/api/admin/product-approvals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productKey: product.productKey, status }),
      });
      if (response.status === 401) {
        setAuthRequired(true);
        throw new Error("Your admin session has expired. Sign in again to continue.");
      }
      if (!response.ok) throw new Error(response.status === 503 ? "Database is unavailable. The status was not saved." : "The status could not be saved.");
      const data = await response.json() as { approval: { status: Status; updatedAt: string } };
      setApprovals((current) => ({
        ...current,
        [product.productKey]: { ...current[product.productKey], ...data.approval },
      }));
    } catch (saveError) {
      setApprovals((current) => {
        if (previousApproval) return { ...current, [product.productKey]: previousApproval };
        const next = { ...current };
        delete next[product.productKey];
        return next;
      });
      setError(saveError instanceof Error ? saveError.message : "The status could not be saved.");
    } finally {
      setSaving(null);
    }
  }

  async function saveNotes(product: ProductApprovalProduct) {
    const notes = noteDrafts[product.productKey] ?? approvals[product.productKey]?.notes ?? "";
    setSaving(product.productKey);
    setError("");
    try {
      const response = await apiRequest("/api/admin/product-approvals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productKey: product.productKey, notes }),
      });
      if (response.status === 401) {
        setAuthRequired(true);
        throw new Error("Your admin session has expired. Sign in again to continue.");
      }
      if (!response.ok) throw new Error(response.status === 503 ? "Database is unavailable. Notes were not saved." : "Notes could not be saved.");
      const data = await response.json() as { approval: { notes: string; updatedAt: string } };
      setApprovals((current) => ({
        ...current,
        [product.productKey]: { ...current[product.productKey], ...data.approval },
      }));
      setNoteDrafts((current) => ({ ...current, [product.productKey]: data.approval.notes }));
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Notes could not be saved.");
    } finally {
      setSaving(null);
    }
  }

  const counts = useMemo(() => products.reduce((count, product) => {
    const status = approvals[product.productKey]?.status || "pending";
    count[status]++;
    return count;
  }, { pending: 0, approved: 0, removed: 0 }), [approvals, products]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const status = approvals[product.productKey]?.status || "pending";
      if (filter !== "all" && status !== filter) return false;
      if (!query) return true;
      return [product.name, product.model, product.sku, product.category, product.productUrl, product.source]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [approvals, filter, products, search]);

  const categoryGroups = useMemo(() => {
    const groups = new Map<string, ProductApprovalProduct[]>();
    visibleProducts.forEach((product) => {
      const category = product.category || "Uncategorized";
      groups.set(category, [...(groups.get(category) || []), product]);
    });
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [visibleProducts]);

  if (authRequired && !loading) {
    return (
      <section className="product-approval-auth">
        <p className="product-approval-kicker">Petra Steel Door</p>
        <h1>Sign in to manage product approvals</h1>
        <p>Product approval changes are restricted to the admin account.</p>
        <a href="/admin">Sign in to Admin</a>
      </section>
    );
  }

  return (
    <section className="product-approval" aria-labelledby="product-approval-title">
      <header className="product-approval__header">
        <div>
          <p className="product-approval-kicker">Petra Steel Door · Catalog review</p>
          <h1 id="product-approval-title">Product approval</h1>
          <p className="product-approval__intro">Review existing and newly imported products. Approval status is saved to MongoDB.</p>
        </div>
        <a className="product-approval__admin-link" href="/admin">Admin dashboard</a>
      </header>

      <div className="product-approval__summary" aria-label="Approval totals">
        <span>{products.length} total products</span>
        <span>{counts.pending} pending</span>
        <span>{counts.approved} approved</span>
        <span>{counts.removed} removed</span>
      </div>

      <div className="product-approval__tools">
        <label className="product-approval__search">
          <span className="sr-only">Search products</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, model, category, URL…" />
        </label>
        <button type="button" className="product-approval__refresh" onClick={() => void loadApprovals()} disabled={loading}>
          {loading ? "Loading…" : "Refresh status"}
        </button>
      </div>

      <nav className="product-approval__filters" aria-label="Filter products by status">
        {filters.map((item) => (
          <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>
            {statusLabels[item]}{item !== "all" && <span>{counts[item]}</span>}
          </button>
        ))}
      </nav>

      {error && <p className="product-approval__error" role="alert">{error}</p>}
      {loading ? <p className="product-approval__empty">Loading products and approval statuses…</p> : null}
      {!loading && visibleProducts.length === 0 ? <p className="product-approval__empty">No products match this search.</p> : null}

      {categoryGroups.map(([category, categoryProducts]) => (
        <section className="product-approval__category-group" key={category} aria-labelledby={`category-${category.replace(/[^A-Za-z0-9_-]/g, "-")}`}>
          <header className="product-approval__category-heading">
            <h2 id={`category-${category.replace(/[^A-Za-z0-9_-]/g, "-")}`}>{category}</h2>
            <span>{categoryProducts.length} {categoryProducts.length === 1 ? "product" : "products"}</span>
          </header>
          <div className="product-approval__grid">
        {categoryProducts.map((product) => {
          const status = approvals[product.productKey]?.status || "pending";
          const image = product.images[0];
          return (
            <article className={`approval-card approval-card--${status}`} key={product.productKey}>
              <div className="approval-card__image-area">
                {image ? (
                  <button className="approval-card__image-button" type="button" onClick={() => setGallery({ product, imageIndex: 0 })} aria-label={`View ${product.name} images`}>
                    <span className="approval-card__image-frame">
                      <Image src={image} alt={product.name} fill sizes="(max-width: 700px) 100vw, (max-width: 1150px) 50vw, 33vw" unoptimized />
                    </span>
                    {product.imageCount > 1 && <span className="approval-card__image-count">{product.imageCount} photos</span>}
                    <span className="approval-card__zoom-hint">Tap to enlarge</span>
                  </button>
                ) : <div className="approval-card__no-image">No image available</div>}
              </div>
              <div className="approval-card__body">
                <div className="approval-card__topline">
                  <span className="approval-card__source">{product.source}</span>
                  <span className={`approval-card__status approval-card__status--${status}`}>{statusLabels[status]}</span>
                </div>
                <h2>{product.name}</h2>
                {(product.model || product.sku) && (
                  <p className="approval-card__model">{product.model}{product.sku && product.sku !== product.model ? ` · SKU ${product.sku}` : ""}</p>
                )}
                {product.category && <p className="approval-card__category">{product.category}</p>}
                {product.productUrl && <a className="approval-card__url" href={product.productUrl} target="_blank" rel="noopener noreferrer">{product.productUrl}</a>}

                {product.images.length > 1 && (
                  <div className="approval-card__thumbnails" aria-label={`${product.images.length} product images`}>
                    {product.images.slice(1, 5).map((url, index) => (
                      <button key={url} type="button" onClick={() => setGallery({ product, imageIndex: index + 1 })} aria-label={`View photo ${index + 2} of ${product.name}`}>
                        <Image src={url} alt="" fill sizes="52px" unoptimized />
                      </button>
                    ))}
                    {product.images.length > 5 && <button className="approval-card__more" type="button" onClick={() => setGallery({ product, imageIndex: 5 })}>+{product.images.length - 5}</button>}
                  </div>
                )}

                {product.details.length > 0 && (
                  <details className="approval-card__details">
                    <summary>Product details</summary>
                    <dl>{product.details.map((item) => (
                      <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
                    ))}</dl>
                  </details>
                )}

                <div className="approval-card__notes">
                  <label htmlFor={`approval-notes-${product.productKey.replace(/[^A-Za-z0-9_-]/g, "-")}`}>Notes</label>
                  <textarea
                    id={`approval-notes-${product.productKey.replace(/[^A-Za-z0-9_-]/g, "-")}`}
                    value={noteDrafts[product.productKey] ?? approvals[product.productKey]?.notes ?? ""}
                    onChange={(event) => setNoteDrafts((current) => ({ ...current, [product.productKey]: event.target.value }))}
                    maxLength={3000}
                    placeholder="What should be added or changed for this product?"
                    rows={3}
                  />
                  <div className="approval-card__notes-footer">
                    <span>{(noteDrafts[product.productKey] ?? approvals[product.productKey]?.notes ?? "").length}/3000</span>
                    <button
                      type="button"
                      onClick={() => void saveNotes(product)}
                      disabled={saving === product.productKey || (noteDrafts[product.productKey] ?? approvals[product.productKey]?.notes ?? "") === (approvals[product.productKey]?.notes ?? "")}
                    >
                      {saving === product.productKey ? "Saving…" : "Save notes"}
                    </button>
                  </div>
                </div>

                <div className="approval-card__actions">
                  <button type="button" className="approval-card__approve" onClick={() => void updateStatus(product, "approved")} disabled={saving === product.productKey || status === "approved"}>
                    {saving === product.productKey ? "Saving…" : status === "approved" ? "Approved ✓" : "Approve"}
                  </button>
                  {status === "removed" ? (
                    <button type="button" className="approval-card__restore" onClick={() => void updateStatus(product, "pending")} disabled={saving === product.productKey}>Restore</button>
                  ) : (
                    <button type="button" className="approval-card__remove" onClick={() => void updateStatus(product, "removed")} disabled={saving === product.productKey}>Remove</button>
                  )}
                  {status === "approved" && <button type="button" className="approval-card__reset" onClick={() => void updateStatus(product, "pending")} disabled={saving === product.productKey}>Set pending</button>}
                </div>
              </div>
            </article>
          );
        })}
          </div>
        </section>
      ))}

      {gallery && (
        <div className="approval-gallery" role="dialog" aria-modal="true" aria-label={`${gallery.product.name} images`}>
          <button className="approval-gallery__backdrop" type="button" aria-label="Close image viewer" onClick={() => setGallery(null)} />
          <section className="approval-gallery__panel">
            <header><h2>{gallery.product.name}</h2><button type="button" onClick={() => setGallery(null)} aria-label="Close">×</button></header>
            <div className="approval-gallery__image-wrap">
              <Image src={gallery.product.images[gallery.imageIndex]} alt={`${gallery.product.name}, photo ${gallery.imageIndex + 1}`} fill sizes="(max-width: 700px) 95vw, 1100px" unoptimized />
            </div>
            <footer>
              <button type="button" onClick={() => setGallery({ ...gallery, imageIndex: (gallery.imageIndex - 1 + gallery.product.images.length) % gallery.product.images.length })} disabled={gallery.product.images.length < 2}>Previous</button>
              <span>Image {gallery.imageIndex + 1} of {gallery.product.images.length}</span>
              <button type="button" onClick={() => setGallery({ ...gallery, imageIndex: (gallery.imageIndex + 1) % gallery.product.images.length })} disabled={gallery.product.images.length < 2}>Next</button>
            </footer>
          </section>
        </div>
      )}
    </section>
  );
}
