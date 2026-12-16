import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandSeal } from "@/components/ui/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

async function LoginFormContainer({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const isConfigured = getSupabaseConfig() !== null;
  const unauthorizedNotice = params.error === "unauthorized";

  return <LoginForm isConfigured={isConfigured} unauthorizedNotice={unauthorizedNotice} />;
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-grey-light blueprint-grid px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-grey-border bg-white/90 px-3.5 py-2 text-xs font-semibold text-navy-deep shadow-xs backdrop-blur transition-colors hover:border-navy/30 hover:bg-navy-tint/60"
        >
          <ArrowLeft className="size-3.5" />
          Back to Website
        </Link>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <ShieldCheck className="size-3.5 text-navy" />
          Restricted Studio Access
        </span>
      </div>

      <div className="mx-auto my-8 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-grey-border bg-white shadow-[0_28px_64px_-32px_rgba(6,28,64,0.28)] lg:grid-cols-12">
        {/* Left architectural brand panel */}
        <div className="relative flex flex-col justify-between bg-navy-deep p-8 text-white sm:p-10 lg:col-span-5">
          <div>
            <div className="flex items-center gap-3.5">
              <BrandSeal tone="light" className="size-12" />
              <div>
                <p className="font-serif text-lg tracking-wide text-white">THE STUDIO R</p>
                <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-slate-light uppercase">
                  Home Interiors
                </p>
              </div>
            </div>

            <div className="mt-10">
              <p className="eyebrow text-slate-light uppercase">Studio Administration</p>
              <h1 className="mt-3 font-serif text-3xl leading-tight text-white sm:text-4xl">
                Curate spaces, projects &amp; insights.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-light">
                Sign in with your authorized Studio R administrator credentials to manage services,
                residential portfolios, editorial insights, and client enquiries.
              </p>
            </div>
          </div>

          <div className="mt-10 border-t border-white/15 pt-6 text-xs text-slate-light">
            Private workspace. Public registration is disabled.
          </div>
        </div>

        {/* Right sign-in panel */}
        <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mb-8">
            <p className="eyebrow text-navy uppercase">Administrator Sign In</p>
            <h2 className="mt-2 font-serif text-2xl text-navy-deep sm:text-3xl">
              Welcome back
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Enter your Studio R admin email and password to continue.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="space-y-4">
                <div className="h-12 animate-pulse rounded-xl bg-grey-light" />
                <div className="h-12 animate-pulse rounded-xl bg-grey-light" />
                <div className="h-12 animate-pulse rounded-xl bg-navy-tint" />
              </div>
            }
          >
            <LoginFormContainer searchParams={searchParams} />
          </Suspense>
        </div>
      </div>

      <p className="text-center text-xs text-muted">
        &copy; The Studio R — Home Interiors. Authorized personnel only.
      </p>
    </div>
  );
}
