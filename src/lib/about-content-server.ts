import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DEFAULT_ABOUT_CONTENT,
  mergeAboutSections,
  type AboutPageContent,
  type AboutSectionRow,
} from "./about-content";

/**
 * Public cached loader for the About page. Uses anonymous Supabase reads so it
 * can be cached with `use cache` and invalidated immediately via `updateTag`.
 */
export async function getAboutPageContent(): Promise<AboutPageContent> {
  "use cache";
  cacheTag("about-content");
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) {
    return DEFAULT_ABOUT_CONTENT;
  }

  try {
    const supabase = createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("about_sections")
      .select("section_key, heading, description, content, updated_at");

    if (error || !data) {
      return DEFAULT_ABOUT_CONTENT;
    }

    return mergeAboutSections(data as AboutSectionRow[]);
  } catch {
    return DEFAULT_ABOUT_CONTENT;
  }
}

/**
 * Uncached loader for the Admin About Page editor so administrators always see
 * the latest saved values and database connection status.
 */
export async function getAboutPageContentForAdmin(): Promise<{
  content: AboutPageContent;
  tableReady: boolean;
  errorMessage: string | null;
}> {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      content: DEFAULT_ABOUT_CONTENT,
      tableReady: false,
      errorMessage: "Supabase environment variables are not configured.",
    };
  }

  const { data, error } = await supabase
    .from("about_sections")
    .select("section_key, heading, description, content, updated_at");

  if (error) {
    return {
      content: DEFAULT_ABOUT_CONTENT,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    content: mergeAboutSections((data ?? []) as AboutSectionRow[]),
    tableReady: true,
    errorMessage: null,
  };
}
