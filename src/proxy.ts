import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { isAuthorizedAdmin } from "@/lib/supabase/admin";

function redirectTo(request: NextRequest, pathname: string, searchParams?: Record<string, string>) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  if (searchParams) {
    Object.entries(searchParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }
  return NextResponse.redirect(url);
}

/**
 * Next.js 16 Proxy guard for `/admin` routes.
 * Refreshes Supabase Auth cookies and enforces admin-only access before rendering.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === "/admin/login";
  const isAdminRoot = pathname === "/admin";

  const config = getSupabaseConfig();
  if (!config) {
    if (isLoginRoute) {
      return NextResponse.next();
    }
    return redirectTo(request, "/admin/login");
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const authorized = isAuthorizedAdmin(user);

  if (isLoginRoute) {
    if (authorized) {
      return redirectTo(request, "/admin/dashboard");
    }
    return response;
  }

  if (isAdminRoot) {
    return redirectTo(request, authorized ? "/admin/dashboard" : "/admin/login");
  }

  if (!authorized) {
    return redirectTo(
      request,
      "/admin/login",
      user ? { error: "unauthorized" } : undefined,
    );
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
