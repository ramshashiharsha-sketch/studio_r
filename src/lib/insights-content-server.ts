import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getNewerHomeSectionItems } from "@/lib/home-legacy-overlay";
import type { Insight } from "@/types";
import { DEFAULT_INSIGHTS, mergeInsights, type InsightRow } from "./insights-content";

const INSIGHT_COLUMNS =
  "slug, title, category, date, read_time, excerpt, image, body, sort_order, updated_at";

function applyLegacyInsightOverlay(
  rows: InsightRow[],
  legacy: Awaited<ReturnType<typeof getNewerHomeSectionItems>>,
): InsightRow[] {
  if (!legacy) return rows;
  return rows.map((row) => {
    const match = legacy.bySlug.get(row.slug);
    if (!match) return row;
    const rowTime = row.updated_at ? Date.parse(row.updated_at) : 0;
    if (rowTime >= legacy.updatedAt) return row;
    return {
      ...row,
      title: typeof match.title === "string" ? match.title : row.title,
      excerpt: typeof match.excerpt === "string" ? match.excerpt : row.excerpt,
      image: typeof match.image === "string" ? match.image : row.image,
    };
  });
}

/**
 * Public cached loader for all insights. Uses anonymous Supabase reads so it
 * can be cached with `use cache` and invalidated immediately via `updateTag`.
 */
export async function getInsightsContent(): Promise<Insight[]> {
  "use cache";
  cacheTag("insights-content");
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) {
    return DEFAULT_INSIGHTS;
  }

  try {
    const supabase = createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [{ data, error }, legacy] = await Promise.all([
      supabase
        .from("insights")
        .select(INSIGHT_COLUMNS)
        .order("sort_order", { ascending: true }),
      getNewerHomeSectionItems(supabase, "insights"),
    ]);

    if (error || !data) {
      return DEFAULT_INSIGHTS;
    }

    return mergeInsights(applyLegacyInsightOverlay(data as InsightRow[], legacy));
  } catch {
    return DEFAULT_INSIGHTS;
  }
}

export async function getInsightBySlug(slug: string): Promise<Insight | undefined> {
  const list = await getInsightsContent();
  return list.find((item) => item.slug === slug);
}

/**
 * Uncached loader for the Admin Insights editor so administrators always see
 * the latest saved values and database connection status.
 */
export async function getInsightsForAdmin(): Promise<{
  insights: Insight[];
  tableReady: boolean;
  errorMessage: string | null;
}> {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      insights: DEFAULT_INSIGHTS,
      tableReady: false,
      errorMessage: "Supabase environment variables are not configured.",
    };
  }

  const [{ data, error }, legacy] = await Promise.all([
    supabase
      .from("insights")
      .select(INSIGHT_COLUMNS)
      .order("sort_order", { ascending: true }),
    getNewerHomeSectionItems(supabase, "insights"),
  ]);

  if (error) {
    return {
      insights: DEFAULT_INSIGHTS,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    insights: mergeInsights(applyLegacyInsightOverlay((data ?? []) as InsightRow[], legacy)),
    tableReady: true,
    errorMessage: null,
  };
}
