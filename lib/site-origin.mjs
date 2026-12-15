/**
 * Prefer Vercel's production domain, which is available at build and runtime.
 * The known public domain is used if system variables are unavailable.
 * @param {Record<string, string | undefined>} env
 */
export function resolveSiteOrigin(env) {
  const domain = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  // Accept a hostname only. Never derive SEO URLs from an untrusted Host header.
  if (domain && /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(domain)) {
    return `https://${domain.toLowerCase()}`;
  }
  if (env.NODE_ENV !== "production") {
    const port = /^\d{1,5}$/.test(env.PORT || "") ? env.PORT : "3000";
    return `http://localhost:${port}`;
  }
  return "https://petrasteeldoors.com";
}
