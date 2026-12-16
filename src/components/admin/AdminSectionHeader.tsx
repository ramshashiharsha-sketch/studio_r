import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function AdminSectionHeader({
  eyebrow,
  title,
  description,
  publicHref,
  publicLabel = "Open Public Page",
}: {
  eyebrow: string;
  title: string;
  description: string;
  publicHref?: string;
  publicLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-grey-border pb-6 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow text-navy uppercase">{eyebrow}</p>
        <h2 className="mt-1.5 font-serif text-2xl text-navy-deep sm:text-3xl">{title}</h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>
      </div>
      {publicHref && (
        <Link
          href={publicHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-grey-border bg-white px-4 py-2.5 text-xs font-semibold text-navy-deep transition-colors hover:border-navy/30 hover:bg-navy-tint/60"
        >
          <span>{publicLabel}</span>
          <ArrowUpRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}
