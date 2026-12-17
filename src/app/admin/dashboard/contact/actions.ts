"use server";

import { revalidatePath, updateTag } from "next/cache";
import { deleteAdminPhoto, uploadAdminPhoto } from "@/lib/admin-media";
import { requireAdmin } from "@/lib/supabase/admin";
import { CONTACT_MEDIA_BUCKET, type ContactPageContent } from "@/lib/contact-content";

export async function saveContactAction(
  input: ContactPageContent,
): Promise<{ ok: boolean; error?: string }> {
  const { user, supabase } = await requireAdmin();

  const { error } = await supabase.from("contact_settings").upsert(
    {
      id: "default",
      eyebrow: input.eyebrow.trim(),
      heading: input.heading.trim(),
      intro: input.intro.trim(),
      hero_image: input.heroImage.trim(),
      studio_image: input.studioImage.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      whatsapp: input.whatsapp.trim(),
      hours: input.hours.trim(),
      address: input.address.map((line) => line.trim()).filter(Boolean),
      enquiry_label: input.enquiryLabel.trim(),
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag("contact-content");
  revalidatePath("/contact");
  revalidatePath("/admin/dashboard/contact");

  return { ok: true };
}

export async function uploadContactPhotoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const slotKey = String(formData.get("slotKey") ?? "photo").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  return uploadAdminPhoto({
    bucket: CONTACT_MEDIA_BUCKET,
    objectPrefix: slotKey,
    file: formData.get("file"),
    previousUrl,
  });
}

export async function deleteContactPhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  return deleteAdminPhoto(CONTACT_MEDIA_BUCKET, photoUrl);
}
