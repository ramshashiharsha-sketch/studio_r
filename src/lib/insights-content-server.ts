import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Insight } from "@/types";
import { DEFAULT_INSIGHTS, mergeInsights, type InsightRow } from "./insights-content";

const INSIGHT_COLUMNS =
  "slug, title, category, date, read_time, excerpt, image, body, sort_order, updated_at";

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

    const { data, error } = await supabase
      .from("insights")
      .select(INSIGHT_COLUMNS)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return DEFAULT_INSIGHTS;
    }

    return mergeInsights(data as InsightRow[]);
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

  const { data, error } = await supabase
    .from("insights")
    .select(INSIGHT_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) {
    return {
      insights: DEFAULT_INSIGHTS,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    insights: mergeInsights((data ?? []) as InsightRow[]),
    tableReady: true,
    errorMessage: null,
  };
}
