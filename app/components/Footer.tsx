import Link from "next/link";
import Image from "../../components/loading-image";
import content from "../../data/footer.json";
import ContactDetails from "./ContactDetails";
import { newProductCollections } from "../../lib/new-product-collections";

function SocialIcon({ id }: { id: string }) {
  if (id === "facebook") return <svg className="site-footer__social-icon--facebook" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.2H7.6V13h2.7v8h3.1Z" /></svg>;
  if (id === "instagram") return <svg className="site-footer__social-icon--instagram" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="site-footer__social-dot" cx="17.6" cy="6.7" r=".9" /></svg>;
  return null;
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
            {newProductCollections.map((collection) => (
              <li key={collection.slug}><Link href={`/collections/${collection.slug}`}>{collection.name}</Link></li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="site-footer__bottom">
        <Link className="site-footer__brand" href="/" aria-label={`${content.brandLogoAlt} home`}>
          <Image src="/logo/bottom.png" width={2048} height={768} alt={content.brandLogoAlt} showLoader={false} />
        </Link>
        <div className="site-footer__legal">
          <nav aria-label="Policies">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/cookie-policy">Cookie Policy</Link>
          </nav>
          <p>{content.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
