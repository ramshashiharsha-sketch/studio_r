import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "outline" | "light";

const styles: Record<Variant, string> = {
  primary: "bg-navy text-white hover:bg-navy-hover shadow-[0_12px_28px_-14px_rgba(8,41,91,0.55)]",
  accent: "bg-navy-deep text-white hover:bg-navy shadow-[0_12px_28px_-14px_rgba(6,28,64,0.55)]",
  outline: "border border-navy/25 bg-white text-navy-deep hover:border-navy hover:bg-navy-tint/50",
  light: "bg-white text-navy hover:bg-navy-tint shadow-[0_12px_28px_-14px_rgba(8,41,91,0.35)]",
};

interface Props {
  href?: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  icon?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
}

/** Refined architectural call-to-action button. */
export function Button({
  href,
  children,
  variant = "primary",
  className,
  icon = true,
  type = "button",
  onClick,
  disabled,
}: Props) {
  const cls = cn(
    "group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-[0.94rem] font-semibold transition-all duration-300",
    "disabled:pointer-events-none disabled:opacity-50",
    styles[variant],
    className,
  );
  const inner = (
    <>
      <span>{children}</span>
      {icon && (
        <ArrowRight
          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
          strokeWidth={2}
        />
      )}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {inner}
    </button>
  );
}

/** Inline editorial text link with kinetic arrow. */
export function TextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 font-semibold text-navy hover:text-navy-deep",
        className,
      )}
    >
      <span className="underline decoration-navy/30 underline-offset-4 transition-colors group-hover:decoration-navy-deep">
        {children}
      </span>
      <ArrowRight
        className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
        strokeWidth={2}
      />
    </Link>
  );
}
