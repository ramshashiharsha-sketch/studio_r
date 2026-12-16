export type SectorSlug =
  | "apartments"
  | "independent-houses"
  | "luxury-villas"
  | "residential-spaces"
  | "commercial-interiors";

export interface NavItem {
  label: string;
  href: string;
}

export interface Service {
  slug: string;
  number: string;
  title: string;
  short: string;
  description: string;
  image: string;
  capabilities: string[];
  deliverables: string[];
  /** How the discipline is resourced — kept honest: in-house lead vs. coordinated specialists. */
  delivery: string;
}

export interface Sector {
  slug: SectorSlug;
  title: string;
  tagline: string;
  description: string;
  image: string;
  focus: string[];
}

export interface Project {
  slug: string;
  title: string;
  category: SectorSlug;
  location: string;
  year: string;
  area: string;
  /** true = illustrative sample used during development. Never present as completed Studio R work. */
  sample: boolean;
  summary: string;
  description: string;
  scope: string[];
  approach: string;
  execution: string;
  challenges: string;
  cover: string;
  gallery: string[];
}

export interface Insight {
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  image: string;
  body: { heading?: string; text: string }[];
}

export interface ProcessStep {
  number: string;
  title: string;
  text: string;
  outputs: string[];
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  /** Only verified testimonials are rendered. */
  verified: boolean;
}
