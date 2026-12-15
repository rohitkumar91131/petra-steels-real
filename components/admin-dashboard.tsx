"use client";

import { useEffect, useState, type FormEvent } from "react";
import type adminCopy from "../data/admin.json";
type AdminCopy = typeof adminCopy;
type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  productId?: string;
  productName?: string;
  productSlug?: string;
  message: string;
  createdAt: string;
};

export function AdminDashboard({ copy }: { copy: AdminCopy }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [error, setError] = useState("");

  async function loadEnquiries() {
    let response = await fetch("/api/admin/enquiries", { cache: "no-store" });
    if (response.status === 401) {
      const refreshResponse = await fetch("/api/admin/refresh", { method: "POST" });
      if (!refreshResponse.ok) throw new Error("unauthorized");
      response = await fetch("/api/admin/enquiries", { cache: "no-store" });
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({})) as { errorCode?: string };
      throw new Error(error.errorCode ?? "load_error");
    }
    const data = await response.json() as { enquiries: Enquiry[] };
    setEnquiries(data.enquiries);
    setAuthenticated(true);
  }

  useEffect(() => {
    loadEnquiries()
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.message === "storage_unavailable") {
          setError(copy.databaseErrorMessage);
        }
      })
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    const refreshTimer = window.setInterval(async () => {
      try {
        const response = await fetch("/api/admin/refresh", { method: "POST" });
        if (response.ok) return;
      } catch {
        // Clear the displayed enquiries if the session cannot be checked.
      }
      setAuthenticated(false);
      setEnquiries([]);
      setError(copy.loadErrorMessage);
    }, 10 * 60 * 1000);
    return () => window.clearInterval(refreshTimer);
  }, [authenticated, copy.loadErrorMessage]);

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

  async function handleLogout() {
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
        <button className="admin-logout" type="button" onClick={handleLogout}>{copy.logoutButton}</button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {enquiries.length === 0 ? (
        <p className="admin-empty">{copy.emptyMessage}</p>
      ) : (
        <div className="admin-enquiries">
          {enquiries.map((enquiry) => (
            <article className="admin-enquiry" key={enquiry.id}>
              <div className="admin-enquiry-head">
                <h2>{enquiry.name}</h2>
                <time dateTime={enquiry.createdAt}>{new Date(enquiry.createdAt).toLocaleString()}</time>
              </div>
              <dl className="admin-enquiry-contact">
                <div><dt>{copy.emailLabel}</dt><dd><a href={`mailto:${enquiry.email}`}>{enquiry.email}</a></dd></div>
                {enquiry.phone && <div><dt>{copy.phoneLabel}</dt><dd><a href={`tel:${enquiry.phone}`}>{enquiry.phone}</a></dd></div>}
                <div><dt>{copy.interestLabel}</dt><dd>{enquiry.interest}</dd></div>
                {enquiry.productId && (
                  <div>
                    <dt>Product</dt>
                    <dd>
                      {enquiry.productSlug
                        ? <a href={`/products/${encodeURIComponent(enquiry.productSlug)}`}>{enquiry.productName || enquiry.productId}</a>
                        : enquiry.productName || enquiry.productId}
                    </dd>
                  </div>
                )}
                {enquiry.productId && <div><dt>Product ID</dt><dd>{enquiry.productId}</dd></div>}
              </dl>
              <h3>{copy.messageLabel}</h3>
              <p className="admin-enquiry-message">{enquiry.message}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
