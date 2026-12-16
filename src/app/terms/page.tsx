import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="Draft — not yet in force"
      sections={[
        { heading: "Use of this website", body: ["By using this website you agree to these terms. If you do not agree, please do not use the site."] },
        { heading: "Information only", body: ["Content on this website is for general information. It is not a quotation, offer or professional advice for any specific project. Project terms are agreed separately in writing."] },
        { heading: "Imagery", body: ["Some images on this website are visualisations and sample content prepared during development. They are illustrative and do not represent completed projects unless stated."] },
        { heading: "Intellectual property", body: ["Text, drawings, visualisations and design on this website belong to Studio R or its licensors and may not be reused without permission."] },
        { heading: "Enquiries", body: ["Submitting an enquiry does not create a contract or obligation for either party."] },
        { heading: "Liability", body: ["To the extent permitted by law, we are not liable for loss arising from use of this website or reliance on its content."] },
        { heading: "Governing law", body: ["These terms are governed by the laws of India. Jurisdiction details will be confirmed by legal counsel."] },
      ]}
    />
  );
}
