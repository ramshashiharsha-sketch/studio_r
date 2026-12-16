import { site } from "@/data/site";

export const CONTACT_MEDIA_BUCKET = "contact-media";

export interface ContactPageContent {
  eyebrow: string;
  heading: string;
  intro: string;
  heroImage: string;
  studioImage: string;
  email: string;
  phone: string;
  whatsapp: string;
  hours: string;
  address: string[];
  enquiryLabel: string;
}

export interface ContactRow {
  id: string;
  eyebrow: string | null;
  heading: string | null;
  intro: string | null;
  hero_image: string | null;
  studio_image: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  hours: string | null;
  address: unknown;
  enquiry_label: string | null;
  updated_at?: string | null;
}

export const DEFAULT_CONTACT_CONTENT: ContactPageContent = {
  eyebrow: "Contact",
  heading: "Let's talk\nabout your space.",
  intro:
    "For new projects, the project enquiry gives us everything we need. For anything else, write to us here.",
  heroImage: "",
  studioImage: "",
  email: site.email,
  phone: site.phone,
  whatsapp: site.whatsapp,
  hours: site.hours,
  address: [...site.address],
  enquiryLabel: "General Enquiry",
};

function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function pickStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const filtered = value.filter((item): item is string => typeof item === "string");
  return filtered.length > 0 ? filtered : [...fallback];
}

export function mergeContactContent(row: ContactRow | null | undefined): ContactPageContent {
  if (!row) {
    return {
      ...DEFAULT_CONTACT_CONTENT,
      address: [...DEFAULT_CONTACT_CONTENT.address],
    };
  }

  return {
    eyebrow: pickString(row.eyebrow, DEFAULT_CONTACT_CONTENT.eyebrow),
    heading: pickString(row.heading, DEFAULT_CONTACT_CONTENT.heading),
    intro: pickString(row.intro, DEFAULT_CONTACT_CONTENT.intro),
    heroImage: pickString(row.hero_image, DEFAULT_CONTACT_CONTENT.heroImage),
    studioImage: pickString(row.studio_image, DEFAULT_CONTACT_CONTENT.studioImage),
    email: pickString(row.email, DEFAULT_CONTACT_CONTENT.email),
    phone: pickString(row.phone, DEFAULT_CONTACT_CONTENT.phone),
    whatsapp: pickString(row.whatsapp, DEFAULT_CONTACT_CONTENT.whatsapp),
    hours: pickString(row.hours, DEFAULT_CONTACT_CONTENT.hours),
    address: pickStringArray(row.address, DEFAULT_CONTACT_CONTENT.address),
    enquiryLabel: pickString(row.enquiry_label, DEFAULT_CONTACT_CONTENT.enquiryLabel),
  };
}
