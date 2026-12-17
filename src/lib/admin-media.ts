import { requireAdmin } from "@/lib/supabase/admin";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

const MIME_TO_EXT: Record<string, { ext: string; mime: string }> = {
  "image/jpeg": { ext: "jpg", mime: "image/jpeg" },
  "image/jpg": { ext: "jpg", mime: "image/jpeg" },
  "image/pjpeg": { ext: "jpg", mime: "image/jpeg" },
  "image/png": { ext: "png", mime: "image/png" },
  "image/webp": { ext: "webp", mime: "image/webp" },
  "image/avif": { ext: "avif", mime: "image/avif" },
  "image/gif": { ext: "gif", mime: "image/gif" },
};

const EXT_TO_INFO: Record<string, { ext: string; mime: string }> = {
  jpg: { ext: "jpg", mime: "image/jpeg" },
  jpeg: { ext: "jpg", mime: "image/jpeg" },
  png: { ext: "png", mime: "image/png" },
  webp: { ext: "webp", mime: "image/webp" },
  avif: { ext: "avif", mime: "image/avif" },
  gif: { ext: "gif", mime: "image/gif" },
};

function resolveImageFormat(file: File): { ext: string; mime: string } | null {
  const mime = file.type.toLowerCase().trim();
  if (mime && MIME_TO_EXT[mime]) {
    return MIME_TO_EXT[mime];
  }

  const nameExt = file.name.split(".").pop()?.toLowerCase().trim() ?? "";
  if (nameExt && EXT_TO_INFO[nameExt]) {
    return EXT_TO_INFO[nameExt];
  }

  return null;
}

export function extractBucketStoragePath(url: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const raw = url.slice(idx + marker.length).split("?")[0];
  return raw ? decodeURIComponent(raw) : null;
}

/**
 * Validates and uploads an admin image to the target Supabase Storage bucket,
 * returning its public URL and removing the previous object if hosted in the same bucket.
 */
export async function uploadAdminPhoto(options: {
  bucket: string;
  objectPrefix: string;
  file: FormDataEntryValue | null;
  previousUrl?: string;
}): Promise<{ ok: boolean; url?: string; error?: string }> {
  const { supabase } = await requireAdmin();
  const { bucket, objectPrefix, file, previousUrl = "" } = options;

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please select an image file to upload." };
  }

  const format = resolveImageFormat(file);
  if (!format) {
    return {
      ok: false,
      error: "Unsupported file format. Please upload a JPG, PNG, WebP, AVIF, or GIF image.",
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "Image must be 8 MB or smaller." };
  }

  const objectPath = `${objectPrefix}-${Date.now()}.${format.ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(objectPath, buffer, {
      contentType: format.mime,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: uploadError.message };
  }

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(objectPath);

  if (previousUrl) {
    const oldPath = extractBucketStoragePath(previousUrl, bucket);
    if (oldPath && oldPath !== objectPath) {
      await supabase.storage.from(bucket).remove([oldPath]);
    }
  }

  return { ok: true, url: publicData.publicUrl };
}

/**
 * Deletes an admin-uploaded image from the target Supabase Storage bucket.
 */
export async function deleteAdminPhoto(
  bucket: string,
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  const { supabase } = await requireAdmin();

  if (photoUrl) {
    const objectPath = extractBucketStoragePath(photoUrl, bucket);
    if (objectPath) {
      const { error } = await supabase.storage.from(bucket).remove([objectPath]);
      if (error) {
        return { ok: false, error: error.message };
      }
    }
  }

  return { ok: true };
}
