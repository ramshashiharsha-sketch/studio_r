import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminSectionHeader";
import { InsightsEditor } from "@/components/admin/InsightsEditor";
import { getInsightsForAdmin } from "@/lib/insights-content-server";

function InsightsEditorSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-20 animate-pulse rounded-2xl border border-grey-border bg-white"
        />
      ))}
    </div>
  );
}

async function InsightsEditorLoader() {
  const { insights, tableReady, errorMessage } = await getInsightsForAdmin();

  return (
    <InsightsEditor
      initialInsights={insights}
      tableReady={tableReady}
      errorMessage={errorMessage}
    />
  );
}

export default function AdminInsightsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminSectionHeader
        eyebrow="Insights"
        title="Editorial Insights Content & Photos"
        description="Edit article titles, categories, publish dates, excerpts, body sections, and cover photos. Changes are saved to Supabase and reflected live on the public Insights pages."
        publicHref="/insights"
        publicLabel="View Public Insights"
      />

      <Suspense fallback={<InsightsEditorSkeleton />}>
        <InsightsEditorLoader />
      </Suspense>
    </div>
  );
}
