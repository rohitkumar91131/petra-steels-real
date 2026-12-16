import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Link from "next/link";
import content from "../../data/footer.json";
import ContactDetails from "../components/ContactDetails";
import { ContactForm } from "../../components/contact-form";
import collectionData from "../../data/collection.json";

export const metadata: Metadata = {
  ...canonicalFor("/contact"),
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
          <a className="contact-page__form-link" href="#send-enquiry">Go to enquiry form</a>
        </header>

        <div className="contact-page__grid">
          <section className="contact-page__offices" aria-labelledby="contact-offices-title">
            <h2 id="contact-offices-title">Contact details</h2>
            <ContactDetails variant="page" />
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
          </aside>
        </div>
        <section className="contact-page__map" aria-labelledby="contact-map-title">
          <div><h2 id="contact-map-title">Corporate Office</h2><p>NH Bypass, Above VIVIVD Diagnostic Centre, Near Ceylon Bake House, Ponnurunni East, Chalikkavattom, Vyttila, Kochi, Ernakulam, Kerala – 682019, India.</p>
            <a className="contact-page__form-link" href="https://maps.google.com/?cid=14373477193445187916" target="_blank" rel="noreferrer">Get Directions</a>
          </div>
          <iframe title="Petra Steel Door corporate office on Google Maps" src="https://maps.google.com/maps?cid=14373477193445187916&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        </section>
        <section className="contact-page__enquiry" id="send-enquiry" aria-labelledby="enquiry-title">
          <h2 id="enquiry-title">Send an enquiry</h2>
          <ContactForm collections={collectionData.collections.map((collection) => collection.name)} />
        </section>
      </div>
    </main>
  );
}
