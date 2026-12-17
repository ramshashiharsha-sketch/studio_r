import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getNewerHomeSectionItems } from "@/lib/home-legacy-overlay";
import type { Project } from "@/types";
import { DEFAULT_PROJECTS, mergeProjects, type ProjectRow } from "./projects-content";

const PROJECT_COLUMNS =
  "slug, title, category, location, year, area, sample, summary, description, scope, approach, execution, challenges, cover, gallery, sort_order, updated_at";

function applyLegacyProjectOverlay(
  rows: ProjectRow[],
  legacy: Awaited<ReturnType<typeof getNewerHomeSectionItems>>,
): ProjectRow[] {
  if (!legacy) return rows;
  return rows.map((row) => {
    const match = legacy.bySlug.get(row.slug);
    if (!match) return row;
    const rowTime = row.updated_at ? Date.parse(row.updated_at) : 0;
    if (rowTime >= legacy.updatedAt) return row;
    return {
      ...row,
      title: typeof match.title === "string" ? match.title : row.title,
      summary: typeof match.summary === "string" ? match.summary : row.summary,
      cover: typeof match.cover === "string" ? match.cover : row.cover,
    };
  });
}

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

    const [{ data, error }, legacy] = await Promise.all([
      supabase
        .from("projects")
        .select(PROJECT_COLUMNS)
        .order("sort_order", { ascending: true }),
      getNewerHomeSectionItems(supabase, "projects"),
    ]);

    if (error || !data) {
      return DEFAULT_PROJECTS;
    }

    return mergeProjects(applyLegacyProjectOverlay(data as ProjectRow[], legacy));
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

  const [{ data, error }, legacy] = await Promise.all([
    supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .order("sort_order", { ascending: true }),
    getNewerHomeSectionItems(supabase, "projects"),
  ]);

  if (error) {
    return {
      projects: DEFAULT_PROJECTS,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    projects: mergeProjects(applyLegacyProjectOverlay((data ?? []) as ProjectRow[], legacy)),
    tableReady: true,
    errorMessage: null,
  };
}
