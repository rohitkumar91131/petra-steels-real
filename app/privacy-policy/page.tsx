import { canonicalFor } from "../../lib/site-seo";
import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage from "../components/PolicyPage";
import footer from "../../data/footer.json";

export const metadata: Metadata = {
  ...canonicalFor("/privacy-policy"),
  title: "Privacy Policy | Petra Steel Door",
  description: "How Petra Steel Door handles personal information submitted through this website.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy Policy">
      <p>This policy explains how Petra Steel Door handles information when you browse this website or send an enquiry.</p>
      <h2>Information we collect</h2>
      <p>When you submit an enquiry, we collect your name, email address, phone number if provided or required, your message and the product or collection you are interested in. You can also provide an optional location or Maps link.</p>
      <p>If you choose to save contact details for future enquiries, your browser stores them on your device. You can remove them through your browser’s site data settings.</p>
      <h2>How we use information</h2>
      <p>We use enquiry information to respond, discuss products and manage follow-ups. Our team may add internal notes and update the status of an enquiry.</p>
      <h2>Storage and sharing</h2>
      <p>Enquiries are stored in MongoDB and made available to authorized administrators. Service providers that host or operate the website and database may process information as needed to provide those services. We use access controls to protect administrative access.</p>
      <p>Embedded YouTube videos and links to Google Maps may connect you to those services when you use them. Their own privacy terms apply. See <a href="https://policies.google.com/privacy">Google’s Privacy Policy</a>.</p>
      <h2>Analytics and advertising</h2>
      <p>We plan to use Google Analytics to understand website usage and Google Ads tools to measure advertising performance. If enabled, these tools may process device, browser, usage and advertising identifiers. Advertising or remarketing features may use additional data depending on the settings and your choices. We will provide consent controls where required before using non-essential tracking.</p>
      <p>See our <Link href="/cookie-policy">Cookie Policy</Link> for details about browser storage and cookies.</p>
      <h2>Retention and your choices</h2>
      <p>We keep enquiry information for as long as needed to respond and manage the enquiry, and as required for legitimate business or legal obligations. You may request access, correction or deletion of your personal information by contacting us. We may need to verify your request and may retain information where legally required.</p>
      <h2>Contact us</h2>
      <p>For privacy questions or data requests, email <a href={`mailto:${footer.directContact.email}`}>{footer.directContact.email}</a> or visit our <Link href="/contact">Contact page</Link>.</p>
    </PolicyPage>
  );
}
