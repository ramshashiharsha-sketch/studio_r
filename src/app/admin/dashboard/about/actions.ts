"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";
import { ABOUT_MEDIA_BUCKET, type AboutSectionKey } from "@/lib/about-content";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

function extractStoragePath(url: string): string | null {
  const marker = `/storage/v1/object/public/${ABOUT_MEDIA_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const raw = url.slice(idx + marker.length).split("?")[0];
  return raw ? decodeURIComponent(raw) : null;
}

export async function saveAboutSectionAction(input: {
  sectionKey: AboutSectionKey;
  heading: string;
  description: string;
  content: Record<string, unknown>;
}): Promise<{ ok: boolean; error?: string }> {
  const { user, supabase } = await requireAdmin();

  const { error } = await supabase.from("about_sections").upsert(
    {
      section_key: input.sectionKey,
      heading: input.heading,
      description: input.description,
      content: input.content,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "section_key" },
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag("about-content");
  revalidatePath("/about");
  revalidatePath("/admin/dashboard/about");

  return { ok: true };
}

export async function uploadAboutPhotoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const { supabase } = await requireAdmin();

  const file = formData.get("file");
  const sectionKey = String(formData.get("sectionKey") ?? "general").replace(/[^a-z0-9-_]/gi, "");
  const slotKey = String(formData.get("slotKey") ?? "photo").replace(/[^a-z0-9-_]/gi, "");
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

  const objectPath = `${sectionKey}/${slotKey}-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(ABOUT_MEDIA_BUCKET)
    .upload(objectPath, buffer, {
      contentType: mimeType,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: uploadError.message };
  }

  const { data: publicData } = supabase.storage
    .from(ABOUT_MEDIA_BUCKET)
    .getPublicUrl(objectPath);

  if (previousUrl) {
    const oldPath = extractStoragePath(previousUrl);
    if (oldPath && oldPath !== objectPath) {
      await supabase.storage.from(ABOUT_MEDIA_BUCKET).remove([oldPath]);
    }
  }

  return { ok: true, url: publicData.publicUrl };
}

export async function deleteAboutPhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  if (photoUrl) {
    const objectPath = extractStoragePath(photoUrl);
    if (objectPath) {
      const { error } = await supabase.storage.from(ABOUT_MEDIA_BUCKET).remove([objectPath]);
      if (error) {
        return { ok: false, error: error.message };
      }
    }
  }

  return { ok: true };
}
