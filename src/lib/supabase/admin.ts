import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./server";

/**
 * Server-side admin authorization check. Fails closed unless the user has
 * `app_metadata.role === "admin"` or matches the server-only `ADMIN_EMAILS` list.
 */
export function isAuthorizedAdmin(user: User | null | undefined): boolean {
  if (!user) {
    return false;
  }

  const role = user.app_metadata?.role;
  if (typeof role === "string" && role.toLowerCase() === "admin") {
    return true;
  }

  const rawAllowlist = process.env.ADMIN_EMAILS;
  if (rawAllowlist && user.email) {
    const allowed = rawAllowlist
      .split(",")
      .map((entry) => entry.trim().replace(/^["']|["']$/g, "").toLowerCase())
      .filter(Boolean);
    if (allowed.includes(user.email.toLowerCase())) {
      return true;
    }
  }

  return false;
}

/**
 * Verifies the active Supabase session on the server and enforces admin access.
 * Redirects to `/admin/login` if unauthenticated or unauthorized.
 */
export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/admin/login");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAuthorizedAdmin(user)) {
    redirect("/admin/login");
  }

  return { user, supabase };
}
