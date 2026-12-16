"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion } from "framer-motion";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, ClipFrame } from "@/components/home/EditorialPrimitives";
import {
  DEFAULT_ABOUT_CONTENT,
  type AboutPhilosophyContent,
} from "@/lib/about-content";

/**
 * Chapter 02 — Design Philosophy.
 */
export function AboutPhilosophy({
  content = DEFAULT_ABOUT_CONTENT.philosophy,
}: {
  content?: AboutPhilosophyContent;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const manifestoRef = useRef<HTMLDivElement>(null);
  const offsetPlateRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const section = sectionRef.current;
      const manifesto = manifestoRef.current;
      if (!section || !manifesto) return;

      if (prefersReducedMotion()) {
        gsap.set("[data-philosophy-fade]", { opacity: 1, y: 0 });
        return;
      }

      let split: SplitText | null = null;
      const mm = gsap.matchMedia();

      const setup = () => {
        mm.add("(min-width: 768px)", () => {
          split = SplitText.create(manifesto, {
            type: "words",
            autoSplit: true,
            onSplit(self) {
              return gsap.fromTo(
                self.words,
                { opacity: 0.22 },
                {
                  opacity: 1,
                  stagger: 0.08,
                  ease: "none",
                  scrollTrigger: {
                    trigger: manifesto,
                    start: "top 78%",
                    end: "bottom 48%",
                    scrub: 0.5,
                  },
                },
              );
            },
          });

          if (offsetPlateRef.current) {
            gsap.fromTo(
              offsetPlateRef.current,
              { y: 36 },
              {
                y: -36,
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

          gsap.from("[data-conviction-row]", {
            y: 22,
            opacity: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "[data-conviction-list]",
              start: "top 82%",
              once: true,
            },
          });

          return () => {
            split?.revert();
            split = null;
          };
        });

        mm.add("(max-width: 767px)", () => {
          gsap.from("[data-manifesto-line]", {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: manifesto,
              start: "top 88%",
              once: true,
            },
          });

          if (offsetPlateRef.current) {
            gsap.fromTo(
              offsetPlateRef.current,
              { clipPath: "inset(12% 0% 0% 0%)", opacity: 0.3 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                opacity: 1,
                duration: 0.65,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: offsetPlateRef.current,
                  start: "top 90%",
                  once: true,
                },
              },
            );
          }

          gsap.from("[data-conviction-row]", {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "[data-conviction-list]",
              start: "top 90%",
              once: true,
            },
          });
        });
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
      aria-labelledby="philosophy-heading"
      className="relative bg-white py-28 text-text lg:py-40"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grey-border pb-6">
          <ChapterEyebrow index="02" label="Design Philosophy" />
          <span className="font-mono text-xs text-muted">
            Intent Meets Craftsmanship
          </span>
        </div>

        <div className="mt-14 grid items-start gap-16 lg:mt-22 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6 lg:pr-6">
            <RevealText
              as="h2"
              className="font-serif text-[clamp(2.1rem,4.2vw,3.75rem)] leading-[1.02] font-normal tracking-[-0.018em] text-navy-deep"
            >
              <span id="philosophy-heading">
                {content.heading === DEFAULT_ABOUT_CONTENT.philosophy.heading ? (
                  <>
                    Built to Keep Design Intent{" "}
                    <span className="italic font-normal text-navy">Intact Until Handover.</span>
                  </>
                ) : (
                  content.heading
                )}
              </span>
            </RevealText>

            <div ref={manifestoRef} className="mt-12 space-y-6 lg:mt-14">
              {content.manifestoLines.map((line, idx) => (
                <p
                  key={idx}
                  data-manifesto-line
                  className="font-serif text-[clamp(1.45rem,2.2vw,2rem)] leading-[1.32] font-normal text-navy-deep"
                >
                  {line}
                </p>
              ))}
            </div>

            <p
              data-philosophy-fade
              className="mt-9 max-w-lg text-[0.98rem] leading-relaxed text-muted"
            >
              {content.description}
            </p>
          </div>

          <div className="relative lg:col-span-5 lg:col-start-8">
            <div className="relative ml-auto w-full lg:w-[92%]">
              {content.primaryPhoto && (
                <ClipFrame
                  src={content.primaryPhoto}
                  alt="Timber-lined living pavilion shaped by daylight — visualisation"
                  className="aspect-[4/4.5] w-full"
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  from="bottom"
                  parallax={12}
                />
              )}
            </div>

            <div
              ref={offsetPlateRef}
              className="relative z-10 mt-8 w-[82%] overflow-hidden rounded-2xl border border-grey-border bg-white shadow-[0_30px_60px_-35px_rgba(8,41,91,0.35)] sm:w-80 md:-mt-16 md:-ml-14 lg:w-[22rem]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                {content.secondaryPhoto && (
                  <Image
                    src={content.secondaryPhoto}
                    alt="Deep vertical concrete façade fins designed for passive shading — visualisation"
                    fill
                    sizes="(min-width: 1024px) 360px, 82vw"
                    className="grade object-cover"
                  />
                )}
              </div>
              <div className="flex items-center justify-between border-t border-grey-border px-4 py-3">
                <span className="font-mono text-xs font-semibold text-navy">
                  {content.secondaryLabel}
                </span>
                <span className="text-xs text-muted">{content.secondaryCaption}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Four Convictions */}
        <div className="mt-28 lg:mt-36">
          <div className="flex items-baseline justify-between border-b border-grey-border pb-4">
            <span className="font-mono text-xs font-semibold text-navy">
              Studio Convictions
            </span>
            <span className="text-xs text-muted">Four Principles</span>
          </div>

          <ol data-conviction-list className="divide-y divide-grey-border border-b border-grey-border">
            {content.convictions.map((item) => (
              <motion.li
                key={item.number}
                data-conviction-row
                whileHover={reducedMotion ? undefined : { x: 6 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="group grid items-baseline gap-4 py-8 transition-colors duration-300 lg:grid-cols-12 lg:gap-8 lg:py-11"
              >
                <span className="font-mono text-xs font-semibold text-navy lg:col-span-1">
                  {item.number}
                </span>

                <h3 className="font-serif text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.08] font-normal text-navy-deep transition-colors duration-300 group-hover:text-navy lg:col-span-5">
                  {item.title}
                </h3>

                <p className="max-w-xl text-[0.98rem] leading-relaxed text-text lg:col-span-6">
                  {item.statement}
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
