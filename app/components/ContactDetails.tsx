import content from "../../data/footer.json";

export default function ContactDetails({ variant }: { variant: "footer" | "page" }) {
  const { email, emailLabel, phone, phoneLabel, whatsappLabel, address, addressLabel } = content.directContact;
  const phoneDigits = phone.replace(/\D/g, "");

  return (
    <div className={`contact-details contact-details--${variant}`}>
      <div className="contact-details__item">
        <span>{emailLabel}</span>
        <a href={`mailto:${email}`}>{email}</a>
      </div>
      <div className="contact-details__item">
        <span>{addressLabel}</span>
        <address>{address.map((line) => <span key={line}>{line}</span>)}</address>
      </div>
      <div className="contact-details__item">
        <span>{phoneLabel}</span>
        <a href={`tel:+${phoneDigits}`}>{phone}</a>
      </div>
      <div className="contact-details__item">
        <span>{whatsappLabel}</span>
        <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer">{phone}</a>
      </div>
    </div>
  );
}
