import type { Metadata } from "next";
import Link from "next/link";
import content from "../../data/footer.json";

export const metadata: Metadata = {
  title: "Contact Us | Petra Steel Door",
  description: "Contact the Petra Steel Door team by phone, email, or social media.",
};

export default function ContactPage() {
  return (
    <main className="contact-page">
      <div className="contact-page__inner">
        <nav className="locations-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Contact Us</span>
        </nav>
        <header className="contact-page__intro">
          <h1>{content.heading}</h1>
          <p>{content.description}</p>
        </header>

        <div className="contact-page__grid">
          <section className="contact-page__offices" aria-labelledby="contact-offices-title">
            <h2 id="contact-offices-title">Talk to our team</h2>
            {content.corporateOffice.offices.map((office) => (
              <section className="contact-page__office" key={office.name}>
                <h3>{office.name}</h3>
                <ul>
                  {office.locations.map((location) => (
                    <li key={location.city}>
                      <span>{location.city}</span>
                      <div>{location.phones.map((phone) => <a key={phone} href={`tel:${phone.replace(/\D/g, "")}`}>{phone}</a>)}</div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <div className="contact-page__direct">
              <a href={`tel:${content.directContact.phone.replace(/\D/g, "")}`}><span>{content.directContact.phoneLabel}</span><strong>{content.directContact.phone}</strong></a>
              <a href={`mailto:${content.directContact.email}`}><span>{content.directContact.emailLabel}</span><strong>{content.directContact.email}</strong></a>
            </div>
          </section>

          <aside className="contact-page__connect">
            <h2>Connect with Petra Steel Door</h2>
            <p>Our team can help with product, dealer, and service enquiries.</p>
            <nav className="contact-page__social" aria-label="Petra Steel Door social media">
              {content.socialLinks.map((social) => (
                <a href={social.href} key={social.id} target="_blank" rel="noreferrer">
                  <span>{social.label}</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                </a>
              ))}
            </nav>
            <Link className="contact-page__showrooms" href="/dealers">
              Find a showroom
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
