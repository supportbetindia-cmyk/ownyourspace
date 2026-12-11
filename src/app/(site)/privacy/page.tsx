import type { Metadata } from "next";
import { ContentPage } from "@/components/content-page";

export const metadata: Metadata = { title: "Privacy policy | OwnYourSpace" };
export default function PrivacyPage() { return <ContentPage eyebrow="PRIVACY" title="Your information, handled carefully." intro="This policy explains what we collect and how we use it. Last updated 23 September 2026.">
  <h2>Information we collect</h2><p>We collect the contact and requirement details you provide when creating an account or submitting an enquiry, such as your name, phone number, email address and message. We may also collect basic technical and usage information needed to operate and secure the website.</p>
  <h2>How we use it</h2><p>We use your information to respond to enquiries, arrange property discussions or visits, maintain your account, improve the service, prevent abuse and meet legal obligations.</p>
  <h2>When we share it</h2><p>We may share relevant enquiry details with property representatives and service providers who help us operate the platform. We do not sell your personal information. We may disclose information where required by law.</p>
  <h2>Retention and security</h2><p>We retain information only as long as reasonably needed for the purposes above or as required by law. We use appropriate organisational and technical safeguards, but no online service can guarantee absolute security.</p>
  <h2>Your choices</h2><p>You may ask to access, correct or delete your personal information, subject to legal and operational requirements. Contact <a href="mailto:hello@ownyourspace.in">hello@ownyourspace.in</a>.</p>
  <h2>Updates</h2><p>We may update this policy when our practices or legal requirements change. The latest version will always be posted on this page.</p>
  <p className="mt-12 border-l-2 border-primary bg-white/[0.04] py-3 pr-4 pl-5 text-sm leading-relaxed text-muted-foreground">This page is a practical website template and should be reviewed by qualified Indian counsel before launch.</p>
  </ContentPage>; }
