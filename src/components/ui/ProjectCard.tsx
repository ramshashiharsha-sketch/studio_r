import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Project } from "@/types";
import { getSector } from "@/data/sectors";
import { cn } from "@/lib/utils";

export function ProjectCard({
  project: p,
  aspect = "aspect-[4/3]",
  index,
  tone = "light",
}: {
  project: Project;
  aspect?: string;
  index?: number;
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";
  const sectorTitle = getSector(p.category)?.title ?? p.category;
  const num = index !== undefined ? String(index + 1).padStart(2, "0") : null;

  return (
    <Link href={`/projects/${p.slug}`} data-cursor="View" className="group block">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl",
          isDark ? "bg-navy-deep" : "bg-grey-light",
          aspect,
        )}
      >
        {p.cover && (
          <Image
            src={p.cover}
            alt={`${p.title} — ${p.sample ? "illustrative interior concept" : "interior photography"}`}
            fill
            sizes="(min-width:1024px) 42vw, (min-width:640px) 50vw, 100vw"
            className="grade object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
          />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-xl border border-white/0 transition-colors duration-500 group-hover:border-white/45"
        />
        {p.sample && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-white/20 bg-navy-deep/85 px-2.5 py-1 text-[0.68rem] font-medium text-white backdrop-blur-sm">
            Sample study
          </span>
        )}
      </div>

      <div
        className={cn(
          "mt-4 flex items-start justify-between gap-4 border-t pt-3.5 transition-colors duration-300",
          isDark
            ? "border-white/15 group-hover:border-white/60"
            : "border-grey-border group-hover:border-navy",
        )}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[0.75rem] font-semibold">
            {num && <span className={cn("font-mono", isDark ? "text-slate-light" : "text-navy")}>{num}</span>}
            {num && <span className={isDark ? "text-white/30" : "text-navy/25"}>·</span>}
            <span className={isDark ? "text-white" : "text-navy"}>{sectorTitle}</span>
            <span className={isDark ? "text-white/30" : "text-navy/25"}>·</span>
            <span className={cn("inline-flex items-center gap-1 font-medium", isDark ? "text-slate-light" : "text-muted")}>
              <MapPin className="size-3" />
              {p.location}
            </span>
          </div>
          <h3
            className={cn(
              "mt-2 font-serif text-[clamp(1.45rem,2.1vw,1.9rem)] leading-[1.15] font-normal transition-colors duration-300",
              isDark ? "text-white group-hover:text-slate-light" : "text-navy-deep group-hover:text-navy",
            )}
          >
            {p.title}
          </h3>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            "mt-1 flex size-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-300",
            isDark
              ? "border-white/25 text-white group-hover:border-white group-hover:bg-white group-hover:text-navy"
              : "border-navy/20 text-navy group-hover:border-navy group-hover:bg-navy group-hover:text-white",
          )}
        >
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
