import { insights as defaultInsights } from "@/data/content";
import type { Insight } from "@/types";

export const INSIGHTS_MEDIA_BUCKET = "insights-media";

export interface InsightRow {
  slug: string;
  title: string | null;
  category: string | null;
  date: string | null;
  read_time: string | null;
  excerpt: string | null;
  image: string | null;
  body: unknown;
  sort_order: number | null;
  updated_at?: string | null;
}

export const DEFAULT_INSIGHTS: Insight[] = defaultInsights.map((post) => ({
  ...post,
  body: post.body.map((section) => ({ ...section })),
}));

function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function pickBody(
  value: unknown,
  fallback: { heading?: string; text: string }[],
): { heading?: string; text: string }[] {
  if (!Array.isArray(value)) {
    return fallback.map((section) => ({ ...section }));
  }

  const parsed: { heading?: string; text: string }[] = [];
  for (const item of value) {
    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      const text = typeof record.text === "string" ? record.text : "";
      const heading =
        typeof record.heading === "string" && record.heading.trim().length > 0
          ? record.heading
          : undefined;
      if (text.length > 0 || heading) {
        parsed.push(heading ? { heading, text } : { text });
      }
    }
  }

  return parsed.length > 0 ? parsed : fallback.map((section) => ({ ...section }));
}

/**
 * Merges database rows from `public.insights` with the built-in defaults so
 * partial or empty tables still render complete editorial articles.
 */
export function mergeInsights(rows: InsightRow[] | null | undefined): Insight[] {
  if (!rows || rows.length === 0) {
    return DEFAULT_INSIGHTS.map((post) => ({
      ...post,
      body: post.body.map((section) => ({ ...section })),
    }));
  }

  const bySlug = new Map<string, InsightRow>();
  for (const row of rows) {
    if (row && typeof row.slug === "string" && row.slug.length > 0) {
      bySlug.set(row.slug, row);
    }
  }

  const mergedDefaults = DEFAULT_INSIGHTS.map((def) => {
    const row = bySlug.get(def.slug);
    if (!row) {
      return {
        ...def,
        body: def.body.map((section) => ({ ...section })),
      };
    }

    bySlug.delete(def.slug);
    return {
      slug: def.slug,
      title: pickString(row.title, def.title),
      category: pickString(row.category, def.category),
      date: pickString(row.date, def.date),
      readTime: pickString(row.read_time, def.readTime),
      excerpt: pickString(row.excerpt, def.excerpt),
      image: pickString(row.image, def.image),
      body: pickBody(row.body, def.body),
    };
  });

  const extras: Insight[] = [];
  for (const row of bySlug.values()) {
    extras.push({
      slug: row.slug,
      title: pickString(row.title, row.slug),
      category: pickString(row.category, "Editorial"),
      date: pickString(row.date, "2026-01-01"),
      readTime: pickString(row.read_time, "5 min read"),
      excerpt: pickString(row.excerpt, ""),
      image: pickString(row.image, ""),
      body: pickBody(row.body, []),
    });
  }

  return [...mergedDefaults, ...extras];
}
