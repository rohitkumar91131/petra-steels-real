import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage from "../components/PolicyPage";
import footer from "../../data/footer.json";

export const metadata: Metadata = {
  ...canonicalFor("/cookie-policy"),
  title: "Cookie Policy | Petra Steel Door",
  description: "Information about cookies and browser storage on the Petra Steel Door website.",
};

export default function CookiePolicyPage() {
  return (
    <PolicyPage title="Cookie Policy">
      <p>This policy explains how cookies and browser storage are used on the Petra Steel Door website. Cookies are small files stored by a browser. Local storage can also save information on your device.</p>
      <h2>Essential cookies</h2>
      <p>When an administrator signs in, the website uses secure session cookies to authenticate requests and refresh the session. Access cookies last up to 15 minutes and refresh sessions are subject to expiry, with a maximum session lifetime of 30 days.</p>
      <h2>Optional saved contact details</h2>
      <p>After sending an enquiry, you can choose to save your contact details and location in your browser for future enquiries. This uses local storage. Avoid saving details on shared devices. You can remove saved details by clearing this website’s site data in your browser.</p>
      <h2>Analytics and advertising cookies</h2>
      <p>We plan to use Google Analytics and Google Ads for traffic analysis and conversion measurement. When enabled, they may use cookies or similar identifiers. Remarketing may also use advertising cookies if configured. We will provide consent controls where required before enabling non-essential tracking.</p>
      <p>Google explains its use of data in its <a href="https://policies.google.com/privacy">Privacy Policy</a>. You can also review <a href="https://myadcenter.google.com/">Google’s ad settings</a>.</p>
      <h2>Third-party content</h2>
      <p>Playing an embedded YouTube video or opening a Google Maps link connects you to Google services, which may use their own cookies or storage under their policies.</p>
      <h2>Managing cookies and storage</h2>
      <p>You can review, block or delete cookies and site data in your browser settings. Blocking essential cookies may prevent administrators from signing in. Clearing site data also removes any contact details saved on this device.</p>
      <h2>More information</h2>
      <p>Read our <Link href="/privacy-policy">Privacy Policy</Link> for information about personal data. For questions, email <a href={`mailto:${footer.directContact.email}`}>{footer.directContact.email}</a>.</p>
    </PolicyPage>
  );
}
