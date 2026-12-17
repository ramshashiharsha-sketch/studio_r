"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { projects } from "@/data/projects";
import { getSector } from "@/data/sectors";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import { DEFAULT_HOME_CONTENT, type ProjectsContent } from "@/lib/home-content";
import { cn } from "@/lib/utils";

export function HomeProjects({
  content = DEFAULT_HOME_CONTENT.projects,
  sectorsList = DEFAULT_HOME_CONTENT.sectors.items,
}: {
  content?: ProjectsContent;
  sectorsList?: { slug: string; title: string }[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileActive, setMobileActive] = useState(0);
  const reducedMotion = useReducedMotion();

  const staticBySlug = new Map(projects.map((project) => [project.slug, project]));
  const sectorTitleBySlug = new Map(sectorsList.map((s) => [s.slug, s.title]));
  const resolveSectorTitle = (slug: string) => sectorTitleBySlug.get(slug) ?? getSector(slug)?.title;
  const displayProjects =
    content.items.length > 0
      ? content.items.map((item) => ({
          ...(staticBySlug.get(item.slug) ?? {
            category: "residential-spaces" as const,
            location: "",
            year: "",
            area: "",
            sample: false,
            description: item.summary,
            scope: [],
            approach: "",
            execution: "",
            challenges: "",
            gallery: [],
          }),
          ...item,
        }))
      : projects;

  const total = displayProjects.length;
  const hasSampleOnly = displayProjects.every((p) => p.sample);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current || !trackRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const section = sectionRef.current;
        const track = trackRef.current;
        if (!section || !track) return;

        const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 64);

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${Math.max(getDistance(), window.innerHeight * 1.4)}`,
            pin: true,
            scrub: 0.85,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress})`;
              }
              const idx = Math.min(total - 1, Math.floor(self.progress * total));
              setActiveIndex(idx);
            },
          },
        });

        const imgs = gsap.utils.toArray<HTMLElement>("[data-project-parallax]", track);
        imgs.forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -5 },
            {
              xPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: img,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });

        requestAnimationFrame(() => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [total] },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative overflow-x-clip bg-navy text-white"
    >
      {/* Desktop Pinned Horizontal Stage */}
      <div
        className={cn(
          reducedMotion ? "hidden" : "hidden min-h-svh flex-col justify-between pt-24 pb-10 lg:flex",
        )}
      >
        {/* Top Editorial Bar */}
        <div className="wrap flex items-end justify-between gap-8">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <ChapterEyebrow index="04" label="Selected Project Gallery" tone="light" />
              {hasSampleOnly && (
                <span className="rounded-md border border-white/25 bg-navy-deep/55 px-2.5 py-0.5 text-[0.7rem] font-medium text-slate-light">
                  Illustrative Studies · Sample Portfolio
                </span>
              )}
            </div>
            <RevealText
              as="h2"
              className="mt-4 font-serif text-[clamp(2rem,3.6vw,3.35rem)] leading-[1.04] font-normal tracking-[-0.015em] text-white"
            >
              <span id="projects-heading">
                {content.heading === DEFAULT_HOME_CONTENT.projects.heading ? (
                  <>
                    Interior{" "}
                    <span className="italic font-normal text-slate-light">Portfolio.</span>
                  </>
                ) : (
                  content.heading
                )}
              </span>
            </RevealText>
          </div>

          <div className="flex items-center gap-8">
            <div className="text-right">
              <p className="font-mono text-xs text-slate-light">Plate index</p>
              <p className="mt-1 font-serif text-2xl text-white">
                {String(activeIndex + 1).padStart(2, "0")}{" "}
                <span className="text-white/45">/ {String(total).padStart(2, "0")}</span>
              </p>
            </div>
            <EditorialLink href="/projects" tone="light">
              View All Projects
            </EditorialLink>
          </div>
        </div>

        {/* Horizontal Gallery Track */}
        <div className="mt-6 flex items-center overflow-hidden">
          <div
            ref={trackRef}
            className="flex items-stretch gap-8 pl-[max(2.5rem,calc((100vw-82rem)/2+2.5rem))] pr-16 will-change-transform"
          >
            {displayProjects.map((project, idx) => {
              const sectorTitle = resolveSectorTitle(project.category) ?? project.category;
              const num = String(idx + 1).padStart(2, "0");

              return (
                <article
                  key={project.slug}
                  className="group relative h-[56vh] min-h-[400px] max-h-[580px] w-[62vw] max-w-[860px] shrink-0 overflow-hidden rounded-[20px] border border-white/15 bg-navy-deep"
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    data-cursor="View"
                    className="relative block h-full w-full focus-visible:outline-offset-[-4px]"
                  >
                    <div
                      data-project-parallax
                      className="absolute inset-y-0 -inset-x-[7%] will-change-transform"
                    >
                      {project.cover && (
                        <Image
                          src={project.cover}
                          alt={`${project.title} — ${project.sample ? "illustrative interior concept" : "interior photography"}`}
                          fill
                          sizes="65vw"
                          className="grade object-cover transition-transform duration-[1100ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                        />
                      )}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/30 to-navy-deep/20 transition-opacity duration-500 group-hover:from-navy-deep group-hover:via-navy-deep/45" />

                    {/* Top Plate Metadata */}
                    <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-6">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-white">{num}</span>
                        <span className="h-px w-6 bg-white/40" aria-hidden="true" />
                        <span className="text-xs font-semibold text-slate-light">{sectorTitle}</span>
                      </div>

                      {project.sample && (
                        <span className="rounded-lg border border-white/25 bg-navy-deep/75 px-2.5 py-1 text-[0.68rem] font-medium text-slate-light backdrop-blur-sm">
                          Sample study
                        </span>
                      )}
                    </div>

                    {/* Bottom Information + Hover Scope Reveal */}
                    <div className="absolute inset-x-0 bottom-0 z-10 p-7">
                      <div className="flex items-end justify-between gap-6">
                        <div className="max-w-xl">
                          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-light">
                            <MapPin className="size-3.5 text-white/80" />
                            {project.location}
                          </p>
                          <h3 className="mt-2 font-serif text-[clamp(2rem,3vw,2.9rem)] leading-[1.05] font-normal text-white">
                            {project.title}
                          </h3>
                        </div>

                        <span
                          aria-hidden="true"
                          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-navy-deep/60 text-white transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-navy"
                        >
                          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>

                      <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-[var(--ease-out-soft)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                        <div className="overflow-hidden">
                          <div className="mt-4 border-t border-white/15 pt-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                            <p className="text-sm text-white/85">{project.summary}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="mr-1 text-xs font-semibold text-slate-light">
                                Scope:
                              </span>
                              {project.scope.map((item) => (
                                <span
                                  key={item}
                                  className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs text-white"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}

            {/* End-cap Portfolio Gateway Plate */}
            <Link
              href="/projects"
              data-cursor="Explore"
              className="group flex h-[56vh] min-h-[400px] max-h-[580px] w-[34vw] max-w-[440px] shrink-0 flex-col justify-between rounded-[20px] border border-white/20 bg-navy-deep p-10 transition-colors duration-500 hover:border-white/50 hover:bg-navy-deep/90"
            >
              <span className="font-mono text-xs text-slate-light">
                Archive · {String(total).padStart(2, "0")} Studies
              </span>
              <div>
                <p className="font-serif text-4xl leading-tight text-white">
                  {content.endCardHeading}
                </p>
                <p className="mt-3 text-sm text-slate-light">
                  {content.endCardDescription}
                </p>
              </div>
              <span className="inline-flex items-center gap-3 text-xs font-semibold tracking-[0.06em] text-white group-hover:text-slate-light">
                View All Projects
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom Scroll Progress Rail */}
        <div className="wrap">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-slate-light">
              Scroll horizontally
            </span>
            <div className="relative h-px flex-1 bg-white/20">
              <div
                ref={progressBarRef}
                className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tablet, Mobile & Reduced-Motion Horizontal Snap Carousel */}
      <div className={cn("py-20", !reducedMotion && "lg:hidden")}>
        <div className="wrap">
          <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <ChapterEyebrow index="04" label="Selected Project Gallery" tone="light" />
              <h2 className="mt-5 font-serif text-[clamp(2.2rem,7vw,3.2rem)] leading-[1.05] font-normal text-white">
                {content.heading}
              </h2>
              {hasSampleOnly && (
                <p className="mt-3 text-xs text-slate-light">
                  Illustrative Design Studies · Sample Portfolio
                </p>
              )}
            </div>
            <EditorialLink href="/projects" tone="light">
              View All Projects
            </EditorialLink>
          </div>
        </div>

        <MobileSnapSlider
          label="Interior portfolio"
          count={total}
          tone="dark"
          nextLabels={displayProjects.map((p) => p.title)}
          swipeCue="Swipe projects"
          onActiveChange={setMobileActive}
          className="mt-8"
        >
          {displayProjects.map((project, idx) => {
            const sectorTitle = resolveSectorTitle(project.category) ?? project.category;
            const isActive = idx === mobileActive;
            return (
              <article
                key={project.slug}
                className={cn(
                  "w-[82vw] max-w-[460px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-navy-deep transition-[transform,opacity,border-color] duration-500 ease-[var(--ease-out-soft)] sm:w-[68vw]",
                  isActive
                    ? "scale-100 border-white/30 opacity-100"
                    : "scale-[0.97] border-white/12 opacity-80",
                )}
              >
                <Link href={`/projects/${project.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {project.cover && (
                      <Image
                        src={project.cover}
                        alt={project.title}
                        fill
                        sizes="84vw"
                        className={cn(
                          "grade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]",
                          isActive ? "scale-100" : "scale-[1.04]",
                        )}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/20 to-navy-deep/20" />
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <span className="font-mono text-xs text-white">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded-lg bg-navy-deep/80 px-2.5 py-0.5 text-[0.7rem] font-semibold text-white backdrop-blur-sm">
                        {sectorTitle}
                      </span>
                    </div>
                    {project.sample && (
                      <span className="absolute top-4 right-4 rounded-lg border border-white/25 bg-navy-deep/80 px-2 py-0.5 text-[0.65rem] text-slate-light backdrop-blur-sm">
                        Sample study
                      </span>
                    )}
                  </div>
                  <div className="p-5 sm:p-6">
                    <p className="inline-flex items-center gap-1.5 text-xs text-slate-light">
                      <MapPin className="size-3 text-white/80" />
                      {project.location}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl leading-tight text-white">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-light">
                      {project.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.scope.slice(0, 3).map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-white/15 px-2 py-0.5 text-[0.7rem] text-white/85"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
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
