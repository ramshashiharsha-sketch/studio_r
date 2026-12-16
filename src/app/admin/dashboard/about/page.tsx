import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminSectionHeader";
import { AboutEditor } from "@/components/admin/AboutEditor";
import { getAboutPageContentForAdmin } from "@/lib/about-content-server";

function AboutEditorSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="h-20 animate-pulse rounded-2xl border border-grey-border bg-white"
        />
      ))}
    </div>
  );
}

async function AboutEditorLoader() {
  const { content, tableReady, errorMessage } = await getAboutPageContentForAdmin();

  return (
    <AboutEditor
      initialContent={content}
      tableReady={tableReady}
      errorMessage={errorMessage}
    />
  );
}

export default function AdminAboutPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminSectionHeader
        eyebrow="About"
        title="About Page Content & Photos"
        description="Edit headings, descriptions, studio convictions, process stages, craftsmanship pillars, and photos across all five chapters of the About page."
        publicHref="/about"
        publicLabel="View Public About"
      />

      <Suspense fallback={<AboutEditorSkeleton />}>
        <AboutEditorLoader />
      </Suspense>
    </div>
  );
}
