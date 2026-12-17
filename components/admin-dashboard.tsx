"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Image from "./loading-image";
import type adminCopy from "../data/admin.json";
import { AdminEnquiries, type EnquiryUpdate } from "./admin-enquiries";
import type { AdminEnquiry, EnquiryStatus } from "../lib/enquiry-types";

type AdminCopy = typeof adminCopy;
type RefreshMode = "manual" | "auto";
const refreshModeKey = "petra-admin-refresh-mode";

export function AdminDashboard({ copy }: { copy: AdminCopy }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [refreshMode, setRefreshMode] = useState<RefreshMode>("manual");
  const refreshModeRef = useRef<RefreshMode>("manual");
  const activeRequests = useRef(0);
  const [filter, setFilter] = useState<"all" | EnquiryStatus>("all");
  const [toast, setToast] = useState<{ message: string; showLink: boolean } | null>(null);
  const notified = useRef(new Set<string>());
  const sessionVersion = useRef(0);
  const mutationVersion = useRef(0);
  const requestSequence = useRef(0);
  const appliedRequest = useRef(0);
  const refreshingSession = useRef<Promise<boolean> | null>(null);
  const listRequest = useRef<{
    session: number; mutation: number; source: "initial" | "manual" | "auto";
    controller: AbortController; promise: Promise<number | null>;
  } | null>(null);

  const refreshSession = useCallback(() => {
    if (refreshingSession.current) return refreshingSession.current;
    const refresh = async () => {
      // Another tab may have refreshed the shared cookies while this tab waited.
      const check = await fetch("/api/admin/enquiries", { cache: "no-store" });
      if (check.ok) return true;
      if (check.status !== 401) throw new Error("load_error");
      const response = await fetch("/api/admin/refresh", { method: "POST" });
      if (response.status >= 500) throw new Error("load_error");
      return response.ok;
    };
    const operation = (async () => navigator.locks ? await navigator.locks.request("petra-admin-session-refresh", refresh) : await refresh())()
      .finally(() => { refreshingSession.current = null; });
    refreshingSession.current = operation;
    return operation;
  }, []);

  const loadEnquiries = useCallback((source: "initial" | "manual" | "auto" = "initial") => {
    // Check at request time too, so a queued timer cannot fetch after switching to manual.
    if (source === "auto" && (refreshModeRef.current !== "auto" || document.visibilityState !== "visible")) {
      return Promise.resolve(null);
    }
    const session = sessionVersion.current;
    const mutation = mutationVersion.current;
    if (listRequest.current?.session === session && listRequest.current.mutation === mutation) return listRequest.current.promise;
    const request = ++requestSequence.current;
    const controller = new AbortController();
    activeRequests.current++;
    setRefreshing(true);
    const operation = (async () => {
      let response = await fetch("/api/admin/enquiries", { cache: "no-store", signal: controller.signal });
      if (response.status === 401) {
        if (controller.signal.aborted) return null;
        if (!await refreshSession()) throw new Error("unauthorized");
        if (controller.signal.aborted) return null;
        response = await fetch("/api/admin/enquiries", { cache: "no-store", signal: controller.signal });
      }
      if (!response.ok) {
        const error = await response.json().catch(() => ({})) as { errorCode?: string };
        throw new Error(error.errorCode ?? "load_error");
      }
      const data = await response.json() as { enquiries: AdminEnquiry[] };
      if (controller.signal.aborted || session !== sessionVersion.current || mutation !== mutationVersion.current || request < appliedRequest.current) return null;
      appliedRequest.current = request;
      const fresh = data.enquiries.filter((item) => item.isNew && !notified.current.has(item.id));
      fresh.forEach((item) => notified.current.add(item.id));
      if (fresh.length) {
        setToast({ message: `${fresh.length} new ${fresh.length === 1 ? "enquiry" : "enquiries"} received`, showLink: true });
      }
      setEnquiries(data.enquiries);
      setAuthenticated(true);
      return fresh.length;
    })().finally(() => {
      activeRequests.current--;
      if (activeRequests.current === 0) setRefreshing(false);
      if (listRequest.current?.promise === operation) listRequest.current = null;
    });
    listRequest.current = { session, mutation, source, controller, promise: operation };
    return operation;
  }, [refreshSession]);

  const applyRefreshMode = useCallback((mode: RefreshMode) => {
    refreshModeRef.current = mode;
    if (mode === "manual" && listRequest.current?.source === "auto") {
      listRequest.current.controller.abort();
      listRequest.current = null;
    }
    setRefreshMode(mode);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem(refreshModeKey) === "auto") applyRefreshMode("auto");
    } catch { /* Manual refresh remains available without browser storage. */ }
    const syncMode = (event: StorageEvent) => {
      if (event.key === refreshModeKey || event.key === null) applyRefreshMode(event.newValue === "auto" ? "auto" : "manual");
    };
    window.addEventListener("storage", syncMode);
    return () => window.removeEventListener("storage", syncMode);
  }, [applyRefreshMode]);

  function changeRefreshMode(mode: RefreshMode) {
    applyRefreshMode(mode);
    try { localStorage.setItem(refreshModeKey, mode); } catch { /* Preference is kept for this visit. */ }
  }

  async function refreshList() {
    try {
      const fresh = await loadEnquiries("manual");
      if (fresh === 0) setToast({ message: "Enquiries are up to date", showLink: false });
    } catch {
      setToast({ message: "Couldn’t refresh enquiries. Please try again.", showLink: false });
    }
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const download = () => fetch(`/api/admin/enquiries/export?status=${filter}`, { cache: "no-store" });
      let response = await download();
      if (response.status === 401 && await refreshSession()) response = await download();
      if (!response.ok) throw new Error("export_failed");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `petra-enquiries-${filter}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setToast({ message: "CSV download started", showLink: false });
    } catch {
      setToast({ message: "Couldn’t export enquiries. Please try again or sign in again.", showLink: false });
    } finally { setExporting(false); }
  }

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 8000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    loadEnquiries()
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.message === "storage_unavailable") {
          setError(copy.databaseErrorMessage);
        }
      })
      .finally(() => setChecking(false));
  }, [loadEnquiries, copy.databaseErrorMessage]);

  useEffect(() => {
    if (!authenticated || refreshMode !== "auto") return;
    let timer: number | undefined;
    let stopped = false;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!stopped && refreshModeRef.current === "auto" && document.visibilityState === "visible") timer = window.setTimeout(checkForEnquiries, 10000);
    };
    const checkForEnquiries = async () => {
      try { await loadEnquiries("auto"); }
      catch (loadError: unknown) {
        if (refreshModeRef.current !== "auto") return;
        if (loadError instanceof Error && loadError.message === "unauthorized") {
          sessionVersion.current++;
          setAuthenticated(false);
          setEnquiries([]);
          setToast(null);
          setError("Your session expired. Please sign in again.");
        }
      } finally { schedule(); }
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [authenticated, loadEnquiries, refreshMode]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setChecking(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({})) as { errorCode?: string };
        if (data.errorCode === "invalid_password") setError(copy.invalidPasswordMessage);
        else if (data.errorCode === "rate_limited") setError("Too many sign-in attempts. Please try again in 15 minutes.");
        else if (data.errorCode === "storage_unavailable") setError(copy.databaseErrorMessage);
        else if (data.errorCode?.startsWith("missing_")) setError(copy.configurationErrorMessage);
        else setError(copy.loadErrorMessage);
        return;
      }
      setPassword("");
      await loadEnquiries();
    } catch {
      setError(copy.databaseErrorMessage);
    } finally {
      setChecking(false);
    }
  }

  async function updateEnquiry(id: string, update: EnquiryUpdate) {
    mutationVersion.current++;
    try {
      const send = () => fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      });
      let response = await send();
      if (response.status === 401) {
        const refreshed = await refreshSession();
        if (refreshed) response = await send();
        if (!refreshed || response.status === 401) {
          sessionVersion.current++;
          setToast(null);
          setAuthenticated(false);
          setEnquiries([]);
          setError("Your session expired. Please sign in again.");
          throw new Error("unauthorized");
        }
      }
      if (!response.ok) throw new Error("update_failed");
      const data = await response.json() as { enquiry: AdminEnquiry };
      setEnquiries((items) => items.map((item) => item.id === id ? data.enquiry : item));
    } finally { mutationVersion.current++; }
  }

  async function deleteEnquiry(id: string) {
    mutationVersion.current++;
    try {
      const send = () => fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, { method: "DELETE" });
      let response = await send();
      if (response.status === 401) {
        if (await refreshSession()) response = await send();
        if (response.status === 401) {
          sessionVersion.current++;
          setToast(null);
          setAuthenticated(false);
          setEnquiries([]);
          setError("Your session expired. Please sign in again.");
          throw new Error("unauthorized");
        }
      }
      if (!response.ok) throw new Error("delete_failed");
      setEnquiries((items) => items.filter((item) => item.id !== id));
      setToast({ message: "Enquiry deleted", showLink: false });
    } finally { mutationVersion.current++; }
  }

  async function handleLogout() {
    if (!window.confirm("Are you sure you want to sign out?")) return;
    sessionVersion.current++;
    notified.current.clear();
    setToast(null);
    try {
      await fetch("/api/admin/refresh", { method: "DELETE" });
    } catch {
      // Local state is cleared even if the logout request cannot reach the server.
    } finally {
      setError("");
      setAuthenticated(false);
      setEnquiries([]);
    }
  }

  if (checking && !authenticated) {
    return <p className="admin-loading">{copy.loadingLabel}</p>;
  }

  if (!authenticated) {
    return (
      <section className="admin-login" aria-labelledby="admin-login-heading">
        <h1 id="admin-login-heading">{copy.loginHeading}</h1>
        <form onSubmit={handleLogin}>
          <label htmlFor="admin-password">{copy.passwordLabel}</label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <button className="btn-primary" type="submit" disabled={checking}>
            {checking ? copy.loadingLabel : copy.loginButton}
          </button>
          <p className="admin-error" role="alert">{error}</p>
        </form>
      </section>
    );
  }

  return (
    <section className="admin-dashboard" aria-labelledby="admin-dashboard-heading">
      <div className="admin-dashboard-head">
        <div>
          <p className="admin-kicker">{copy.title}</p>
          <h1 id="admin-dashboard-heading">{copy.dashboardHeading}</h1>
        </div>
        <a className="admin-product-approval-link" href="/product-approval">Product approvals</a>
        <button className="admin-logout" type="button" onClick={handleLogout}>{copy.logoutButton}</button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-list-tools" id="admin-enquiry-list">
        <label className="admin-refresh-mode">Refresh mode
          <select value={refreshMode} onChange={(event) => changeRefreshMode(event.target.value as RefreshMode)}>
            <option value="manual">Manual</option>
            <option value="auto">Auto (10 seconds)</option>
          </select>
        </label>
        <button className="admin-refresh" type="button" onClick={() => void refreshList()} disabled={refreshing}>
          {refreshing && <Image className="admin-refresh-gif" src="/Rotating%20List%20Refresh%20Icon.gif" alt="" width={22} height={22} unoptimized />}
          <svg viewBox="0 0 24 24" aria-hidden="true" className={refreshing ? "admin-refresh-fallback" : "admin-refresh-icon"}>
            <path d="M4 4v13a2 2 0 0 0 2 2h7M8 4h11a2 2 0 0 1 2 2v6M8 8h8M8 12h5M15 17a4 4 0 0 1 7 1m0-3v3h-3m3 3v-3" />
          </svg>
          {refreshing ? "Refreshing…" : "Refresh list"}
        </button>
        <button className="admin-refresh" type="button" onClick={() => void exportCsv()} disabled={exporting} title="Export the current status filter">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
          </svg>
          {exporting ? "Exporting…" : "Export CSV"}
        </button>
      </div>
      <AdminEnquiries enquiries={enquiries} onUpdate={updateEnquiry} onDelete={deleteEnquiry} filter={filter} onFilter={setFilter} />
      {toast && <div className="admin-toast" role="status">
        <span>{toast.message}</span>
        {toast.showLink && <button type="button" onClick={() => {
          setFilter("all"); setToast(null);
          document.getElementById("admin-enquiry-list")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}>View list</button>}
        <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
      </div>}
    </section>
  );
}
