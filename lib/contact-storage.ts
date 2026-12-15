export type ContactDetails = {
  name: string;
  email: string;
  phone: string;
  interest: string;
  location: string;
};

const storageKey = "petra-contact-details";
export const emptyContactDetails: ContactDetails = { name: "", email: "", phone: "", interest: "", location: "" };

export function loadContactDetails(): ContactDetails | null {
  try {
    const value = localStorage.getItem(storageKey);
    if (!value) return null;
    const record: unknown = JSON.parse(value);
    if (!record || typeof record !== "object" || Array.isArray(record)) return null;
    const details = { ...emptyContactDetails };
    for (const key of Object.keys(details) as (keyof ContactDetails)[]) {
      const field = (record as Record<string, unknown>)[key];
      if (typeof field === "string") details[key] = field.slice(0, key === "location" ? 2048 : 254);
    }
    return details;
  } catch { return null; }
}

export function saveContactDetails(details: ContactDetails): boolean {
  try { localStorage.setItem(storageKey, JSON.stringify(details)); return true; }
  catch { return false; }
}

export function removeContactDetails(): boolean {
  try { localStorage.removeItem(storageKey); return true; }
  catch { return false; }
}
