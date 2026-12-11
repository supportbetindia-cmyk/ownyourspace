import type { Metadata } from "next";
import { ContentPage } from "@/components/content-page";

export const metadata: Metadata = { title: "Terms & conditions | OwnYourSpace" };
export default function TermsPage() { return <ContentPage eyebrow="LEGAL" title="Terms & conditions" intro="The terms that govern your use of OwnYourSpace. Last updated 23 September 2026.">
  <h2>1. Using this website</h2><p>You may use this website to discover commercial office properties and submit leasing enquiries. You must provide accurate information and must not misuse, disrupt or attempt to gain unauthorised access to the service.</p>
  <h2>2. Property information</h2><p>Listing details, photographs, availability and prices are provided for general information. They may change without notice and should be independently confirmed during due diligence and before signing any lease.</p>
  <h2>3. Enquiries and introductions</h2><p>Submitting an enquiry authorises us to contact you about the selected property and relevant alternatives. An enquiry does not reserve a property or create a lease, brokerage agreement or other binding transaction.</p>
  <h2>4. Intellectual property</h2><p>The OwnYourSpace brand, website design and original content belong to us or our licensors. You may not reproduce or commercially reuse them without written permission.</p>
  <h2>5. Liability</h2><p>To the extent permitted by law, we are not liable for decisions made solely from listing information, third-party conduct, or interruptions outside our reasonable control. Nothing here excludes liability that cannot legally be excluded.</p>
  <h2>6. Contact</h2><p>Questions about these terms can be sent to <a href="mailto:hello@ownyourspace.in">hello@ownyourspace.in</a>.</p>
  <p className="mt-12 border-l-2 border-primary bg-white/[0.04] py-3 pr-4 pl-5 text-sm leading-relaxed text-muted-foreground">This page is a practical website template and should be reviewed by qualified Indian counsel before launch.</p>
  </ContentPage>; }
