import {
  ABOUT_MANIFESTO_LINES,
  APPROACH_STAGES,
  COMMITMENT_PILLARS,
  PHILOSOPHY_CONVICTIONS,
  type ApproachStage,
  type CommitmentPillar,
  type PhilosophyConviction,
} from "@/data/about";

export type AboutSectionKey =
  | "hero"
  | "philosophy"
  | "approach"
  | "commitment"
  | "closing";

export interface AboutHeroContent {
  eyebrow: string;
  heading: string;
  description: string;
  backdropPhoto: string;
  insetPhoto: string;
  insetKicker: string;
  insetCaption: string;
}

export interface AboutPhilosophyContent {
  heading: string;
  manifestoLines: string[];
  description: string;
  primaryPhoto: string;
  secondaryPhoto: string;
  secondaryLabel: string;
  secondaryCaption: string;
  convictions: PhilosophyConviction[];
}

export interface AboutApproachContent {
  heading: string;
  stages: ApproachStage[];
}

export interface AboutCommitmentContent {
  heading: string;
  description: string;
  pillars: CommitmentPillar[];
  specialistKicker: string;
  specialistHeading: string;
  specialistDescription: string;
}

export interface AboutClosingContent {
  heading: string;
  description: string;
  photo: string;
  footerBrand: string;
  footerServices: string;
}

export interface AboutPageContent {
  hero: AboutHeroContent;
  philosophy: AboutPhilosophyContent;
  approach: AboutApproachContent;
  commitment: AboutCommitmentContent;
  closing: AboutClosingContent;
}

export interface AboutSectionRow {
  section_key: string;
  heading: string | null;
  description: string | null;
  content: Record<string, unknown> | null;
  updated_at?: string | null;
}

export const ABOUT_MEDIA_BUCKET = "about-media";

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  hero: {
    eyebrow: "The Studio R — Home Interiors",
    heading: "Quiet Luxury.\nCrafted Around\nHow You Live.",
    description:
      "The Studio R brings spatial planning, interior architecture, modular kitchens, bespoke wardrobes, and site execution together inside one practice — shaping serene homes across India.",
    backdropPhoto: "/images/hero-villa-dusk.png",
    insetPhoto: "/images/stair-light.png",
    insetKicker: "One Vision · Refined Craft",
    insetCaption: "Concept to handover, unified.",
  },
  philosophy: {
    heading: "Built to Keep Design Intent Intact Until Handover.",
    manifestoLines: [...ABOUT_MANIFESTO_LINES],
    description:
      "We design apartments, independent houses, luxury villas, and selective commercial interiors across India. Whether commissioned for complete home interiors or a bespoke kitchen, wardrobe, or living space, clients partner with one studio that stands behind every detail.",
    primaryPhoto: "/images/interior-warm.png",
    secondaryPhoto: "/images/facade-fins.png",
    secondaryLabel: "Material Honesty",
    secondaryCaption: "Curated in daylight",
    convictions: PHILOSOPHY_CONVICTIONS.map((item) => ({ ...item })),
  },
  approach: {
    heading: "One Studio. Five Interlocking Stages.",
    stages: APPROACH_STAGES.map((stage) => ({ ...stage })),
  },
  commitment: {
    heading: "Quality Is Decided Long Before Handover.",
    description:
      "A great interior design concept only succeeds when joinery, lighting, stone, and upholstery are executed faithfully. We sample materials on site and inspect tolerances throughout fabrication.",
    pillars: COMMITMENT_PILLARS.map((pillar) => ({ ...pillar })),
    specialistKicker: "How We Work With Craftsmen",
    specialistHeading: "Our designers lead. Specialists deliver to spec.",
    specialistDescription:
      "The Studio R leads interior architecture, spatial layouts, material specification, and site supervision. For specialist execution — modular kitchens, wardrobes, natural stonework, lighting, and upholstery — we coordinate vetted artisans under our quality standards.",
  },
  closing: {
    heading: "Meaningful Homes\nBegin With\nThoughtful Proportion.",
    description:
      "From your first floor-plan review to the final joinery check, The Studio R — Home Interiors transforms rooms into calm, enduring living spaces.",
    photo: "/images/resort-dusk.png",
    footerBrand: "The Studio R — Home Interiors",
    footerServices:
      "Complete Homes · Living Rooms · Bedrooms · Modular Kitchens · Wardrobes",
  },
};

