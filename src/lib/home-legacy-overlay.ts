import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Fetches legacy items from `home_sections` for `services`, `projects`, or
 * `insights` so any edits made in `home_sections` before unifying into the
 * dedicated tables are preserved until the dedicated row is saved.
 */
export async function getNewerHomeSectionItems(
  supabase: SupabaseClient,
  sectionKey: "services" | "projects" | "insights",
): Promise<{ updatedAt: number; bySlug: Map<string, Record<string, unknown>> } | null> {
  const { data, error } = await supabase
    .from("home_sections")
    .select("content, updated_at")
    .eq("section_key", sectionKey)
    .maybeSingle();

  if (error || !data || !data.updated_at) {
    return null;
  }

  const updatedAt = Date.parse(String(data.updated_at));
  if (Number.isNaN(updatedAt)) {
    return null;
  }

  const content = (data.content ?? {}) as Record<string, unknown>;
  const items = Array.isArray(content.items) ? content.items : [];
  const bySlug = new Map<string, Record<string, unknown>>();

  for (const item of items) {
    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      if (typeof record.slug === "string" && record.slug.length > 0) {
        bySlug.set(record.slug, record);
      }
    }
  }

  return bySlug.size > 0 ? { updatedAt, bySlug } : null;
}
