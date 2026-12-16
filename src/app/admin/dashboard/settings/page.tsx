import { AdminSectionHeader } from "@/components/admin/AdminSectionHeader";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default function AdminSettingsPage() {
  const isConfigured = getSupabaseConfig() !== null;

  return (
    <div className="mx-auto max-w-4xl">
      <AdminSectionHeader
        eyebrow="Settings"
        title="Authentication & Access"
        description="Security posture and Supabase authentication status for the Studio R admin console."
      />

      <div className="space-y-4">
        <div className="rounded-2xl border border-grey-border bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl text-navy-deep">Supabase Connection</h3>
              <p className="mt-1 text-sm text-muted">
                Session validation uses server-side <code className="text-xs">supabase.auth.getUser()</code>.
              </p>
            </div>
            <span className="inline-flex rounded-full bg-navy-tint px-3 py-1 text-xs font-semibold text-navy">
              {isConfigured ? "Connected" : "Not Configured"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-grey-border bg-white p-6">
          <h3 className="font-serif text-xl text-navy-deep">Admin Authorization Policy</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
            <li>Public registration is disabled.</li>
            <li>
              Access requires <code className="text-xs">app_metadata.role === &quot;admin&quot;</code> or an
              email in the server-only <code className="text-xs">ADMIN_EMAILS</code> allowlist.
            </li>
            <li>All <code className="text-xs">/admin/*</code> routes are protected by Next.js Proxy and server-side layout checks.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
