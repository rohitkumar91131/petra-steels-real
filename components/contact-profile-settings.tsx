"use client";

import { useEffect, useState } from "react";
import {
  createContactProfile, emptyContactDetails, loadContactProfiles, saveContactProfiles,
  type ContactDetails, type ContactProfiles,
} from "../lib/contact-storage";

export function ContactProfileSettings({ getDetails, onApply }: {
  getDetails: () => ContactDetails | null;
  onApply: (details: ContactDetails) => void;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ContactProfiles>({ profiles: [], selectedId: null });
  const [checked, setChecked] = useState<string[]>([]);
  const [deleteIds, setDeleteIds] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!open) return;
    const sync = () => setState(loadContactProfiles());
    window.addEventListener("petra-contact-profiles-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("petra-contact-profiles-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, [open]);

  function toggle() {
    if (!open) {
      setState(loadContactProfiles());
      setChecked([]);
      setDeleteIds([]);
      setNotice("");
    }
    setOpen(!open);
  }

  function persist(next: ContactProfiles) {
    if (!saveContactProfiles(next)) {
      setNotice("Browser storage is unavailable. Changes were not saved.");
      return false;
    }
    setState(next);
    return true;
  }

  function currentDetails() {
    const details = getDetails();
    if (!details || !details.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
      setNotice("Enter a name and valid email in the form first.");
      return null;
    }
    return Object.fromEntries(Object.entries(details).map(([key, value]) => [key, value.trim()])) as ContactDetails;
  }

  function addProfile() {
    const details = currentDetails();
    if (!details) return;
    const profile = createContactProfile(details);
    if (persist({ profiles: [...state.profiles, profile], selectedId: profile.id })) {
      setNotice("New profile saved.");
      onApply(details);
    }
  }

  function useProfile(id: string) {
    const profile = state.profiles.find((item) => item.id === id);
    if (profile && persist({ ...state, selectedId: id })) {
      onApply(profile.details);
      setNotice("Profile selected for this form.");
    }
  }

  function updateProfile(id: string) {
    const details = currentDetails();
    if (!details) return;
    if (persist({ profiles: state.profiles.map((profile) => profile.id === id ? { ...profile, details } : profile), selectedId: id })) {
      onApply(details);
      setNotice("Profile updated.");
    }
  }

  function confirmDelete() {
    const selectedDeleted = !!state.selectedId && deleteIds.includes(state.selectedId);
    const next = {
      profiles: state.profiles.filter((profile) => !deleteIds.includes(profile.id)),
      selectedId: selectedDeleted ? null : state.selectedId,
    };
    if (persist(next)) {
      if (selectedDeleted) onApply({ ...emptyContactDetails });
      setChecked([]);
      setDeleteIds([]);
      setNotice("Selected profiles deleted.");
    }
  }

  return <div className="contact-profiles">
    <button type="button" className="contact-profiles__toggle" aria-label="Saved profile settings" aria-expanded={open} onClick={toggle} title="Saved profile settings">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z M10 3h4l.6 2.2 2 .9 2-1.1 2 3.5-1.6 1.6v2l1.6 1.6-2 3.5-2-1.1-2 .9L14 19h-4l-.6-2.2-2-.9-2 1.1-2-3.5L5 11.9v-2L3.4 8.3l2-3.5 2 1.1 2-.9L10 3Z" /></svg>
    </button>
    {open && <section className="contact-profiles__panel" aria-label="Saved contact profiles">
      <h3>Saved profiles</h3>
      <p>Choose one profile for this form. Profiles are saved in this browser.</p>
      {state.profiles.length === 0 && <p>No saved profiles yet.</p>}
      <ul className="contact-profiles__list">
        {state.profiles.map((profile) => <li key={profile.id}>
          <label className="contact-profiles__check">
            <input type="checkbox" checked={checked.includes(profile.id)} onChange={(event) => {
              setChecked((ids) => event.target.checked ? [...ids, profile.id] : ids.filter((id) => id !== profile.id));
            }} /> Select for deletion
          </label>
          <strong>{profile.details.name}</strong>
          <span>{profile.details.email}</span>
          {profile.details.phone && <span>{profile.details.phone}</span>}
          {profile.details.location && <span>{profile.details.location}</span>}
          {profile.details.interest && <span>{profile.details.interest}</span>}
          {state.selectedId === profile.id && <span className="contact-profiles__active">Selected</span>}
          <div className="contact-profiles__actions">
            <button type="button" onClick={() => useProfile(profile.id)}>Use profile</button>
            <button type="button" onClick={() => updateProfile(profile.id)}>Update from form</button>
            <button type="button" onClick={() => setDeleteIds([profile.id])}>Delete</button>
          </div>
        </li>)}
      </ul>
      <div className="contact-profiles__actions">
        <button type="button" onClick={addProfile}>Save form as new profile</button>
        {checked.length > 0 && <button type="button" onClick={() => setDeleteIds(checked)}>Delete selected ({checked.length})</button>}
      </div>
      {deleteIds.length > 0 && <div className="contact-profiles__confirm">
        <p>Delete {deleteIds.length} saved {deleteIds.length === 1 ? "profile" : "profiles"} from this browser?</p>
        <div className="contact-profiles__actions">
          <button type="button" onClick={confirmDelete}>Confirm delete</button>
          <button type="button" onClick={() => setDeleteIds([])}>Cancel</button>
        </div>
      </div>}
      {notice && <p role="status">{notice}</p>}
    </section>}
  </div>;
}
