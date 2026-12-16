import { services as defaultServices } from "@/data/services";
import type { Service } from "@/types";

export const SERVICES_MEDIA_BUCKET = "services-media";

export interface ServiceRow {
  slug: string;
  number: string | null;
  title: string | null;
  short: string | null;
  description: string | null;
  image: string | null;
  capabilities: unknown;
  deliverables: unknown;
  delivery: string | null;
  sort_order: number | null;
  updated_at?: string | null;
}

export const DEFAULT_SERVICES: Service[] = defaultServices.map((service) => ({
  ...service,
  capabilities: [...service.capabilities],
  deliverables: [...service.deliverables],
}));

function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function pickStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value.filter((item): item is string => typeof item === "string");
}

/**
 * Merges database rows from `public.services` with the built-in defaults so
 * partial or empty tables still render complete service entries.
 */
export function mergeServices(rows: ServiceRow[] | null | undefined): Service[] {
  if (!rows || rows.length === 0) {
    return DEFAULT_SERVICES.map((service) => ({
      ...service,
      capabilities: [...service.capabilities],
      deliverables: [...service.deliverables],
    }));
  }

  const bySlug = new Map<string, ServiceRow>();
  for (const row of rows) {
    if (row && typeof row.slug === "string" && row.slug.length > 0) {
      bySlug.set(row.slug, row);
    }
  }

  const mergedDefaults = DEFAULT_SERVICES.map((def) => {
    const row = bySlug.get(def.slug);
    if (!row) {
      return {
        ...def,
        capabilities: [...def.capabilities],
        deliverables: [...def.deliverables],
      };
    }

    bySlug.delete(def.slug);
    return {
      slug: def.slug,
      number: pickString(row.number, def.number),
      title: pickString(row.title, def.title),
      short: pickString(row.short, def.short),
      description: pickString(row.description, def.description),
      image: pickString(row.image, def.image),
      capabilities: pickStringArray(row.capabilities, def.capabilities),
      deliverables: pickStringArray(row.deliverables, def.deliverables),
      delivery: pickString(row.delivery, def.delivery),
    };
  });

  // Include any additional custom services added directly in Supabase.
  const extras: Service[] = [];
  for (const row of bySlug.values()) {
    extras.push({
      slug: row.slug,
      number: pickString(row.number, "00"),
      title: pickString(row.title, row.slug),
      short: pickString(row.short, ""),
      description: pickString(row.description, ""),
      image: pickString(row.image, ""),
      capabilities: pickStringArray(row.capabilities, []),
      deliverables: pickStringArray(row.deliverables, []),
      delivery: pickString(row.delivery, ""),
    });
  }

  return [...mergedDefaults, ...extras];
}
