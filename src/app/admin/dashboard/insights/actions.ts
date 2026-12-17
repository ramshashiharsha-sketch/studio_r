"use server";

import { revalidatePath, updateTag } from "next/cache";
import { deleteAdminPhoto, uploadAdminPhoto } from "@/lib/admin-media";
import { syncItemToHomeSection } from "@/lib/admin-sync";
import { requireAdmin } from "@/lib/supabase/admin";
import { INSIGHTS_MEDIA_BUCKET } from "@/lib/insights-content";
import type { Insight } from "@/types";

export async function saveInsightAction(input: {
  insight: Insight;
  sortOrder: number;
}): Promise<{ ok: boolean; error?: string }> {
  const { user, supabase } = await requireAdmin();
  const { insight, sortOrder } = input;

  const slug = insight.slug.trim();
  if (!slug) {
    return { ok: false, error: "Article slug is required." };
  }

  const normalizedBody = insight.body
    .map((section) => {
      const heading = section.heading?.trim();
      const text = section.text.trim();
      if (!text && !heading) return null;
      return heading ? { heading, text } : { text };
    })
    .filter((item): item is { heading?: string; text: string } => item !== null);

  const { error } = await supabase.from("insights").upsert(
    {
      slug,
      title: insight.title.trim(),
      category: insight.category.trim(),
      date: insight.date.trim(),
      read_time: insight.readTime.trim(),
      excerpt: insight.excerpt.trim(),
      image: insight.image.trim(),
      body: normalizedBody,
      sort_order: sortOrder,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" },
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  await syncItemToHomeSection({
    supabase,
    userId: user.id,
    kind: "insights",
    item: {
      slug,
      title: insight.title.trim(),
      blurb: insight.excerpt.trim(),
      photo: insight.image.trim(),
    },
  });

  updateTag("insights-content");
  revalidatePath("/insights");
  revalidatePath(`/insights/${slug}`);
  revalidatePath("/admin/dashboard/insights");

  return { ok: true };
}

export async function uploadInsightPhotoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const slug = String(formData.get("slug") ?? "insight").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  return uploadAdminPhoto({
    bucket: INSIGHTS_MEDIA_BUCKET,
    objectPrefix: `${slug}/cover`,
    file: formData.get("file"),
    previousUrl,
  });
}

export async function deleteInsightPhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  return deleteAdminPhoto(INSIGHTS_MEDIA_BUCKET, photoUrl);
}
