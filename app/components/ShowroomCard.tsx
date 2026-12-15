import Link from "next/link";
import { formatLocationName, type Showroom } from "../../lib/locations";

export default function ShowroomCard({ showroom }: { showroom: Showroom }) {
  return (
    <Link className="location-card" href={`/showrooms/${showroom.slug}`} aria-label={`${formatLocationName(showroom.name)}, ${formatLocationName(showroom.state)} showroom details`}>
      <div className="location-card__topline">
        <span className="location-card__state">{formatLocationName(showroom.state)}</span>
        <h3>{formatLocationName(showroom.name)}</h3>
      </div>
      <p className="location-card__address">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10.2c0 5.3-8 11.2-8 11.2S4 15.5 4 10.2a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
        <span>{showroom.address}</span>
      </p>
      <div className="location-card__actions">
        <span className="location-card__phone">{showroom.phone_numbers.join(" · ")}</span>
        <svg className="location-card__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12h14M12.5 6l6 6-6 6" /></svg>
      </div>
    </Link>
  );
}
