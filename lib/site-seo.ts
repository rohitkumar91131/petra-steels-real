import type { Metadata } from "next";

/** Only a configured, trusted origin is used for public SEO URLs. */
export function getSiteOrigin(): string | undefined {
  const configured = process.env.SITE_URL;
  if (!configured) return undefined;
  try {
    const url = new URL(configured);
    if (
      (url.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && url.protocol === "http:" && url.hostname === "localhost")) ||
      url.username || url.password || url.pathname !== "/" || url.search || url.hash
    ) return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

export function canonicalFor(path: string): Pick<Metadata, "alternates"> {
  const origin = getSiteOrigin();
  return origin ? { alternates: { canonical: new URL(path, origin).href } } : {};
}
