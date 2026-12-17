import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath, updateTag } from "next/cache";
import { DEFAULT_HOME_CONTENT } from "@/lib/home-content";

type SyncKind = "services" | "projects" | "insights";

interface SyncItem {
  slug: string;
  title: string;
  blurb: string;
  photo: string;
}

/**
 * Syncs a single item from the dedicated Services / Projects / Insights admin
 * editor back into `home_sections` so the homepage reflects the change too.
 */
export async function syncItemToHomeSection(options: {
  supabase: SupabaseClient;
  userId: string;
  kind: SyncKind;
  item: SyncItem;
}): Promise<void> {
  const { supabase, userId, kind, item } = options;
  const { data: row } = await supabase
    .from("home_sections")
    .select("heading, description, content")
    .eq("section_key", kind)
    .maybeSingle();

  const existingContent = ((row?.content ?? {}) as Record<string, unknown>) || {};
  const defaultItems =
    kind === "services"
      ? DEFAULT_HOME_CONTENT.services.items
      : kind === "projects"
        ? DEFAULT_HOME_CONTENT.projects.items
        : DEFAULT_HOME_CONTENT.insights.items;

  const baseItems = Array.isArray(existingContent.items)
    ? (existingContent.items as Record<string, unknown>[])
    : (defaultItems as unknown as Record<string, unknown>[]);

  let found = false;
  const updatedItems = baseItems.map((entry) => {
    if (!entry || entry.slug !== item.slug) return entry;
    found = true;
    if (kind === "services") {
      return { ...entry, title: item.title, short: item.blurb, image: item.photo };
    }
    if (kind === "projects") {
      return { ...entry, title: item.title, summary: item.blurb, cover: item.photo };
    }
    return { ...entry, title: item.title, excerpt: item.blurb, image: item.photo };
  });

  if (!found) {
    return;
  }

  const defaultHeading =
    kind === "services"
      ? DEFAULT_HOME_CONTENT.services.heading
      : kind === "projects"
        ? DEFAULT_HOME_CONTENT.projects.heading
        : DEFAULT_HOME_CONTENT.insights.heading;

  await supabase.from("home_sections").upsert(
    {
      section_key: kind,
      heading: typeof row?.heading === "string" ? row.heading : defaultHeading,
      description: typeof row?.description === "string" ? row.description : "",
      content: { ...existingContent, items: updatedItems },
      updated_by: userId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "section_key" },
  );

  updateTag("home-content");
  revalidatePath("/");
  revalidatePath("/admin/dashboard");
}

/**
 * Syncs items edited in the Home Page editor (`services`, `projects`, `insights`)
 * to their dedicated database tables so detail & listing pages stay in sync.
 */
export async function syncHomeSectionToDetailTable(options: {
  supabase: SupabaseClient;
  userId: string;
  kind: SyncKind;
  items: unknown;
}): Promise<void> {
  const { supabase, userId, kind, items } = options;
  if (!Array.isArray(items) || items.length === 0) return;

  const now = new Date().toISOString();

  for (const raw of items) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    const slug = typeof item.slug === "string" ? item.slug.trim() : "";
    if (!slug) continue;

    if (kind === "services") {
      await supabase
        .from("services")
        .update({
          ...(typeof item.title === "string" ? { title: item.title.trim() } : {}),
          ...(typeof item.short === "string" ? { short: item.short.trim() } : {}),
          ...(typeof item.image === "string" ? { image: item.image.trim() } : {}),
          updated_by: userId,
          updated_at: now,
        })
        .eq("slug", slug);
    } else if (kind === "projects") {
      await supabase
        .from("projects")
        .update({
          ...(typeof item.title === "string" ? { title: item.title.trim() } : {}),
          ...(typeof item.summary === "string" ? { summary: item.summary.trim() } : {}),
          ...(typeof item.cover === "string" ? { cover: item.cover.trim() } : {}),
          updated_by: userId,
          updated_at: now,
        })
        .eq("slug", slug);
    } else if (kind === "insights") {
      await supabase
        .from("insights")
        .update({
          ...(typeof item.title === "string" ? { title: item.title.trim() } : {}),
          ...(typeof item.excerpt === "string" ? { excerpt: item.excerpt.trim() } : {}),
          ...(typeof item.image === "string" ? { image: item.image.trim() } : {}),
          updated_by: userId,
          updated_at: now,
        })
        .eq("slug", slug);
    }
  }

  if (kind === "services") {
    updateTag("services-content");
    revalidatePath("/services");
    revalidatePath("/services/[slug]", "page");
    revalidatePath("/sectors/[slug]", "page");
    revalidatePath("/admin/dashboard/services");
  } else if (kind === "projects") {
    updateTag("projects-content");
    revalidatePath("/projects");
    revalidatePath("/projects/[slug]", "page");
    revalidatePath("/sectors/[slug]", "page");
    revalidatePath("/services/[slug]", "page");
    revalidatePath("/admin/dashboard/projects");
  } else if (kind === "insights") {
    updateTag("insights-content");
    revalidatePath("/insights");
    revalidatePath("/insights/[slug]", "page");
    revalidatePath("/admin/dashboard/insights");
  }
}
