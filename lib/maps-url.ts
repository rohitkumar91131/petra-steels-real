export function isGoogleMapsUrl(value: string): boolean {
  if (!value || value.length > 2048) return false;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
    const host = url.hostname.toLowerCase();
    if (host === "maps.app.goo.gl") return url.pathname.length > 1;
    if (host === "goo.gl") return url.pathname.startsWith("/maps/") && url.pathname.length > 6;
    if (host === "maps.google.com" || host === "maps.google.co.in") return true;
    return ["google.com", "www.google.com", "google.co.in", "www.google.co.in"].includes(host) &&
      (url.pathname === "/maps" || url.pathname.startsWith("/maps/"));
  } catch { return false; }
}

export function mapsUrlForLocation(value: string): string {
  const location = value.trim();
  if (isGoogleMapsUrl(location)) return location;
  return location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` : "https://www.google.com/maps";
}
