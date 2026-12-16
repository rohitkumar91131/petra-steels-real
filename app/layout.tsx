import type { Metadata } from "next";
import Script from "next/script";
import Header from "./components/Header";
import Footer from "./components/Footer";
import PublicOnly from "./components/PublicOnly";
import WhatsAppFloat from "./components/WhatsAppFloat";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Petra Steel Door",
  description: "Petra Steel Door — steel doors and more.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <Script id="google-tag-manager" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
            (function(){
              var script = document.createElement('script');
              script.async = true;
              script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WSZ57PGJ';
              document.head.appendChild(script);
            })();
          `}
        </Script>
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WSZ57PGJ"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <PublicOnly><Header /></PublicOnly>
        {children}
        <PublicOnly><WhatsAppFloat /></PublicOnly>
        <PublicOnly><Footer /></PublicOnly>
      </body>
    </html>
  );
}
