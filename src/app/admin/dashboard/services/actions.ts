"use server";

import { revalidatePath, updateTag } from "next/cache";
import { deleteAdminPhoto, uploadAdminPhoto } from "@/lib/admin-media";
import { syncItemToHomeSection } from "@/lib/admin-sync";
import { requireAdmin } from "@/lib/supabase/admin";
import { SERVICES_MEDIA_BUCKET } from "@/lib/services-content";
import type { Service } from "@/types";

export async function saveServiceAction(input: {
  service: Service;
  sortOrder: number;
}): Promise<{ ok: boolean; error?: string }> {
  const { user, supabase } = await requireAdmin();
  const { service, sortOrder } = input;

  const slug = service.slug.trim();
  if (!slug) {
    return { ok: false, error: "Service slug is required." };
  }

  const { error } = await supabase.from("services").upsert(
    {
      slug,
      number: service.number.trim(),
      title: service.title.trim(),
      short: service.short.trim(),
      description: service.description.trim(),
      image: service.image.trim(),
      capabilities: service.capabilities.map((item) => item.trim()).filter(Boolean),
      deliverables: service.deliverables.map((item) => item.trim()).filter(Boolean),
      delivery: service.delivery.trim(),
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
    kind: "services",
    item: {
      slug,
      title: service.title.trim(),
      blurb: service.short.trim(),
      photo: service.image.trim(),
    },
  });

  updateTag("services-content");
  revalidatePath("/services");
  revalidatePath(`/services/${slug}`);
  revalidatePath("/sectors/[slug]", "page");
  revalidatePath("/admin/dashboard/services");

  return { ok: true };
}

export async function uploadServicePhotoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const slug = String(formData.get("slug") ?? "service").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  return uploadAdminPhoto({
    bucket: SERVICES_MEDIA_BUCKET,
    objectPrefix: `${slug}/cover`,
    file: formData.get("file"),
    previousUrl,
  });
}

export async function deleteServicePhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  return deleteAdminPhoto(SERVICES_MEDIA_BUCKET, photoUrl);
}
