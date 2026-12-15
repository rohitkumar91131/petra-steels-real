export type ContactDetails = {
  name: string;
  email: string;
  phone: string;
  interest: string;
  location: string;
};

export type ContactProfile = { id: string; details: ContactDetails };
export type ContactProfiles = { profiles: ContactProfile[]; selectedId: string | null };

const legacyKey = "petra-contact-details";
const profilesKey = "petra-contact-profiles";
export const emptyContactDetails: ContactDetails = { name: "", email: "", phone: "", interest: "", location: "" };

function parseDetails(value: unknown): ContactDetails | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const details = { ...emptyContactDetails };
  for (const key of Object.keys(details) as (keyof ContactDetails)[]) {
    const field = (value as Record<string, unknown>)[key];
    if (typeof field === "string") details[key] = field.slice(0, key === "location" ? 2048 : 254);
  }
  return details;
}

export function loadContactProfiles(): ContactProfiles {
  const empty: ContactProfiles = { profiles: [], selectedId: null };
  try {
    const raw = localStorage.getItem(profilesKey);
    if (raw) {
      const data = JSON.parse(raw) as Record<string, unknown>;
      if (!Array.isArray(data.profiles)) return empty;
      const profiles: ContactProfile[] = [];
      for (const item of data.profiles) {
        if (!item || typeof item.id !== "string" || profiles.some((profile) => profile.id === item.id)) continue;
        const details = parseDetails(item.details);
        if (details) profiles.push({ id: item.id, details });
      }
      return { profiles, selectedId: profiles.some((profile) => profile.id === data.selectedId) ? data.selectedId as string : null };
    }
    const legacy = localStorage.getItem(legacyKey);
    const details = legacy ? parseDetails(JSON.parse(legacy)) : null;
    return details ? { profiles: [{ id: "legacy", details }], selectedId: "legacy" } : empty;
  } catch { return empty; }
}

export function saveContactProfiles(value: ContactProfiles): boolean {
  try {
    localStorage.setItem(profilesKey, JSON.stringify(value));
    try { localStorage.removeItem(legacyKey); } catch { /* The new record takes precedence. */ }
    window.dispatchEvent(new Event("petra-contact-profiles-changed"));
    return true;
  } catch { return false; }
}

export function createContactProfile(details: ContactDetails): ContactProfile {
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return { id, details: { ...details } };
}

export function loadContactDetails(): ContactDetails | null {
  const { profiles, selectedId } = loadContactProfiles();
  return profiles.find((profile) => profile.id === selectedId)?.details || null;
}

export function saveContactDetails(details: ContactDetails): boolean {
  const state = loadContactProfiles();
  const profile = createContactProfile(details);
  return saveContactProfiles({ profiles: [...state.profiles, profile], selectedId: profile.id });
}
