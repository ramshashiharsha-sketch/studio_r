"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Building2,
  ExternalLink,
  Home,
  Info,
  Layers,
  LogOut,
  Mail,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { BrandSeal } from "@/components/ui/Logo";
import { logoutAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", href: "/admin/dashboard", icon: Home, exact: true },
  { label: "Services", href: "/admin/dashboard/services", icon: Layers },
  { label: "Projects", href: "/admin/dashboard/projects", icon: Building2 },
  { label: "About", href: "/admin/dashboard/about", icon: Info },
  { label: "Insights", href: "/admin/dashboard/insights", icon: BookOpen },
  { label: "Contact", href: "/admin/dashboard/contact", icon: Mail },
  { label: "Settings", href: "/admin/dashboard/settings", icon: Settings },
];

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close mobile drawer on navigation
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const currentSection =
    navItems.find((item) => isActive(item.href, item.exact))?.label ?? "Dashboard";

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-deep text-white">
      <div className="flex items-center justify-between border-b border-white/12 px-5 py-5">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <BrandSeal tone="light" className="size-10" />
          <div>
            <p className="font-serif text-base tracking-wide text-white">THE STUDIO R</p>
            <p className="text-[0.65rem] font-semibold tracking-[0.2em] text-slate-light uppercase">
              Admin Console
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-slate-light hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="size-5" />
        </button>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white text-navy-deep shadow-xs font-semibold"
                  : "text-slate-light hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/12 p-4">
        <div className="mb-3 rounded-xl bg-white/[0.06] px-3.5 py-2.5">
          <p className="text-[0.68rem] font-semibold tracking-[0.08em] text-slate-light uppercase">
            Signed in as
          </p>
          <p className="mt-0.5 truncate text-xs font-medium text-white">{userEmail}</p>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-navy-deep"
          >
            <LogOut className="size-4" />
            <span>Sign Out</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-grey-light text-text">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block lg:w-72">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-deep/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex min-h-screen flex-col lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-grey-border bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-grey-border bg-white text-navy-deep hover:bg-navy-tint lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div>
              <p className="text-[0.68rem] font-semibold tracking-[0.08em] text-muted uppercase">
                The Studio R
              </p>
              <h1 className="font-serif text-lg leading-tight text-navy-deep">{currentSection}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-grey-border bg-white px-3 py-2 text-xs font-semibold text-navy-deep transition-colors hover:border-navy/30 hover:bg-navy-tint/60"
            >
              <span>View Site</span>
              <ExternalLink className="size-3.5" />
            </Link>
            <form action={logoutAction} className="hidden sm:block">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-hover"
              >
                <LogOut className="size-3.5" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
