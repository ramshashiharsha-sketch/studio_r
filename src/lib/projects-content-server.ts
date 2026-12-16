import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Project } from "@/types";
import { DEFAULT_PROJECTS, mergeProjects, type ProjectRow } from "./projects-content";

const PROJECT_COLUMNS =
  "slug, title, category, location, year, area, sample, summary, description, scope, approach, execution, challenges, cover, gallery, sort_order, updated_at";

/**
 * Public cached loader for all projects. Uses anonymous Supabase reads so it
 * can be cached with `use cache` and invalidated immediately via `updateTag`.
 */
export async function getProjectsContent(): Promise<Project[]> {
  "use cache";
  cacheTag("projects-content");
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) {
    return DEFAULT_PROJECTS;
  }

  try {
    const supabase = createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return DEFAULT_PROJECTS;
    }

    return mergeProjects(data as ProjectRow[]);
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  const list = await getProjectsContent();
  return list.find((item) => item.slug === slug);
}

/**
 * Uncached loader for the Admin Projects editor so administrators always see
 * the latest saved values and database connection status.
 */
export async function getProjectsForAdmin(): Promise<{
  projects: Project[];
  tableReady: boolean;
  errorMessage: string | null;
}> {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      projects: DEFAULT_PROJECTS,
      tableReady: false,
      errorMessage: "Supabase environment variables are not configured.",
    };
  }

  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) {
    return {
      projects: DEFAULT_PROJECTS,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    projects: mergeProjects((data ?? []) as ProjectRow[]),
    tableReady: true,
    errorMessage: null,
  };
}
