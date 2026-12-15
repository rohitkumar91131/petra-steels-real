import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatLocationName, getDealer, getDealers, getShowrooms, getShowroomsForDealer } from "../../../lib/locations";
import ShowroomCard from "../../components/ShowroomCard";
import contact from "../../../data/footer.json";

export function generateStaticParams() {
  return getDealers().map((dealer) => ({ slug: dealer.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const dealer = getDealer(slug);
  return dealer
    ? { title: `${dealer.name} Dealers | Petra Steel Door`, description: `Find Petra Steel Door dealer details in ${dealer.name}, ${dealer.state}.` }
    : { title: "Dealer not found | Petra Steel Door" };
}

export default async function DealerDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dealer = getDealer(slug);
  if (!dealer) notFound();
  const locations = getShowroomsForDealer(dealer);
  const stateShowrooms = getShowrooms()
    .filter((showroom) => showroom.state.toLowerCase() === dealer.state.toLowerCase())
    .slice(0, 3);

  return (
    <main className="location-detail-page">
      <div className="location-detail-page__inner">
        <nav className="locations-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/dealers">Showroom</Link><span aria-hidden="true">/</span><span aria-current="page">{dealer.name}</span>
        </nav>
        <header className="location-detail-page__intro">
          <span className="locations-page__eyebrow">{dealer.state}</span>
          <h1>{formatLocationName(dealer.name)} Dealer</h1>
          <p>Dealer details and nearby Petra Steel Door showroom information for {formatLocationName(dealer.name)}.</p>
        </header>

        {locations.length > 0 ? (
          <section className="location-detail-page__locations" aria-labelledby="dealer-branches-heading">
            <h2 id="dealer-branches-heading">{locations.length > 1 ? "Nearby showroom locations" : "Showroom details"}</h2>
            <ul className="showroom-list__grid">
              {locations.map((showroom) => <li key={showroom.slug}><ShowroomCard showroom={showroom} /></li>)}
            </ul>
          </section>
        ) : (
          <>
            <section className="dealer-unlisted" aria-labelledby="dealer-unlisted-heading">
              <h2 id="dealer-unlisted-heading">Contact us for dealer details</h2>
              <p>The dealer directory lists {formatLocationName(dealer.name)}, but no street-level dealer address is included for this city. These other showroom locations are listed for {dealer.state}.</p>
              <a className="dealer-unlisted__call" href={`tel:+${contact.directContact.phone.replace(/\D/g, "")}`}>Call us: {contact.directContact.phone}</a>
              <Link href="/dealers">Browse all showrooms and dealers</Link>
            </section>
            {stateShowrooms.length > 0 && (
              <section className="location-detail-page__locations dealer-unlisted__showrooms" aria-label={`Other showroom details in ${dealer.state}`}>
                <ul className="showroom-list__grid">
                  {stateShowrooms.map((showroom) => <li key={showroom.slug}><ShowroomCard showroom={showroom} /></li>)}
                </ul>
              </section>
            )}
          </>
        )}

        <p className="location-detail-page__return"><Link href="/dealers">All showrooms and dealer locations</Link></p>
      </div>
    </main>
  );
}
