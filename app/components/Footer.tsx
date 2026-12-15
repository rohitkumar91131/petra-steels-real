"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import content from "../../data/footer.json";
import collectionData from "../../data/collection.json";

function AccordionIcon({ expanded }: { expanded: boolean }) {
  return expanded ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
  );
}

function FooterAccordionHeading({
  title,
  id,
  expanded,
  isMobile,
  onClick,
  className,
  expandLabel,
  collapseLabel,
}: {
  title: string;
  id: string;
  expanded: boolean;
  isMobile: boolean;
  onClick: () => void;
  className?: string;
  expandLabel?: string;
  collapseLabel?: string;
}) {
  return (
    <h2 className={`site-footer__group-heading${className ? ` ${className}` : ""}`}>
      <button
        className="site-footer__group-toggle"
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        aria-label={expanded ? collapseLabel ?? `Collapse ${title}` : expandLabel ?? `Expand ${title}`}
        tabIndex={isMobile ? undefined : -1}
        onClick={onClick}
      >
        <span>{title}</span>
        <AccordionIcon expanded={expanded} />
      </button>
    </h2>
  );
}

function SocialIcon({ id }: { id: string }) {
  if (id === "facebook") return <svg className="site-footer__social-icon--facebook" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.2H7.6V13h2.7v8h3.1Z" /></svg>;
  if (id === "instagram") return <svg className="site-footer__social-icon--instagram" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="site-footer__social-dot" cx="17.6" cy="6.7" r=".9" /></svg>;
  if (id === "youtube") return <svg className="site-footer__social-icon--youtube" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8.2a2.8 2.8 0 0 0-2-2c-1.7-.4-7-.4-7-.4s-5.3 0-7 .4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2.5 12a29 29 0 0 0 .5 3.8 2.8 2.8 0 0 0 2 2c1.7.4 7 .4 7 .4s5.3 0 7-.4a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-3.8 29 29 0 0 0-.5-3.8Z" /><path className="site-footer__social-play" d="m10 15.2 5.2-3.2L10 8.8v6.4Z" /></svg>;
  return <svg className="site-footer__social-icon--pinterest" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.2 2.5C6.3 2.5 3.2 6.7 3.2 10.3c0 2.2.8 4.1 2.6 4.8.3.1.6 0 .7-.3l.3-1.1c.1-.3.1-.5-.2-.8-.5-.6-.8-1.3-.8-2.4 0-3.1 2.3-5.9 6.1-5.9 3.4 0 5.3 2.1 5.3 4.9 0 3.7-1.6 6.8-4 6.8-1.3 0-2.3-1.1-2-2.5.4-1.7 1.2-3.6 1.2-4.9 0-1.1-.6-2-1.8-2-1.4 0-2.5 1.5-2.5 3.4 0 1.2.4 2 .4 2s-1.4 5.8-1.7 6.8c-.5 2-.1 4.5 0 4.8.1.2.3.2.4.1.2-.2 1.9-2.3 2.5-4.2l1-3.9c.5 1 1.9 1.8 3.4 1.8 4.4 0 7.4-4 7.4-9.3.1-4-3.3-7.9-8.9-7.9Z" transform="translate(0 -1) scale(.95)" /></svg>;
}

export default function Footer({ showroomRegions }: { showroomRegions: string[] }) {
  const [isMobile, setIsMobile] = useState(false);
  const [openSections, setOpenSections] = useState({ corporateOffice: false, displayCentres: false, products: false });

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const isExpanded = (section: keyof typeof openSections) => !isMobile || openSections[section];
  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((sections) => ({ ...sections, [section]: !sections[section] }));
  };
  return (
    <footer className="site-footer" id="contact">
      <div className="site-footer__main">
        <section className="site-footer__intro">
          <h2>{content.heading}</h2>
          <p>{content.description}</p>
          <nav className="site-footer__social" aria-label="Follow Petra Steel Door">
            {content.socialLinks.map((social) => (
              <a href={social.href} key={social.id} target="_blank" rel="noreferrer" aria-label={`Follow us on ${social.label}`}>
                <SocialIcon id={social.id} />
              </a>
            ))}
          </nav>
        </section>

        <section className="site-footer__office">
          <FooterAccordionHeading title={content.corporateOffice.title} id="footer-office-content" expanded={isExpanded("corporateOffice")} isMobile={isMobile} onClick={() => toggleSection("corporateOffice")} expandLabel={content.corporateOffice.expandLabel} collapseLabel={content.corporateOffice.collapseLabel} />
          <div className="site-footer__office-content site-footer__group-content" id="footer-office-content" hidden={!isExpanded("corporateOffice")}>
            {content.corporateOffice.offices.map((office) => (
              <div className="site-footer__office-group" key={office.name}>
                {office.name !== content.corporateOffice.title && <h3>{office.name}</h3>}
                <ul>
                  {office.locations.map((location) => (
                    <li key={location.city}>
                      <span>{location.city} — </span>
                      {location.phones.map((phone, index) => (
                        <span key={phone}>
                          {index > 0 && " / "}
                          <a href={`tel:${phone.replaceAll(" ", "")}`}>{phone}</a>
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <nav className="site-footer__column" aria-label={content.displayCentres.title}>
          <FooterAccordionHeading title={content.displayCentres.title} id="footer-centres-content" expanded={isExpanded("displayCentres")} isMobile={isMobile} onClick={() => toggleSection("displayCentres")} className="site-footer__group-heading--uppercase" />
          <ul className="site-footer__group-content" id="footer-centres-content" hidden={!isExpanded("displayCentres")}>
            {showroomRegions.map((region) => {
              const slug = region.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              return <li key={region}><a href={`/dealers#showroom-${slug}`}>{region}</a></li>;
            })}
          </ul>
        </nav>

        <nav className="site-footer__column" aria-label={content.products.title}>
          <FooterAccordionHeading title={content.products.title} id="footer-products-content" expanded={isExpanded("products")} isMobile={isMobile} onClick={() => toggleSection("products")} className="site-footer__group-heading--uppercase" />
          <ul className="site-footer__group-content" id="footer-products-content" hidden={!isExpanded("products")}>
            {collectionData.collections.map((collection) => <li key={collection.id}><a href={`/collections/${collection.id}`}>{collection.name}</a></li>)}
          </ul>
        </nav>
      </div>

      <div className="site-footer__bottom">
        <a className="site-footer__brand" href="/" aria-label={`${content.brandLogoAlt} home`}>
          <Image src="/logo/PETRA%20Steel%20top%20Logo.png" width={2172} height={724} alt={content.brandLogoAlt} />
        </a>
        <p>{content.copyright}</p>
      </div>
    </footer>
  );
}
