"use server";

import { revalidatePath, updateTag } from "next/cache";
import { deleteAdminPhoto, uploadAdminPhoto } from "@/lib/admin-media";
import { syncItemToHomeSection } from "@/lib/admin-sync";
import { requireAdmin } from "@/lib/supabase/admin";
import { PROJECTS_MEDIA_BUCKET } from "@/lib/projects-content";
import type { Project } from "@/types";

export async function saveProjectAction(input: {
  project: Project;
  sortOrder: number;
}): Promise<{ ok: boolean; error?: string }> {
  const { user, supabase } = await requireAdmin();
  const { project, sortOrder } = input;

  const slug = project.slug.trim();
  if (!slug) {
    return { ok: false, error: "Project slug is required." };
  }

  const { error } = await supabase.from("projects").upsert(
    {
      slug,
      title: project.title.trim(),
      category: project.category,
      location: project.location.trim(),
      year: project.year.trim(),
      area: project.area.trim(),
      sample: Boolean(project.sample),
      summary: project.summary.trim(),
      description: project.description.trim(),
      scope: project.scope.map((item) => item.trim()).filter(Boolean),
      approach: project.approach.trim(),
      execution: project.execution.trim(),
      challenges: project.challenges.trim(),
      cover: project.cover.trim(),
      gallery: project.gallery.map((item) => item.trim()).filter(Boolean),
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
    kind: "projects",
    item: {
      slug,
      title: project.title.trim(),
      blurb: project.summary.trim(),
      photo: project.cover.trim(),
    },
  });

  updateTag("projects-content");
  revalidatePath("/projects");
  revalidatePath(`/projects/${slug}`);
  revalidatePath("/sectors/[slug]", "page");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/admin/dashboard/projects");

  return { ok: true };
}

export async function uploadProjectPhotoAction(
  formData: FormData,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const slug = String(formData.get("slug") ?? "project").replace(/[^a-z0-9-_]/gi, "");
  const slotKey = String(formData.get("slotKey") ?? "photo").replace(/[^a-z0-9-_]/gi, "");
  const previousUrl = String(formData.get("previousUrl") ?? "");

  return uploadAdminPhoto({
    bucket: PROJECTS_MEDIA_BUCKET,
    objectPrefix: `${slug}/${slotKey}`,
    file: formData.get("file"),
    previousUrl,
  });
}

export async function deleteProjectPhotoAction(
  photoUrl: string,
): Promise<{ ok: boolean; error?: string }> {
  return deleteAdminPhoto(PROJECTS_MEDIA_BUCKET, photoUrl);
}
