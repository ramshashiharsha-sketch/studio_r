import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatDate, insights } from "@/data/content";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import type { Insight } from "@/types";
import { cn } from "@/lib/utils";

export function InsightCard({ post, large = false }: { post: Insight; large?: boolean }) {
  if (large) {
    return (
      <Link
        href={`/insights/${post.slug}`}
        data-cursor="Read"
        className="group grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-grey-light lg:col-span-7">
          {post.image && (
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(min-width:1024px) 58vw, 100vw"
              className="grade object-cover transition-transform duration-[1100ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
            />
          )}
          <span className="pointer-events-none absolute top-4 left-4 rounded-lg border border-white/25 bg-navy-deep/85 px-3 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-sm">
            Featured Essay
          </span>
        </div>

        <div className="flex flex-col lg:col-span-5">
          <p className="flex flex-wrap items-center gap-x-3 text-xs font-medium text-muted">
            <span className="font-semibold text-navy">{post.category}</span>
            <span className="h-px w-4 bg-grey-border" aria-hidden="true" />
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span className="h-px w-4 bg-grey-border" aria-hidden="true" />
            <span>{post.readTime}</span>
          </p>
          <h3 className="mt-4 font-serif text-[clamp(1.85rem,3vw,2.75rem)] leading-[1.08] font-normal text-navy-deep transition-colors duration-300 group-hover:text-navy">
            {post.title}
          </h3>
          <p className="mt-4 text-[0.98rem] leading-relaxed text-text">{post.excerpt}</p>
          <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-navy transition-colors group-hover:text-navy-deep">
            Read Essay
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/insights/${post.slug}`} data-cursor="Read" className="group flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-grey-light">
        {post.image && (
          <Image
            src={post.image}
            alt={post.title}
            fill
            sizes="(min-width:1024px) 42vw, 100vw"
            className="grade object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
          />
        )}
      </div>
      <div
        className={cn(
          "mt-5 flex flex-1 flex-col border-t border-grey-border pt-4 transition-colors duration-300 group-hover:border-navy",
        )}
      >
        <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-muted">
          <span className="font-semibold text-navy">{post.category}</span>
          <span>·</span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span>·</span>
          <span>{post.readTime}</span>
        </p>
        <h3 className="mt-2.5 font-serif text-[clamp(1.4rem,2vw,1.8rem)] leading-[1.15] font-normal text-navy-deep transition-colors group-hover:text-navy">
          {post.title}
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-navy transition-colors group-hover:text-navy-deep">
          Read essay
          <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function Insights() {
  return (
    <section className="bg-grey-light py-20 lg:py-28" aria-labelledby="insights-title">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 border-b border-grey-border pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <ChapterEyebrow index="↗" label="Insights" />
            <h2 id="insights-title" className="type-lg mt-4 text-navy-deep">
              Notes from the Studio
            </h2>
          </div>
          <EditorialLink href="/insights" tone="dark">
            All articles
          </EditorialLink>
        </div>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {insights.map((p) => (
            <InsightCard key={p.slug} post={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
