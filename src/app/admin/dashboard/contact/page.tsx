import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminSectionHeader";
import { ContactEditor } from "@/components/admin/ContactEditor";
import { getContactContentForAdmin } from "@/lib/contact-content-server";

function ContactEditorSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="h-44 animate-pulse rounded-2xl border border-grey-border bg-white"
        />
      ))}
    </div>
  );
}

async function ContactEditorLoader() {
  const { content, tableReady, errorMessage } = await getContactContentForAdmin();

  return (
    <ContactEditor
      initialContent={content}
      tableReady={tableReady}
      errorMessage={errorMessage}
    />
  );
}

export default function AdminContactPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminSectionHeader
        eyebrow="Contact"
        title="Studio Contact Content & Photos"
        description="Edit Contact page headings, email, phone, WhatsApp, hours, address, and optional hero/studio photos. Changes are saved to Supabase and reflected live on the public Contact page."
        publicHref="/contact"
        publicLabel="View Public Contact"
      />

      <Suspense fallback={<ContactEditorSkeleton />}>
        <ContactEditorLoader />
      </Suspense>
    </div>
  );
}
