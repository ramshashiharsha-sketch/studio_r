"use server";

import { revalidatePath, updateTag } from "next/cache";
import { deleteAdminPhoto, extractBucketStoragePath, uploadAdminPhoto } from "@/lib/admin-media";
import { syncHomeSectionToDetailTable } from "@/lib/admin-sync";
import { requireAdmin } from "@/lib/supabase/admin";
import { HOME_MEDIA_BUCKET, type HomeSectionKey } from "@/lib/home-content";

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export async function saveHomeSectionAction(input: {
  sectionKey: HomeSectionKey;
  heading: string;
  description: string;
  content: Record<string, unknown>;
}): Promise<{ ok: boolean; error?: string }> {
  const { user, supabase } = await requireAdmin();

  const { error } = await supabase.from("home_sections").upsert(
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

  if (
    input.sectionKey === "services" ||
    input.sectionKey === "projects" ||
    input.sectionKey === "insights"
  ) {
    await syncHomeSectionToDetailTable({
      supabase,
      userId: user.id,
      kind: input.sectionKey,
      items: input.content.items,
    });
  }

  updateTag("home-content");
  revalidatePath("/");
  revalidatePath("/sectors");
  revalidatePath("/sectors/[slug]", "page");
  revalidatePath("/admin/dashboard");

  return { ok: true };
}

export async function uploadHomePhotoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const sectionKey = String(formData.get("sectionKey") ?? "general").replace(/[^a-z0-9-_]/gi, "");
  const slotKey = String(formData.get("slotKey") ?? "photo").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  return uploadAdminPhoto({
    bucket: HOME_MEDIA_BUCKET,
    objectPrefix: `${sectionKey}/${slotKey}`,
    file: formData.get("file"),
    previousUrl,
  });
}

export async function deleteHomePhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  return deleteAdminPhoto(HOME_MEDIA_BUCKET, photoUrl);
}

export async function uploadHomeVideoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const { supabase } = await requireAdmin();

  const file = formData.get("file");
  const sectionKey = String(formData.get("sectionKey") ?? "hero").replace(/[^a-z0-9-_]/gi, "");
  const slotKey = String(formData.get("slotKey") ?? "video").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please select a video file to upload." };
  }

  const mimeType = file.type.toLowerCase();
  if (!ALLOWED_VIDEO_TYPES.has(mimeType)) {
    return {
      ok: false,
      error: "Unsupported video format. Please upload an MP4, WebM, or MOV video.",
    };
  }

  if (file.size > MAX_VIDEO_BYTES) {
    return { ok: false, error: "Video must be 50 MB or smaller." };
  }

  const ext =
    mimeType === "video/webm"
      ? "webm"
      : mimeType === "video/quicktime"
        ? "mov"
        : "mp4";

  const objectPath = `${sectionKey}/${slotKey}-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(HOME_MEDIA_BUCKET)
    .upload(objectPath, buffer, {
      contentType: mimeType,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: uploadError.message };
  }

  const { data: publicData } = supabase.storage
    .from(HOME_MEDIA_BUCKET)
    .getPublicUrl(objectPath);

  if (previousUrl) {
    const oldPath = extractBucketStoragePath(previousUrl, HOME_MEDIA_BUCKET);
    if (oldPath && oldPath !== objectPath) {
      await supabase.storage.from(HOME_MEDIA_BUCKET).remove([oldPath]);
    }
  }

  return { ok: true, url: publicData.publicUrl };
}
