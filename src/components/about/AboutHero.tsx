"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowDown, ChevronRight } from "lucide-react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ChapterEyebrow } from "@/components/home/EditorialPrimitives";
import { DEFAULT_ABOUT_CONTENT, type AboutHeroContent } from "@/lib/about-content";

/**
 * Chapter 01 — Opening Statement.
 */
export function AboutHero({
  content = DEFAULT_ABOUT_CONTENT.hero,
}: {
  content?: AboutHeroContent;
}) {
  const headingLines = content.heading.split("\n").filter(Boolean);
  const sectionRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const insetPlateRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const titleEl = titleRef.current;
      if (!section || !titleEl) return;

      if (prefersReducedMotion()) {
        gsap.set(titleEl, { visibility: "visible" });
        gsap.set("[data-hero-fade]", { opacity: 1, y: 0 });
        if (insetPlateRef.current) {
          gsap.set(insetPlateRef.current, { clipPath: "inset(0% 0% 0% 0%)" });
        }
        return;
      }

      let split: SplitText | null = null;
      const mm = gsap.matchMedia();

      const setup = () => {
        mm.add(
          {
            isDesktop: "(min-width: 768px)",
            isMobile: "(max-width: 767px)",
          },
          (context) => {
            const { isMobile } = context.conditions ?? {};

            split = SplitText.create(titleEl, {
              type: "lines",
              mask: "lines",
              linesClass: "split-line",
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: isMobile ? 55 : 105,
                  opacity: 0,
                  duration: isMobile ? 0.65 : 1.1,
                  stagger: isMobile ? 0.06 : 0.1,
                  ease: isMobile ? "power3.out" : "power4.out",
                  delay: isMobile ? 0.06 : 0.12,
                });
              },
            });
            gsap.set(titleEl, { visibility: "visible" });

            gsap.from("[data-hero-fade]", {
              y: isMobile ? 16 : 24,
              opacity: 0,
              duration: isMobile ? 0.6 : 0.95,
              stagger: isMobile ? 0.06 : 0.1,
              ease: "power3.out",
              delay: isMobile ? 0.18 : 0.35,
            });

            if (!isMobile) {
              if (insetPlateRef.current) {
                gsap.fromTo(
                  insetPlateRef.current,
                  { y: 24 },
                  {
                    y: -32,
                    ease: "none",
                    scrollTrigger: {
                      trigger: section,
                      start: "top top",
                      end: "bottom top",
                      scrub: true,
                    },
                  },
                );
                gsap.fromTo(
                  insetPlateRef.current,
                  { clipPath: "inset(100% 0% 0% 0%)" },
                  {
                    clipPath: "inset(0% 0% 0% 0%)",
                    duration: 1.4,
                    ease: "expo.inOut",
                    delay: 0.25,
                  },
                );
              }

              if (backdropRef.current) {
                gsap.fromTo(
                  backdropRef.current,
                  { scale: 1.1, yPercent: -2 },
                  {
                    scale: 1,
                    yPercent: 7,
                    ease: "none",
                    scrollTrigger: {
                      trigger: section,
                      start: "top top",
                      end: "bottom top",
                      scrub: true,
                    },
                  },
                );
              }

              gsap.to("[data-hero-cue]", {
                opacity: 0,
                y: 8,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top top",
                  end: "+=220",
                  scrub: true,
                },
              });
            }

            return () => {
              split?.revert();
              split = null;
            };
          },
        );
      };

      if (document.fonts?.status === "loaded") setup();
      else document.fonts.ready.then(setup);

      return () => {
        mm.revert();
        split?.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="about-opening-title"
      className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-navy-deep pt-[4.75rem] text-white"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div ref={backdropRef} className="absolute inset-[-6%] will-change-transform">
          {content.backdropPhoto && (
            <Image
              src={content.backdropPhoto}
              alt="Cantilevered concrete and glass residence at dusk — visualisation"
              fill
              preload
              fetchPriority="high"
              sizes="100vw"
              className="object-cover opacity-50"
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-navy-deep/35" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-navy-deep/75 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-navy-deep via-navy-deep/45 to-transparent" />
      </div>

      {/* Top Breadcrumb & Datum */}
      <div className="wrap relative z-10 pt-8 lg:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-light">
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight className="size-3.5 text-white/50" aria-hidden="true" />
            <span className="font-semibold text-white" aria-current="page">
              About
            </span>
          </nav>

          <ChapterEyebrow index="01" label="The Studio R · India" tone="light" />

          <span className="hidden text-xs font-medium text-slate-light md:inline">
            Home Interiors &amp; Bespoke Joinery
          </span>
        </div>
      </div>

      {/* Main Asymmetric Composition */}
      <div className="wrap relative z-10 my-auto py-14 lg:py-20">
        <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <p
              data-hero-fade
              className="mb-6 font-mono text-xs font-semibold tracking-[0.08em] text-slate-light"
            >
              {content.eyebrow}
            </p>

            <h1
              ref={titleRef}
              id="about-opening-title"
              className="[.js_&]:invisible font-serif text-[clamp(2.45rem,5.8vw,5.1rem)] leading-[0.97] font-normal tracking-[-0.022em] text-white"
            >
              {headingLines.map((line, idx) => (
                <span
                  key={`${line}-${idx}`}
                  className={
                    idx === headingLines.length - 1
                      ? "block italic font-normal text-slate-light"
                      : "block"
                  }
                >
                  {line}
                </span>
              ))}
            </h1>

            <p data-hero-fade className="lede mt-8 max-w-xl text-white/88">
              {content.description}
            </p>
          </div>

          <div className="hidden lg:col-span-3 lg:col-start-10 lg:block">
            <div
              ref={insetPlateRef}
              className="relative overflow-hidden rounded-2xl border border-white/20 bg-navy will-change-transform"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                {content.insetPhoto && (
                  <Image
                    src={content.insetPhoto}
                    alt="Daylit architectural staircase and concrete threshold — visualisation"
                    fill
                    sizes="24vw"
                    className="grade object-cover"
                  />
                )}
              </div>
              <div className="border-t border-white/15 bg-navy-deep/95 px-4 py-3.5">
                <p className="font-mono text-[0.7rem] font-semibold text-slate-light">
                  {content.insetKicker}
                </p>
                <p className="mt-1 font-serif text-base text-white">
                  {content.insetCaption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Prompt */}
      <div className="wrap relative z-10 pb-8 lg:pb-10">
        <div className="flex items-center justify-between border-t border-white/15 pt-5">
          <span className="font-mono text-xs text-slate-light">
            01 / 05 — Brand Introduction
          </span>
          <span
            data-hero-cue
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-light"
          >
            <span>Scroll to explore the studio</span>
            <ArrowDown className="size-3.5 text-white" aria-hidden="true" />
          </span>
        </div>
      </div>
    </section>
  );
}
