"use client";

import { usePathname } from "next/navigation";
import footerData from "../../data/footer.json";

export default function WhatsAppFloat() {
  const phone = footerData.directContact.phone.replace(/\D/g, "");
  const pathname = usePathname();
  if (pathname === "/products") return null;
  const previewVersion = pathname.startsWith("/collections") ? "4" : pathname.startsWith("/products/") ? "3" : "2";
  const pageUrl = `https://www.petrasteeldoors.com${pathname}?wa_preview=${previewVersion}`;
  const message = `Hi, I'm interested in this page: ${pageUrl}`;

  return (
    <a
      className="whatsapp-float"
      href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Petra Steel Door on WhatsApp"
      title="Chat on WhatsApp"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 11.7a8.7 8.7 0 0 1-12.9 7.6L3 20.5l1.2-4.5a8.7 8.7 0 1 1 16.3-4.3Z" />
        <path d="M8.2 7.8c.3-.3.7-.3.9.1l1.1 2.1c.1.3.1.5-.2.8l-.7.8c.7 1.5 1.8 2.6 3.4 3.3l.8-.9c.2-.2.5-.3.8-.1l2.1 1c.4.2.5.5.3.9-.4.9-1.2 1.3-2.1 1.1-3.5-.7-6.2-3.3-7.3-6.6-.3-1 .1-1.9.9-2.5Z" />
      </svg>
    </a>
  );
}
