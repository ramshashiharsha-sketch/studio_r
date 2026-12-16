import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="Draft — not yet in force"
      sections={[
        { heading: "Who we are", body: ["This policy explains how Studio R (“we”, “us”) collects and uses personal information through this website. Company registration details will be added here."] },
        { heading: "Information we collect", body: ["When you submit an enquiry we collect the details you provide, such as your name, phone or WhatsApp number, email address, project location, project details and any files you choose to attach.", "We may also collect basic technical information, such as browser type and pages visited, to keep the website secure and working well."] },
        { heading: "How we use it", body: ["We use your information to respond to your enquiry, prepare proposals and communicate with you about your project. We do not sell personal information."] },
        { heading: "Sharing", body: ["We may share project information with consultants or partners only where needed to respond to your enquiry or deliver your project, and only under appropriate confidentiality."] },
        { heading: "Retention", body: ["We keep enquiry information only as long as needed for the purposes above or as required by law."] },
        { heading: "Your choices", body: ["You may ask to access, correct or delete your personal information by contacting us. Applicable data-protection law, including India’s Digital Personal Data Protection Act, 2023, may give you further rights."] },
        { heading: "Contact", body: ["Questions about this policy can be sent to the email address listed on our Contact page."] },
      ]}
    />
  );
}
