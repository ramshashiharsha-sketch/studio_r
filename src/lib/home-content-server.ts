import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getInsightsContent } from "./insights-content-server";
import { getProjectsContent } from "./projects-content-server";
import { getServicesContent } from "./services-content-server";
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

    const [{ data, error }, servicesList, projectsList, insightsList] = await Promise.all([
      supabase
        .from("home_sections")
        .select("section_key, heading, description, content, updated_at"),
      getServicesContent(),
      getProjectsContent(),
      getInsightsContent(),
    ]);

    const merged = error || !data ? DEFAULT_HOME_CONTENT : mergeHomeSections(data as HomeSectionRow[]);

    return {
      ...merged,
      services: {
        ...merged.services,
        items: servicesList.map((s) => ({
          slug: s.slug,
          number: s.number,
          title: s.title,
          short: s.short,
          image: s.image,
        })),
      },
      projects: {
        ...merged.projects,
        items: projectsList.map((p) => ({
          slug: p.slug,
          title: p.title,
          summary: p.summary,
          cover: p.cover,
        })),
      },
      insights: {
        ...merged.insights,
        items: insightsList.map((i) => ({
          slug: i.slug,
          title: i.title,
          excerpt: i.excerpt,
          image: i.image,
        })),
      },
    };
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
