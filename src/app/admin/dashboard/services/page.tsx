import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminSectionHeader";
import { ServicesEditor } from "@/components/admin/ServicesEditor";
import { getServicesForAdmin } from "@/lib/services-content-server";

function ServicesEditorSkeleton() {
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

async function ServicesEditorLoader() {
  const { services, tableReady, errorMessage } = await getServicesForAdmin();

  return (
    <ServicesEditor
      initialServices={services}
      tableReady={tableReady}
      errorMessage={errorMessage}
    />
  );
}

export default function AdminServicesPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminSectionHeader
        eyebrow="Services"
        title="Interior Services Content & Photos"
        description="Edit service titles, descriptions, capabilities, deliverables, delivery notes, and photos. Changes are saved to Supabase and reflected live on the public Services pages."
        publicHref="/services"
        publicLabel="View Public Services"
      />

      <Suspense fallback={<ServicesEditorSkeleton />}>
        <ServicesEditorLoader />
      </Suspense>
    </div>
  );
}
