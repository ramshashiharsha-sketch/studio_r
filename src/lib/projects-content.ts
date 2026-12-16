import { projects as defaultProjects } from "@/data/projects";
import type { Project, SectorSlug } from "@/types";

export const PROJECTS_MEDIA_BUCKET = "projects-media";

export interface ProjectRow {
  slug: string;
  title: string | null;
  category: string | null;
  location: string | null;
  year: string | null;
  area: string | null;
  sample: boolean | null;
  summary: string | null;
  description: string | null;
  scope: unknown;
  approach: string | null;
  execution: string | null;
  challenges: string | null;
  cover: string | null;
  gallery: unknown;
  sort_order: number | null;
  updated_at?: string | null;
}

const VALID_SECTORS = new Set<SectorSlug>([
  "apartments",
  "independent-houses",
  "luxury-villas",
  "residential-spaces",
  "commercial-interiors",
]);

export const DEFAULT_PROJECTS: Project[] = defaultProjects.map((project) => ({
  ...project,
  scope: [...project.scope],
  gallery: [...project.gallery],
}));

function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function pickStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value.filter((item): item is string => typeof item === "string");
}

function pickCategory(value: unknown, fallback: SectorSlug): SectorSlug {
  if (typeof value === "string" && VALID_SECTORS.has(value as SectorSlug)) {
    return value as SectorSlug;
  }
  return fallback;
}

/**
 * Merges database rows from `public.projects` with the built-in defaults so
 * partial or empty tables still render complete project entries.
 */
export function mergeProjects(rows: ProjectRow[] | null | undefined): Project[] {
  if (!rows || rows.length === 0) {
    return DEFAULT_PROJECTS.map((project) => ({
      ...project,
      scope: [...project.scope],
      gallery: [...project.gallery],
    }));
  }

  const bySlug = new Map<string, ProjectRow>();
  for (const row of rows) {
    if (row && typeof row.slug === "string" && row.slug.length > 0) {
      bySlug.set(row.slug, row);
    }
  }

  const mergedDefaults = DEFAULT_PROJECTS.map((def) => {
    const row = bySlug.get(def.slug);
    if (!row) {
      return {
        ...def,
        scope: [...def.scope],
        gallery: [...def.gallery],
      };
    }

    bySlug.delete(def.slug);
    return {
      slug: def.slug,
      title: pickString(row.title, def.title),
      category: pickCategory(row.category, def.category),
      location: pickString(row.location, def.location),
      year: pickString(row.year, def.year),
      area: pickString(row.area, def.area),
      sample: typeof row.sample === "boolean" ? row.sample : def.sample,
      summary: pickString(row.summary, def.summary),
      description: pickString(row.description, def.description),
      scope: pickStringArray(row.scope, def.scope),
      approach: pickString(row.approach, def.approach),
      execution: pickString(row.execution, def.execution),
      challenges: pickString(row.challenges, def.challenges),
      cover: pickString(row.cover, def.cover),
      gallery: pickStringArray(row.gallery, def.gallery),
    };
  });

  const extras: Project[] = [];
  for (const row of bySlug.values()) {
    extras.push({
      slug: row.slug,
      title: pickString(row.title, row.slug),
      category: pickCategory(row.category, "residential-spaces"),
      location: pickString(row.location, ""),
      year: pickString(row.year, ""),
      area: pickString(row.area, ""),
      sample: typeof row.sample === "boolean" ? row.sample : false,
      summary: pickString(row.summary, ""),
      description: pickString(row.description, ""),
      scope: pickStringArray(row.scope, []),
      approach: pickString(row.approach, ""),
      execution: pickString(row.execution, ""),
      challenges: pickString(row.challenges, ""),
      cover: pickString(row.cover, ""),
      gallery: pickStringArray(row.gallery, []),
    });
  }

  return [...mergedDefaults, ...extras];
}
