import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s — Admin | The Studio R",
  },
  robots: { index: false, follow: false },
};

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-grey-light">
      <div className="hidden w-72 bg-navy-deep lg:block" />
      <div className="flex-1 p-6 lg:p-8">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-white" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function AuthenticatedDashboardShell({ children }: { children: React.ReactNode }) {
  await connection();
  const { user } = await requireAdmin();
  return <AdminShell userEmail={user.email ?? "Administrator"}>{children}</AdminShell>;
}

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AuthenticatedDashboardShell>{children}</AuthenticatedDashboardShell>
    </Suspense>
  );
}
