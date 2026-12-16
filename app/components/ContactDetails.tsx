import content from "../../data/footer.json";

export default function ContactDetails({ variant }: { variant: "footer" | "page" }) {
  const { email, emailLabel, website, websiteLabel, address, addressLabel, departmentPhones } = content.directContact;

  return (
    <div className={`contact-details contact-details--${variant}`}>
      {departmentPhones.map(({ department, phone }) => <div className="contact-details__item" key={department}><span className="contact-details__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.7a15 15 0 0 0 4.8 4.8L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></svg></span><span>{department}</span><a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></div>)}
      <div className="contact-details__item"><span className="contact-details__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg></span><span>{emailLabel}</span><a href={`mailto:${email}`}>{email}</a></div>
      <div className="contact-details__item"><span className="contact-details__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg></span><span>{websiteLabel}</span><a href={website} target="_blank" rel="noreferrer">{website}</a></div>
      <div className="contact-details__item"><span className="contact-details__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span><span>{addressLabel}</span><address>{address.map((line) => <span key={line}>{line}</span>)}</address></div>
    </div>
  );
}