function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function pickStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const filtered = value.filter((item): item is string => typeof item === "string");
  return filtered.length > 0 ? filtered : [...fallback];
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

export function mergeAboutSections(
  rows: AboutSectionRow[] | null | undefined,
): AboutPageContent {
  const result: AboutPageContent = {
    hero: { ...DEFAULT_ABOUT_CONTENT.hero },
    philosophy: {
      ...DEFAULT_ABOUT_CONTENT.philosophy,
      manifestoLines: [...DEFAULT_ABOUT_CONTENT.philosophy.manifestoLines],
      convictions: DEFAULT_ABOUT_CONTENT.philosophy.convictions.map((c) => ({ ...c })),
    },
    approach: {
      ...DEFAULT_ABOUT_CONTENT.approach,
      stages: DEFAULT_ABOUT_CONTENT.approach.stages.map((s) => ({ ...s })),
    },
    commitment: {
      ...DEFAULT_ABOUT_CONTENT.commitment,
      pillars: DEFAULT_ABOUT_CONTENT.commitment.pillars.map((p) => ({ ...p })),
    },
    closing: { ...DEFAULT_ABOUT_CONTENT.closing },
  };

  if (!rows || rows.length === 0) {
    return result;
  }

  for (const row of rows) {
    const c = (row.content ?? {}) as Record<string, unknown>;
    switch (row.section_key as AboutSectionKey) {
      case "hero":
        result.hero = {
          eyebrow: pickString(c.eyebrow, result.hero.eyebrow),
          heading: pickString(row.heading, result.hero.heading),
          description: pickString(row.description, result.hero.description),
          backdropPhoto: pickString(c.backdropPhoto, result.hero.backdropPhoto),
          insetPhoto: pickString(c.insetPhoto, result.hero.insetPhoto),
          insetKicker: pickString(c.insetKicker, result.hero.insetKicker),
          insetCaption: pickString(c.insetCaption, result.hero.insetCaption),
        };
        break;

      case "philosophy":
        result.philosophy = {
          heading: pickString(row.heading, result.philosophy.heading),
          manifestoLines: pickStringArray(
            c.manifestoLines,
            result.philosophy.manifestoLines,
          ),
          description: pickString(row.description, result.philosophy.description),
          primaryPhoto: pickString(c.primaryPhoto, result.philosophy.primaryPhoto),
          secondaryPhoto: pickString(c.secondaryPhoto, result.philosophy.secondaryPhoto),
          secondaryLabel: pickString(c.secondaryLabel, result.philosophy.secondaryLabel),
          secondaryCaption: pickString(
            c.secondaryCaption,
            result.philosophy.secondaryCaption,
          ),
          convictions: mergeListByKey(
            result.philosophy.convictions as unknown as Record<string, unknown>[],
            c.convictions,
            "number",
            ["title", "statement"],
          ) as unknown as PhilosophyConviction[],
        };
        break;

      case "approach":
        result.approach = {
          heading: pickString(row.heading, result.approach.heading),
          stages: mergeListByKey(
            result.approach.stages as unknown as Record<string, unknown>[],
            c.stages,
            "number",
            [
              "discipline",
              "headline",
              "summary",
              "bridge",
              "primaryImage",
              "primaryAlt",
              "secondaryImage",
              "secondaryAlt",
            ],
          ) as unknown as ApproachStage[],
        };
        break;

      case "commitment":
        result.commitment = {
          heading: pickString(row.heading, result.commitment.heading),
          description: pickString(row.description, result.commitment.description),
          pillars: mergeListByKey(
            result.commitment.pillars as unknown as Record<string, unknown>[],
            c.pillars,
            "id",
            ["title", "kicker", "description", "image", "alt", "caption"],
          ) as unknown as CommitmentPillar[],
          specialistKicker: pickString(
            c.specialistKicker,
            result.commitment.specialistKicker,
          ),
          specialistHeading: pickString(
            c.specialistHeading,
            result.commitment.specialistHeading,
          ),
          specialistDescription: pickString(
            c.specialistDescription,
            result.commitment.specialistDescription,
          ),
        };
        break;

      case "closing":
        result.closing = {
          heading: pickString(row.heading, result.closing.heading),
          description: pickString(row.description, result.closing.description),
          photo: pickString(c.photo, result.closing.photo),
          footerBrand: pickString(c.footerBrand, result.closing.footerBrand),
          footerServices: pickString(c.footerServices, result.closing.footerServices),
        };
        break;
    }
  }

  return result;
}
