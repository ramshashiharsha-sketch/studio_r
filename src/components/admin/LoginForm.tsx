"use client";

import { useActionState, useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { loginAction, type LoginActionState } from "@/app/admin/actions";

interface LoginFormProps {
  isConfigured: boolean;
  unauthorizedNotice?: boolean;
}

const initialState: LoginActionState = { error: null };

export function LoginForm({ isConfigured, unauthorizedNotice = false }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const errorMessage =
    state.error ??
    (unauthorizedNotice
      ? "Access denied. Only authorized Studio R administrators may sign in."
      : null);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {!isConfigured && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-navy/15 bg-navy-tint/80 px-4 py-3 text-sm text-navy-deep"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-navy" />
          <p>
            Supabase environment variables are not set in this workspace yet. Configure{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-navy">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-navy">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            to enable sign-in.
          </p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
          <p>{errorMessage}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-2 block text-xs font-semibold tracking-[0.06em] text-navy-deep uppercase"
        >
          Email Address
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@thestudior.in"
            disabled={isPending}
            className="h-12 w-full rounded-xl border border-grey-border bg-grey-light/50 pr-4 pl-10 text-[0.95rem] text-navy-deep placeholder:text-muted/70 transition-colors focus:border-navy focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 block text-xs font-semibold tracking-[0.06em] text-navy-deep uppercase"
        >
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={isPending}
            className="h-12 w-full rounded-xl border border-grey-border bg-grey-light/50 pr-12 pl-10 text-[0.95rem] text-navy-deep placeholder:text-muted/70 transition-colors focus:border-navy focus:bg-white focus:outline-none disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-navy-tint hover:text-navy"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-navy px-6 text-[0.95rem] font-semibold text-white shadow-[0_12px_28px_-14px_rgba(8,41,91,0.55)] transition-all duration-300 hover:bg-navy-hover disabled:pointer-events-none disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Signing in...</span>
          </>
        ) : (
          <>
            <span>Sign In to Admin</span>
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </form>
  );
}
