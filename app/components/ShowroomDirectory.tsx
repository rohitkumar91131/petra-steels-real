"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import ShowroomCard from "./ShowroomCard";
import type { Dealer, Showroom } from "../../lib/locations";

function formatLocationName(name: string) {
  return name.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function stateId(state: string) {
  return state.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function matchesSearch(query: string, values: string[]) {
  return !query || values.join(" ").toLocaleLowerCase("en-IN").includes(query);
}

export default function ShowroomDirectory({ dealers, showrooms }: { dealers: Dealer[]; showrooms: Showroom[] }) {
  const [query, setQuery] = useState("");
  const [directory, setDirectory] = useState<"all" | "showrooms" | "dealers">("all");
  const normalizedQuery = query.trim().toLocaleLowerCase("en-IN");

  const filteredShowrooms = useMemo(
    () => showrooms.filter((item) => matchesSearch(normalizedQuery, [item.name, item.state, item.address, ...item.phone_numbers])),
    [showrooms, normalizedQuery],
  );
  const filteredDealers = useMemo(
    () => dealers.filter((item) => matchesSearch(normalizedQuery, [item.name, item.state])),
    [dealers, normalizedQuery],
  );

  const showroomRegions = Object.entries(filteredShowrooms.reduce<Record<string, Showroom[]>>((groups, showroom) => {
    (groups[showroom.state] ??= []).push(showroom);
    return groups;
  }, {}));
  const dealerRegions = Object.entries(filteredDealers.reduce<Record<string, Dealer[]>>((groups, dealer) => {
    (groups[dealer.state] ??= []).push(dealer);
    return groups;
  }, {}));
  const resultCount = directory === "all"
    ? filteredShowrooms.length + filteredDealers.length
    : directory === "showrooms" ? filteredShowrooms.length : filteredDealers.length;

  return (
    <div className="showroom-directory">
      <form className="showroom-directory__search" role="search" onSubmit={(event) => event.preventDefault()}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.2 4.2" /></svg>
        <label className="visually-hidden" htmlFor="showroom-search">Search showrooms and dealers</label>
        <input id="showroom-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by city, state, address or phone" />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search">Clear</button>}
      </form>
      <div className="showroom-directory__toggle" role="group" aria-label="Choose directory">
        <button type="button" aria-pressed={directory === "all"} onClick={() => setDirectory("all")}>
          All <span>{showrooms.length + dealers.length}</span>
        </button>
        <button type="button" aria-pressed={directory === "showrooms"} onClick={() => setDirectory("showrooms")}>
          Showrooms <span>{showrooms.length}</span>
        </button>
        <button type="button" aria-pressed={directory === "dealers"} onClick={() => setDirectory("dealers")}>
          Dealers <span>{dealers.length}</span>
        </button>
      </div>
      <p className="showroom-directory__count" aria-live="polite">
        {normalizedQuery ? `${resultCount} matching ${directory === "all" ? "locations" : directory}` : `${resultCount} ${directory === "all" ? "locations" : directory === "showrooms" ? "showroom locations" : "dealer locations"}`}
      </p>

      {resultCount === 0 ? (
        <p className="showroom-directory__empty">No {directory} match “{query}”. Try a city, state, address or phone number.</p>
      ) : (
        <>
          {(directory === "all" || directory === "showrooms") && filteredShowrooms.length > 0 && (
            <div className="showroom-directory__section">
              <h2>Showroom Locations</h2>
              {showroomRegions.map(([region, items]) => (
                <section className="showroom-list__region" id={`showroom-${stateId(region)}`} key={region}>
                  <header className="showroom-list__heading"><h3>{formatLocationName(region)}</h3><span>{items.length} showrooms</span></header>
                  <ul className="showroom-list__grid">
                    {items.map((showroom) => <li key={showroom.slug}><ShowroomCard showroom={showroom} /></li>)}
                  </ul>
                </section>
              ))}
            </div>
          )}
          {(directory === "all" || directory === "dealers") && filteredDealers.length > 0 && (
            <div className="showroom-directory__section showroom-directory__section--dealers">
              <h2>Dealer Locations</h2>
              {dealerRegions.map(([region, items]) => (
                <section className="dealer-region" id={`dealer-${stateId(region)}`} key={region}>
                  <header className="dealer-region__heading"><h3>{formatLocationName(region)}</h3><span>{items.length} dealer locations</span></header>
                  <ul className="dealer-region__grid">
                    {items.map((dealer) => (
                      <li key={dealer.slug}>
                        <Link className="dealer-city" href={`/dealers/${dealer.slug}`}>
                          <span>{formatLocationName(dealer.name)}</span>
                          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
