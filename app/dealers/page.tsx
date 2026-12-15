import type { Metadata } from "next";
import Link from "next/link";
import directoryContent from "../../data/dealers.json";
import { getDealers, getShowrooms } from "../../lib/locations";
import ShowroomDirectory from "../components/ShowroomDirectory";

export const metadata: Metadata = {
  title: "Showrooms Near You | Durgo Steel",
  description: "Search Duroguard showrooms and dealer locations by city, state, address, or phone number.",
};

export default function DealersPage() {
  const dealers = getDealers();
  const showrooms = getShowrooms();

  return (
    <main className="locations-page">
      <div className="locations-page__inner">
        <nav className="locations-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Showroom</span>
        </nav>
        <header className="locations-page__intro">
          <span className="locations-page__eyebrow">DURGO STEEL NETWORK</span>
          <h1>{directoryContent.heading}</h1>
          <p>{directoryContent.description}</p>
        </header>
        <ShowroomDirectory dealers={dealers} showrooms={showrooms} />
      </div>
    </main>
  );
}
