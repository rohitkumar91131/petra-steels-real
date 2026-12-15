import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatLocationName, getShowroom, getShowrooms } from "../../../lib/locations";

export function generateStaticParams() {
  return getShowrooms().map((showroom) => ({ slug: showroom.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const showroom = getShowroom(slug);
  return showroom
    ? { title: `${formatLocationName(showroom.name)} Showroom | Petra Steel Door`, description: `Visit the Petra Steel Door showroom in ${formatLocationName(showroom.name)}, ${formatLocationName(showroom.state)}.` }
    : { title: "Showroom not found | Petra Steel Door" };
}

export default async function ShowroomDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const showroom = getShowroom(slug);
  if (!showroom) notFound();
  const mapQuery = new URL(showroom.google_maps_url).searchParams.get("q") || showroom.address;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;

  return (
    <main className="location-detail-page">
      <div className="location-detail-page__inner">
        <nav className="locations-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/dealers">Showrooms</Link><span aria-hidden="true">/</span><Link href={`/dealers#showroom-${showroom.state.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{formatLocationName(showroom.state)}</Link><span aria-hidden="true">/</span><span aria-current="page">{formatLocationName(showroom.name)}</span>
        </nav>

        <section className="showroom-detail" aria-labelledby="showroom-title">
          <div className="showroom-detail__copy">
            <span className="locations-page__eyebrow">{formatLocationName(showroom.state)} · INDIA</span>
            <h1 id="showroom-title">{formatLocationName(showroom.name)} Showroom</h1>
            <p className="showroom-detail__address">{showroom.address}</p>
            <dl className="showroom-detail__facts">
              <div><dt>Phone</dt><dd>{showroom.phone_numbers.map((phone) => <a key={phone} href={`tel:${phone.replace(/\D/g, "")}`}>{phone}</a>)}</dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${showroom.email}`}>{showroom.email}</a></dd></div>
              <div><dt>Working hours</dt><dd>{showroom.working_hours}</dd></div>
            </dl>
            <a className="showroom-detail__map" href={showroom.google_maps_url} target="_blank" rel="noreferrer">
              Get directions <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </a>
          </div>
          <div className="showroom-detail__map-panel" aria-label={`Map showing ${formatLocationName(showroom.name)} showroom`}>
            <iframe
              src={mapEmbedUrl}
              title={`${formatLocationName(showroom.name)} showroom map`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>

        <p className="location-detail-page__return"><Link href="/dealers">All showrooms and dealers</Link></p>
      </div>
    </main>
  );
}
