import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminSectionHeader";
import { HomePageEditor } from "@/components/admin/HomePageEditor";
import { getHomePageContentForAdmin } from "@/lib/home-content-server";

function HomeEditorSkeleton() {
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

async function HomeEditorLoader() {
  const { content, tableReady, errorMessage } = await getHomePageContentForAdmin();

  return (
    <HomePageEditor
      initialContent={content}
      tableReady={tableReady}
      errorMessage={errorMessage}
    />
  );
}

export default function AdminDashboardHomePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminSectionHeader
        eyebrow="Home Page"
        title="Home Page Content & Photos"
        description="Edit headings, descriptions, and photos across all eight sections of the public homepage. Changes are saved to Supabase and reflected live."
        publicHref="/"
        publicLabel="View Public Home"
      />

      <Suspense fallback={<HomeEditorSkeleton />}>
        <HomeEditorLoader />
      </Suspense>
    </div>
  );
}
