"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { DEFAULT_ABOUT_CONTENT, type AboutClosingContent } from "@/lib/about-content";

/**
 * Chapter 05 — Closing Statement.
 */
export function AboutClosing({
  content = DEFAULT_ABOUT_CONTENT.closing,
}: {
  content?: AboutClosingContent;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const headingLines = content.heading.split("\n").filter(Boolean);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const headline = headlineRef.current;
      if (!section || !headline) return;

      if (prefersReducedMotion()) {
        gsap.set(headline, { visibility: "visible" });
        gsap.set("[data-closing-fade]", { opacity: 1, y: 0 });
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

            split = SplitText.create(headline, {
              type: "lines",
              mask: "lines",
              linesClass: "split-line",
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: isMobile ? 45 : 90,
                  opacity: 0,
                  duration: isMobile ? 0.65 : 1.1,
                  stagger: isMobile ? 0.06 : 0.1,
                  ease: isMobile ? "power3.out" : "power4.out",
                  scrollTrigger: {
                    trigger: headline,
                    start: isMobile ? "top 90%" : "top 82%",
                    once: true,
                  },
                });
              },
            });
            gsap.set(headline, { visibility: "visible" });

            if (!isMobile && bgRef.current) {
              gsap.fromTo(
                bgRef.current,
                { scale: 1.14, yPercent: -4 },
                {
                  scale: 1,
                  yPercent: 5,
                  ease: "none",
                  scrollTrigger: {
                    trigger: section,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }

            gsap.from("[data-closing-fade]", {
              y: isMobile ? 16 : 26,
              opacity: 0,
              duration: isMobile ? 0.55 : 0.95,
              stagger: isMobile ? 0.06 : 0.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: "[data-closing-actions]",
                start: isMobile ? "top 92%" : "top 86%",
                once: true,
              },
            });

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
      aria-labelledby="closing-heading"
      className="relative flex min-h-[82svh] flex-col justify-between overflow-hidden bg-navy-tint py-24 text-text lg:py-36"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div ref={bgRef} className="absolute inset-[-7%] will-change-transform">
          {content.photo && (
            <Image
              src={content.photo}
              alt="Architectural pavilions and reflecting pool at dusk — visualisation"
              fill
              sizes="100vw"
              className="object-cover opacity-[0.14]"
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-navy-tint via-navy-tint/80 to-navy-tint" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-tint/95 via-navy-tint/65 to-white/70" />
      </div>

      <div className="wrap relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grey-border pb-6">
          <ChapterEyebrow index="05" label="Closing Note" />
          <span className="font-mono text-xs text-muted">
            One Vision · Refined Craft · Enduring Execution
          </span>
        </div>
      </div>

      <div className="wrap relative z-10 my-auto py-16 lg:py-24">
        <div className="max-w-5xl">
          <h2
            ref={headlineRef}
            id="closing-heading"
            className="[.js_&]:invisible font-serif text-[clamp(2.25rem,5.4vw,4.85rem)] leading-[0.98] font-normal tracking-[-0.02em] text-navy-deep"
          >
            {headingLines.map((line, idx) => (
              <span
                key={`${line}-${idx}`}
                className={
                  idx === headingLines.length - 1
                    ? "block italic font-normal text-navy"
                    : "block"
                }
              >
                {line}
              </span>
            ))}
          </h2>

          <p data-closing-fade className="lede mt-9 max-w-2xl text-muted">
            {content.description}
          </p>

          <div
            data-closing-actions
            data-closing-fade
            className="mt-12 flex flex-wrap items-center gap-8"
          >
            <Link
              href="/start-your-project"
              data-cursor="Start"
              className="group inline-flex items-center gap-3 rounded-xl border border-navy bg-navy px-7 py-4 text-xs font-semibold tracking-[0.06em] text-white transition-colors duration-300 hover:bg-navy-deep"
            >
              <span>Start Your Project</span>
              <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>

            <EditorialLink href="/projects">
              Explore Our Work
            </EditorialLink>
          </div>
        </div>
      </div>

      <div className="wrap relative z-10">
        <div className="flex flex-col items-start justify-between gap-3 border-t border-grey-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <span className="font-mono font-semibold text-navy">{content.footerBrand}</span>
          <span>{content.footerServices}</span>
        </div>
      </div>
    </section>
  );
}
