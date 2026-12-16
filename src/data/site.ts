import type { NavItem } from "@/types";

/**
 * Company-level content. Everything marked TODO is a placeholder that must be
 * replaced with real Studio R details before launch.
 */
export const site = {
  name: "The Studio R",
  subtitle: "Home Interiors",
  tagline: "Thoughtful Home Interiors, Crafted Around How You Live.",
  promise: "One Vision. Refined Craft. Enduring Execution.",
  description:
    "The Studio R — Home Interiors designs and delivers tailored residential interiors across India — uniting spatial planning, bespoke joinery, modular kitchens, lighting, and material craftsmanship under one accountable practice.",
  // TODO: replace with real contact details
  email: "hello@studio-r.example",
  phone: "+91 9553344833",
  whatsapp: "+91 95533 44833",
  address: ["The Studio R — Home Interiors", "Address to be confirmed", "India"],
  hours: "Mon – Sat, 10:00 – 19:00 IST",
  social: [
    { label: "Instagram", href: "#" }, // TODO
    { label: "LinkedIn", href: "#" }, // TODO
    { label: "Behance", href: "#" }, // TODO
  ],
};

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Sectors", href: "/sectors" },
  { label: "Projects", href: "/projects" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

export const secondaryNav: NavItem[] = [
  { label: "Process", href: "/process" },
  { label: "Careers", href: "/careers" },
  { label: "Start Your Project", href: "/start-your-project" },
];

export const legalNav: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
];

export const whyStudioR = [
  {
    title: "Bespoke spatial planning",
    text: "Every room is planned around natural daylight, circulation, and daily routines before finishes or furniture are chosen.",
  },
  {
    title: "Material honesty",
    text: "Natural stone, timber veneers, architectural metals, and performance textiles are sampled together on site under real lighting.",
  },
  {
    title: "Single-point accountability",
    text: "One lead interior studio coordinates drawings, services, custom joinery, and site installation so nothing is lost in translation.",
  },
  {
    title: "Millimetre joinery detail",
    text: "Modular kitchens, wardrobes, and wall panelling are detailed with hidden hardware, clean shadow gaps, and durable substrates.",
  },
  {
    title: "Transparent cost planning",
    text: "Clear specification schedules and staged approvals ensure finish quality and budgets stay aligned throughout execution.",
  },
  {
    title: "Flexible engagement",
    text: "Commission complete turnkey home interiors or engage us for focused rooms — living spaces, kitchens, bedrooms, or wardrobes.",
  },
];
