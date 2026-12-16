"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";
import { INSIGHTS_MEDIA_BUCKET } from "@/lib/insights-content";
import type { Insight } from "@/types";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

function extractStoragePath(url: string): string | null {
  const marker = `/storage/v1/object/public/${INSIGHTS_MEDIA_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const raw = url.slice(idx + marker.length).split("?")[0];
  return raw ? decodeURIComponent(raw) : null;
}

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

  updateTag("insights-content");
  revalidatePath("/insights");
  revalidatePath(`/insights/${slug}`);
  revalidatePath("/admin/dashboard/insights");

  return { ok: true };
}

export async function uploadInsightPhotoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const { supabase } = await requireAdmin();

  const file = formData.get("file");
  const slug = String(formData.get("slug") ?? "insight").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please select an image file to upload." };
  }

  const mimeType = file.type.toLowerCase();
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
    return {
      ok: false,
      error: "Unsupported file format. Please upload a JPG, PNG, WebP, or AVIF image.",
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: "Image must be 8 MB or smaller." };
  }

  const ext =
    mimeType === "image/png"
      ? "png"
      : mimeType === "image/webp"
        ? "webp"
        : mimeType === "image/avif"
          ? "avif"
          : "jpg";

  const objectPath = `${slug}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(INSIGHTS_MEDIA_BUCKET)
    .upload(objectPath, buffer, {
      contentType: mimeType,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: uploadError.message };
  }

  const { data: publicData } = supabase.storage
    .from(INSIGHTS_MEDIA_BUCKET)
    .getPublicUrl(objectPath);

  if (previousUrl) {
    const oldPath = extractStoragePath(previousUrl);
    if (oldPath && oldPath !== objectPath) {
      await supabase.storage.from(INSIGHTS_MEDIA_BUCKET).remove([oldPath]);
    }
  }

  return { ok: true, url: publicData.publicUrl };
}

export async function deleteInsightPhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  if (photoUrl) {
    const objectPath = extractStoragePath(photoUrl);
    if (objectPath) {
      const { error } = await supabase.storage.from(INSIGHTS_MEDIA_BUCKET).remove([objectPath]);
      if (error) {
        return { ok: false, error: error.message };
      }
    }
  }

  return { ok: true };
}
