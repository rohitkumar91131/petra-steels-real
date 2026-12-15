export type ContactDetails = {
  name: string;
  email: string;
  phone: string;
  interest: string;
  location: string;
};

const detailsKey = "petra-contact-details";
const profilesKey = "petra-contact-profiles";
export const emptyContactDetails: ContactDetails = { name: "", email: "", phone: "", interest: "", location: "" };

function parseDetails(value: unknown): ContactDetails | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const details = { ...emptyContactDetails };
  for (const key of Object.keys(details) as (keyof ContactDetails)[]) {
    const field = (value as Record<string, unknown>)[key];
    if (typeof field === "string") details[key] = field.slice(0, key === "location" ? 2048 : 254);
  }
  return details.name || details.email ? details : null;
}

export function loadContactDetails(): ContactDetails | null {
  try {
    // Keep the selected profile from older versions, or the first if none was selected.
    const profiles = localStorage.getItem(profilesKey);
    if (profiles) {
      const data = JSON.parse(profiles) as { profiles?: { id?: string; details?: unknown }[]; selectedId?: string };
      if (Array.isArray(data.profiles)) {
        const selected = data.profiles.find((profile) => profile?.id === data.selectedId);
        const details = parseDetails(selected?.details) || data.profiles.map((profile) => parseDetails(profile?.details)).find(Boolean);
        if (details) {
          saveContactDetails(details);
          return details;
        }
      }
    }
    const raw = localStorage.getItem(detailsKey);
    return raw ? parseDetails(JSON.parse(raw)) : null;
  } catch { return null; }
}

export function saveContactDetails(details: ContactDetails): boolean {
  try {
    const normalized = Object.fromEntries(
      Object.entries(details).map(([key, value]) => [key, value.trim()]),
    ) as ContactDetails;
    localStorage.setItem(detailsKey, JSON.stringify(normalized));
    try { localStorage.removeItem(profilesKey); } catch { /* The saved details remain available. */ }
    return true;
  } catch { return false; }
}

export function sameContactDetails(a: ContactDetails | null, b: ContactDetails): boolean {
  return !!a && (Object.keys(emptyContactDetails) as (keyof ContactDetails)[])
    .every((key) => a[key].trim() === b[key].trim());
}
