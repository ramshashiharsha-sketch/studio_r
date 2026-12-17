"use server";

import { revalidatePath, updateTag } from "next/cache";
import { deleteAdminPhoto, uploadAdminPhoto } from "@/lib/admin-media";
import { requireAdmin } from "@/lib/supabase/admin";
import { ABOUT_MEDIA_BUCKET, type AboutSectionKey } from "@/lib/about-content";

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
  const sectionKey = String(formData.get("sectionKey") ?? "general").replace(/[^a-z0-9-_]/gi, "");
  const slotKey = String(formData.get("slotKey") ?? "photo").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  return uploadAdminPhoto({
    bucket: ABOUT_MEDIA_BUCKET,
    objectPrefix: `${sectionKey}/${slotKey}`,
    file: formData.get("file"),
    previousUrl,
  });
}

export async function deleteAboutPhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  return deleteAdminPhoto(ABOUT_MEDIA_BUCKET, photoUrl);
}
