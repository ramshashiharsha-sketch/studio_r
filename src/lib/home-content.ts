import { COMMITMENT_PILLARS, PHILOSOPHY_CONVICTIONS } from "@/data/about";
import { insights } from "@/data/content";
import { projects } from "@/data/projects";
import { sectors } from "@/data/sectors";
import { services } from "@/data/services";

export type HomeSectionKey =
  | "hero"
  | "about"
  | "sectors"
  | "services"
  | "projects"
  | "craft"
  | "insights"
  | "contact";

export interface HeroContent {
  heading: string;
  description: string;
  photo: string;
  video: string;
  finalHeading: string;
  finalDescription: string;
}

export interface AboutConvictionItem {
  number: string;
  title: string;
  statement: string;
}

export interface AboutContent {
  heading: string;
  description: string;
  secondaryDescription: string;
  primaryPhoto: string;
  secondaryPhoto: string;
  floatingCaption: string;
  philosophyHeading: string;
  convictions: AboutConvictionItem[];
}

export interface SectorItemContent {
  slug: string;
  title: string;
  tagline: string;
  image: string;
}

export interface SectorsContent {
  heading: string;
  items: SectorItemContent[];
}

export interface ServiceItemContent {
  slug: string;
  number: string;
  title: string;
  short: string;
  image: string;
}

export interface ServicesContent {
  heading: string;
  items: ServiceItemContent[];
}

export interface ProjectItemContent {
  slug: string;
  title: string;
  summary: string;
  cover: string;
}

export interface ProjectsContent {
  heading: string;
  endCardHeading: string;
  endCardDescription: string;
  items: ProjectItemContent[];
}

export interface CraftItemContent {
  id: string;
  number: string;
  title: string;
  description: string;
  image: string;
}

export interface CraftContent {
  heading: string;
  description: string;
  items: CraftItemContent[];
}

export interface InsightItemContent {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
}

export interface InsightsContent {
  heading: string;
  journalDescription: string;
  items: InsightItemContent[];
}

export interface ContactContent {
  heading: string;
  description: string;
  photo: string;
}

export interface HomePageContent {
  hero: HeroContent;
  about: AboutContent;
  sectors: SectorsContent;
  services: ServicesContent;
  projects: ProjectsContent;
  craft: CraftContent;
  insights: InsightsContent;
  contact: ContactContent;
}

export interface HomeSectionRow {
  section_key: string;
  heading: string | null;
  description: string | null;
  content: Record<string, unknown> | null;
  updated_at?: string | null;
}

export const HOME_MEDIA_BUCKET = "home-media";

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  hero: {
    heading: "From ground\nto grandeur.",
    description:
      "Architecture, engineering, construction and interiors — brought together under one vision.",
    photo: "/images/hero-villa-dusk.png",
    video: "/videos/hero-from-ground-to-grandeur.mp4",
    finalHeading: "Assembled as one build.",
    finalDescription:
      "One programme and one point of accountability, from foundation to finish.",
  },
  about: {
    heading: "More Than Decoration.\nArchitectural Calm Inside Every Room.",
    description:
      "The Studio R — Home Interiors creates thoughtful, enduring residential spaces across India. From spatial planning and architectural lighting to bespoke joinery and final styling, one studio guides the entire home.",
    secondaryDescription:
      "We begin with light, circulation, and honest materials — pairing crisp architectural white, deep navy millwork, veined stone, and warm oak so every room feels composed and deeply personal.",
    primaryPhoto: "/images/interior-warm.png",
    secondaryPhoto: "/images/stone-detail.png",
    floatingCaption: "Composed around daylight and ritual.",
    philosophyHeading: "Four convictions behind every residence.",
    convictions: PHILOSOPHY_CONVICTIONS.map((item) => ({ ...item })),
  },
  sectors: {
    heading: "Featured Interior Typologies.",
    items: sectors.map((sector) => ({
      slug: sector.slug,
      title: sector.title,
      tagline: sector.tagline,
      image: sector.image,
    })),
  },
  services: {
    heading: "Six Disciplines. One Cohesive Home.",
    items: services.map((service) => ({
      slug: service.slug,
      number: service.number,
      title: service.title,
      short: service.short,
      image: service.image,
    })),
  },
  projects: {
    heading: "Interior Portfolio.",
    endCardHeading: "Explore the complete project gallery.",
    endCardDescription:
      "Filter by residential or commercial space and inspect materials, joinery and detailing.",
    items: projects.map((project) => ({
      slug: project.slug,
      title: project.title,
      summary: project.summary,
      cover: project.cover,
    })),
  },
  craft: {
    heading: "Crafted in Physical Detail.",
    description:
      "True warmth comes from materials that age well and junctions built to last. We test stone, timber, lacquer, and lighting side by side before a single cabinet enters fabrication.",
    items: COMMITMENT_PILLARS.map((pillar) => ({
      id: pillar.id,
      number: pillar.number,
      title: pillar.title,
      description: pillar.description,
      image: pillar.image,
    })),
  },
  insights: {
    heading: "Perspective from the Studio.",
    journalDescription:
      "Essays on spatial proportion, material honesty, and practical joinery for Indian residences.",
    items: insights.map((post) => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      image: post.image,
    })),
  },
  contact: {
    heading: "Let's Shape a Home Worth Living In.",
    description:
      "Share your floor plan, home location, and timeline. Our interior design team responds with clear next steps — whether for a complete residence or a focused kitchen, wardrobe, or living room transformation.",
    photo: "/images/tower-dusk.png",
  },
};

