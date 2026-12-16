import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DEFAULT_HOME_CONTENT,
  mergeHomeSections,
  type HomePageContent,
  type HomeSectionRow,
} from "./home-content";

/**
 * Public cached loader for the homepage. Uses anonymous Supabase reads so it
 * can be cached with `use cache` and invalidated immediately via `updateTag`.
 */
export async function getHomePageContent(): Promise<HomePageContent> {
  "use cache";
  cacheTag("home-content");
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) {
    return DEFAULT_HOME_CONTENT;
  }

  try {
    const supabase = createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("home_sections")
      .select("section_key, heading, description, content, updated_at");

    if (error || !data) {
      return DEFAULT_HOME_CONTENT;
    }

    return mergeHomeSections(data as HomeSectionRow[]);
  } catch {
    return DEFAULT_HOME_CONTENT;
  }
}

/**
 * Uncached loader for the Admin Home Page editor so administrators always see
 * the latest saved values and database connection status.
 */
export async function getHomePageContentForAdmin(): Promise<{
  content: HomePageContent;
  tableReady: boolean;
  errorMessage: string | null;
}> {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      content: DEFAULT_HOME_CONTENT,
      tableReady: false,
      errorMessage: "Supabase environment variables are not configured.",
    };
  }

  const { data, error } = await supabase
    .from("home_sections")
    .select("section_key, heading, description, content, updated_at");

  if (error) {
    return {
      content: DEFAULT_HOME_CONTENT,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    content: mergeHomeSections((data ?? []) as HomeSectionRow[]),
    tableReady: true,
    errorMessage: null,
  };
}
