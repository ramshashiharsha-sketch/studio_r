import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminSectionHeader";
import { ProjectsEditor } from "@/components/admin/ProjectsEditor";
import { getProjectsForAdmin } from "@/lib/projects-content-server";

function ProjectsEditorSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-20 animate-pulse rounded-2xl border border-grey-border bg-white"
        />
      ))}
    </div>
  );
}

async function ProjectsEditorLoader() {
  const { projects, tableReady, errorMessage } = await getProjectsForAdmin();

  return (
    <ProjectsEditor
      initialProjects={projects}
      tableReady={tableReady}
      errorMessage={errorMessage}
    />
  );
}

export default function AdminProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminSectionHeader
        eyebrow="Projects"
        title="Portfolio Projects Content & Photos"
        description="Edit project titles, locations, areas, spatial briefs, scope, design notes, cover photos, and galleries. Changes are saved to Supabase and reflected live on the public Projects pages."
        publicHref="/projects"
        publicLabel="View Public Projects"
      />

      <Suspense fallback={<ProjectsEditorSkeleton />}>
        <ProjectsEditorLoader />
      </Suspense>
    </div>
  );
}