function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function mergeListByKey<T extends Record<string, unknown>>(
  defaults: T[],
  incoming: unknown,
  keyField: keyof T,
  fields: (keyof T)[],
): T[] {
  if (!Array.isArray(incoming)) {
    return defaults;
  }

  const byKey = new Map<string, Record<string, unknown>>();
  for (const item of incoming) {
    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      const key = record[String(keyField)];
      if (typeof key === "string" && key.length > 0) {
        byKey.set(key, record);
      }
    }
  }

  return defaults.map((def) => {
    const match = byKey.get(String(def[keyField]));
    if (!match) return def;
    const next = { ...def };
    for (const field of fields) {
      const val = match[String(field)];
      if (typeof val === "string") {
        (next as Record<string, unknown>)[String(field)] = val;
      }
    }
    return next;
  });
}

export function mergeHomeSections(rows: HomeSectionRow[] | null | undefined): HomePageContent {
  const result: HomePageContent = {
    hero: { ...DEFAULT_HOME_CONTENT.hero },
    about: {
      ...DEFAULT_HOME_CONTENT.about,
      convictions: DEFAULT_HOME_CONTENT.about.convictions.map((c) => ({ ...c })),
    },
    sectors: {
      ...DEFAULT_HOME_CONTENT.sectors,
      items: DEFAULT_HOME_CONTENT.sectors.items.map((i) => ({ ...i })),
    },
    services: {
      ...DEFAULT_HOME_CONTENT.services,
      items: DEFAULT_HOME_CONTENT.services.items.map((i) => ({ ...i })),
    },
    projects: {
      ...DEFAULT_HOME_CONTENT.projects,
      items: DEFAULT_HOME_CONTENT.projects.items.map((i) => ({ ...i })),
    },
    craft: {
      ...DEFAULT_HOME_CONTENT.craft,
      items: DEFAULT_HOME_CONTENT.craft.items.map((i) => ({ ...i })),
    },
    insights: {
      ...DEFAULT_HOME_CONTENT.insights,
      items: DEFAULT_HOME_CONTENT.insights.items.map((i) => ({ ...i })),
    },
    contact: { ...DEFAULT_HOME_CONTENT.contact },
  };

  if (!rows || rows.length === 0) {
    return result;
  }

  for (const row of rows) {
    const c = (row.content ?? {}) as Record<string, unknown>;
    switch (row.section_key as HomeSectionKey) {
      case "hero":
        result.hero = {
          heading: pickString(row.heading, result.hero.heading),
          description: pickString(row.description, result.hero.description),
          photo: pickString(c.photo, result.hero.photo),
          video: pickString(c.video, result.hero.video),
          finalHeading: pickString(c.finalHeading, result.hero.finalHeading),
          finalDescription: pickString(c.finalDescription, result.hero.finalDescription),
        };
        break;

      case "about":
        result.about = {
          heading: pickString(row.heading, result.about.heading),
          description: pickString(row.description, result.about.description),
          secondaryDescription: pickString(
            c.secondaryDescription,
            result.about.secondaryDescription,
          ),
          primaryPhoto: pickString(c.primaryPhoto, result.about.primaryPhoto),
          secondaryPhoto: pickString(c.secondaryPhoto, result.about.secondaryPhoto),
          floatingCaption: pickString(c.floatingCaption, result.about.floatingCaption),
          philosophyHeading: pickString(c.philosophyHeading, result.about.philosophyHeading),
          convictions: mergeListByKey(
            result.about.convictions as unknown as Record<string, unknown>[],
            c.convictions,
            "number",
            ["title", "statement"],
          ) as unknown as AboutConvictionItem[],
        };
        break;

      case "sectors":
        result.sectors = {
          heading: pickString(row.heading, result.sectors.heading),
          items: mergeListByKey(
            result.sectors.items as unknown as Record<string, unknown>[],
            c.items,
            "slug",
            ["title", "tagline", "image"],
          ) as unknown as SectorItemContent[],
        };
        break;

      case "services":
        result.services = {
          heading: pickString(row.heading, result.services.heading),
          items: mergeListByKey(
            result.services.items as unknown as Record<string, unknown>[],
            c.items,
            "slug",
            ["title", "short", "image"],
          ) as unknown as ServiceItemContent[],
        };
        break;

      case "projects":
        result.projects = {
          heading: pickString(row.heading, result.projects.heading),
          endCardHeading: pickString(c.endCardHeading, result.projects.endCardHeading),
          endCardDescription: pickString(c.endCardDescription, result.projects.endCardDescription),
          items: mergeListByKey(
            result.projects.items as unknown as Record<string, unknown>[],
            c.items,
            "slug",
            ["title", "summary", "cover"],
          ) as unknown as ProjectItemContent[],
        };
        break;

      case "craft":
        result.craft = {
          heading: pickString(row.heading, result.craft.heading),
          description: pickString(row.description, result.craft.description),
          items: mergeListByKey(
            result.craft.items as unknown as Record<string, unknown>[],
            c.items,
            "id",
            ["title", "description", "image"],
          ) as unknown as CraftItemContent[],
        };
        break;

      case "insights":
        result.insights = {
          heading: pickString(row.heading, result.insights.heading),
          journalDescription: pickString(
            c.journalDescription,
            result.insights.journalDescription,
          ),
          items: mergeListByKey(
            result.insights.items as unknown as Record<string, unknown>[],
            c.items,
            "slug",
            ["title", "excerpt", "image"],
          ) as unknown as InsightItemContent[],
        };
        break;

      case "contact":
        result.contact = {
          heading: pickString(row.heading, result.contact.heading),
          description: pickString(row.description, result.contact.description),
          photo: pickString(c.photo, result.contact.photo),
        };
        break;
    }
  }

  return result;
}
