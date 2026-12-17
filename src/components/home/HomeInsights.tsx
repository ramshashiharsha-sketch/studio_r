"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatDate, insights } from "@/data/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, ClipFrame, EditorialLink } from "@/components/home/EditorialPrimitives";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import { DEFAULT_HOME_CONTENT, type InsightsContent } from "@/lib/home-content";
import { cn } from "@/lib/utils";

export function HomeInsights({
  content = DEFAULT_HOME_CONTENT.insights,
}: {
  content?: InsightsContent;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [mobileActive, setMobileActive] = useState(0);
  const staticBySlug = new Map(insights.map((post) => [post.slug, post]));
  const displayInsights =
    content.items.length > 0
      ? content.items.map((item) => ({
          ...(staticBySlug.get(item.slug) ?? {
            category: "Studio Notes",
            date: new Date().toISOString().slice(0, 10),
            readTime: "4 min read",
            body: [],
          }),
          ...item,
        }))
      : insights;
  const [featured, ...supporting] = displayInsights;

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.from("[data-insight-fade]", {
          y: 24,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  if (!featured) return null;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="insights-heading"
      className="relative bg-navy-tint py-24 text-text lg:py-36"
    >
      <div className="wrap">
        {/* Magazine Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-grey-border pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <ChapterEyebrow index="06" label="Insights & Notes" />
            <RevealText
              as="h2"
              className="mt-6 font-serif text-[clamp(2rem,3.9vw,3.45rem)] leading-[1.03] font-normal tracking-[-0.015em] text-navy-deep"
            >
              <span id="insights-heading">
                {content.heading === DEFAULT_HOME_CONTENT.insights.heading ? (
                  <>
                    Perspective from{" "}
                    <span className="italic font-normal text-navy">the Studio.</span>
                  </>
                ) : (
                  content.heading
                )}
              </span>
            </RevealText>
          </div>
          <EditorialLink href="/insights" tone="dark">
            Explore All Insights
          </EditorialLink>
        </div>

        {/* Desktop Asymmetric Editorial Grid */}
        <div className="mt-16 hidden gap-14 lg:grid lg:grid-cols-12">
          {/* Lead Featured Article */}
          <article className="group lg:col-span-7">
            <Link href={`/insights/${featured.slug}`} data-cursor="Read" className="block">
              {featured.image ? (
                <ClipFrame
                  src={featured.image}
                  alt={featured.title}
                  className="aspect-[16/10] w-full"
                  imgClassName="transition-transform duration-[1100ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                  from="bottom"
                  parallax={10}
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  badge="Featured Essay"
                />
              ) : (
                <div className="aspect-[16/10] w-full rounded-2xl bg-white" />
              )}

              <div data-insight-fade className="mt-7">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted">
                  <span className="font-semibold text-navy">{featured.category}</span>
                  <span className="h-px w-5 bg-grey-border" aria-hidden="true" />
                  <time dateTime={featured.date}>{formatDate(featured.date)}</time>
                  <span className="h-px w-5 bg-grey-border" aria-hidden="true" />
                  <span>{featured.readTime}</span>
                </div>

                <h3 className="mt-4 font-serif text-[clamp(1.9rem,3vw,2.85rem)] leading-[1.08] font-normal text-navy-deep transition-colors duration-300 group-hover:text-navy">
                  {featured.title}
                </h3>

                <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-text">
                  {featured.excerpt}
                </p>

                <span className="mt-6 inline-flex items-center gap-3 text-xs font-semibold tracking-[0.06em] text-navy transition-colors duration-300 group-hover:text-navy-deep">
                  <span className="relative">
                    Read Article
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-100 bg-navy/30 transition-transform duration-500 ease-[var(--ease-architect)] group-hover:bg-navy"
                    />
                  </span>
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </span>
              </div>
            </Link>
          </article>

          {/* Supporting Articles Column */}
          <div className="flex flex-col divide-y divide-grey-border border-t border-b border-grey-border lg:col-span-5 lg:border-t-0">
            {supporting.map((post, idx) => (
              <article key={post.slug} className="group py-8 first:pt-0 last:pb-0 lg:py-9">
                <Link
                  href={`/insights/${post.slug}`}
                  data-cursor="Read"
                  className="grid items-start gap-6 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    {post.image ? (
                      <ClipFrame
                        src={post.image}
                        alt={post.title}
                        className="aspect-[4/3] w-full"
                        imgClassName="transition-transform duration-[1000ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
                        from={idx % 2 === 0 ? "right" : "left"}
                        parallax={6}
                        sizes="(min-width: 1024px) 18vw, (min-width: 640px) 40vw, 100vw"
                      />
                    ) : (
                      <div className="aspect-[4/3] w-full rounded-2xl bg-white" />
                    )}
                  </div>

                  <div data-insight-fade className="flex flex-col sm:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
                      <span className="font-semibold text-navy">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3 className="mt-2.5 font-serif text-2xl leading-[1.15] font-normal text-navy-deep transition-colors duration-300 group-hover:text-navy">
                      {post.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      {post.excerpt}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-navy transition-colors group-hover:text-navy-deep">
                      Read essay
                      <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}

            <div data-insight-fade className="pt-8">
              <p className="text-xs font-semibold tracking-[0.06em] text-navy">
                Studio Journal
              </p>
              <p className="mt-2 font-serif text-xl leading-snug text-navy-deep">
                {content.journalDescription}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Article Gallery */}
      <div className="mt-10 lg:hidden">
        <MobileSnapSlider
          label="Studio insights"
          count={displayInsights.length}
          tone="light"
          nextLabels={displayInsights.map((p) => p.title)}
          swipeCue="Swipe articles"
          continuous
          speed={34}
          onActiveChange={setMobileActive}
        >
          {displayInsights.map((post, idx) => {
            const isActive = idx === mobileActive;
            return (
              <article
                key={post.slug}
                className={cn(
                  "w-[84vw] max-w-[440px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-white transition-[transform,opacity,border-color] duration-500 ease-[var(--ease-out-soft)] sm:w-[64vw]",
                  isActive ? "scale-100 border-navy/30 opacity-100" : "scale-[0.97] border-grey-border opacity-85",
                )}
              >
                <Link href={`/insights/${post.slug}`} className="group flex h-full flex-col">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-grey-light">
                    {post.image && (
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        sizes="86vw"
                        className={cn(
                          "grade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]",
                          isActive ? "scale-100" : "scale-[1.04]",
                        )}
                      />
                    )}
                    {idx === 0 && (
                      <span className="absolute bottom-3 left-3 rounded-lg border border-white/25 bg-navy-deep/85 px-2.5 py-1 text-[0.68rem] font-medium text-white backdrop-blur-sm">
                        Featured Essay
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
                      <span className="font-semibold text-navy">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3 className="mt-3 font-serif text-2xl leading-[1.15] font-normal text-navy-deep">
                      {post.title}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-text">
                      {post.excerpt}
                    </p>

                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-navy">
                      Read Article
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </MobileSnapSlider>
      </div>
    </section>
  );
}
