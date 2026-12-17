import Image from "../../components/loading-image";
import content from "../../data/lib.json";

type ClientLogo = (typeof content.ourClients.logos)[number];

function LogoGroup({ logos, duplicate = false }: { logos: ClientLogo[]; duplicate?: boolean }) {
  const filledLogos = [...logos, ...logos];

  return (
    <ul className="our-clients__group" aria-hidden={duplicate || undefined}>
      {filledLogos.map((logo, index) => (
        <li
          className="our-clients__item"
          key={`${logo.id}-${index}`}
          aria-hidden={duplicate || index >= logos.length || undefined}
        >
          <Image
            className="our-clients__logo"
            src={logo.image}
            alt={duplicate || index >= logos.length ? "" : logo.name}
            width={logo.width}
            height={logo.height}
            sizes="(max-width: 600px) 150px, 220px"
          />
        </li>
      ))}
    </ul>
  );
}

export default function OurClients() {
  const { label, heading, logos } = content.ourClients;

  return (
    <section className="our-clients" aria-label={label}>
      <div className="our-clients__inner">
        <h2 className="our-clients__heading">
          {heading.map((part, index) => (
            <span className={part.accent ? "our-clients__accent" : undefined} key={index}>
              {part.text}
            </span>
          ))}
        </h2>
        <div className="our-clients__marquee" aria-label={logos.map((logo) => logo.name).join(", ")}>
          <div className="our-clients__track">
            <LogoGroup logos={logos} />
            <LogoGroup logos={logos} duplicate />
          </div>
        </div>
      </div>
    </section>
  );
}
