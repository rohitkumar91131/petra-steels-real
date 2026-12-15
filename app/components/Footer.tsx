import Image from "next/image";
import Link from "next/link";
import content from "../../data/footer.json";
import collectionData from "../../data/collection.json";
import ContactDetails from "./ContactDetails";

function SocialIcon({ id }: { id: string }) {
  if (id === "facebook") return <svg className="site-footer__social-icon--facebook" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.2H7.6V13h2.7v8h3.1Z" /></svg>;
  if (id === "instagram") return <svg className="site-footer__social-icon--instagram" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="site-footer__social-dot" cx="17.6" cy="6.7" r=".9" /></svg>;
  if (id === "youtube") return <svg className="site-footer__social-icon--youtube" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8.2a2.8 2.8 0 0 0-2-2c-1.7-.4-7-.4-7-.4s-5.3 0-7 .4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2.5 12a29 29 0 0 0 .5 3.8 2.8 2.8 0 0 0 2 2c1.7.4 7 .4 7 .4s5.3 0 7-.4a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-3.8 29 29 0 0 0-.5-3.8Z" /><path className="site-footer__social-play" d="m10 15.2 5.2-3.2L10 8.8v6.4Z" /></svg>;
  return <svg className="site-footer__social-icon--pinterest" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.2 2.5C6.3 2.5 3.2 6.7 3.2 10.3c0 2.2.8 4.1 2.6 4.8.3.1.6 0 .7-.3l.3-1.1c.1-.3.1-.5-.2-.8-.5-.6-.8-1.3-.8-2.4 0-3.1 2.3-5.9 6.1-5.9 3.4 0 5.3 2.1 5.3 4.9 0 3.7-1.6 6.8-4 6.8-1.3 0-2.3-1.1-2-2.5.4-1.7 1.2-3.6 1.2-4.9 0-1.1-.6-2-1.8-2-1.4 0-2.5 1.5-2.5 3.4 0 1.2.4 2 .4 2s-1.4 5.8-1.7 6.8c-.5 2-.1 4.5 0 4.8.1.2.3.2.4.1.2-.2 1.9-2.3 2.5-4.2l1-3.9c.5 1 1.9 1.8 3.4 1.8 4.4 0 7.4-4 7.4-9.3.1-4-3.3-7.9-8.9-7.9Z" transform="translate(0 -1) scale(.95)" /></svg>;
}

export default function Footer() {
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

        <section className="site-footer__contact" aria-labelledby="footer-contact-title">
          <h2 id="footer-contact-title">Contact details</h2>
          <ContactDetails variant="footer" />
        </section>

        <nav className="site-footer__collections" aria-labelledby="footer-collections-title">
          <h2 id="footer-collections-title">Our Collections</h2>
          <ul>
            {collectionData.collections.map((collection) => (
              <li key={collection.id}><Link href={`/collections/${collection.id}`}>{collection.name}</Link></li>
            ))}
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
