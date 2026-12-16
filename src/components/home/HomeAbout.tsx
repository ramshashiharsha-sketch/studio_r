"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { RevealText } from "@/components/animations/RevealText";
import { DrawLines } from "@/components/animations/DrawLines";
import { ChapterEyebrow, ClipFrame, EditorialLink } from "@/components/home/EditorialPrimitives";
import { DEFAULT_HOME_CONTENT, type AboutContent } from "@/lib/home-content";

const PILLARS = [
  { value: "06", label: "Core interior disciplines" },
  { value: "07", label: "Defined delivery stages" },
  { value: "01", label: "Single accountable team" },
];

export function HomeAbout({ content = DEFAULT_HOME_CONTENT.about }: { content?: AboutContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const insetRef = useRef<HTMLDivElement>(null);
  const [aboutLine1, ...aboutRest] = content.heading.split("\n");
  const aboutLine2 = aboutRest.join(" ").trim();

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.from("[data-about-fade]", {
          y: 26,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-about-copy]",
            start: "top 84%",
            once: true,
          },
        });

        if (insetRef.current) {
          gsap.fromTo(
            insetRef.current,
            { y: 34 },
            {
              y: -34,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });

      mm.add("(max-width: 767px)", () => {
        gsap.from("[data-about-fade]", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-about-copy]",
            start: "top 90%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative bg-white pt-24 pb-28 text-text lg:pt-36 lg:pb-40"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grey-border pb-6">
          <ChapterEyebrow index="01" label="Studio Introduction & Philosophy" />
          <span className="text-xs font-medium text-muted">
            The Studio R — Home Interiors
          </span>
        </div>

        {/* Oversized Editorial Headline */}
        <div className="mt-12 lg:mt-16">
          <RevealText
            as="h2"
            className="font-serif text-[clamp(2.15rem,4.7vw,4.15rem)] leading-[1.01] font-normal tracking-[-0.02em] text-navy-deep"
          >
            <span id="about-heading" className="block">
              {aboutLine1}
            </span>
            {aboutLine2 && (
              <span className="mt-1 block italic font-normal text-navy">
                {aboutLine2}
              </span>
            )}
          </RevealText>
        </div>

        {/* Asymmetric Editorial Split */}
        <div className="mt-14 grid items-start gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* Left Narrative Column */}
          <div data-about-copy className="flex flex-col lg:col-span-5 lg:pt-4">
            <p data-about-fade className="lede max-w-md text-text">
              {content.description}
            </p>
            <p data-about-fade className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-muted">
              {content.secondaryDescription}
            </p>

            {/* Studio Structure Datum */}
            <dl
              data-about-fade
              className="mt-10 grid grid-cols-3 gap-3 border-y border-grey-border py-6 sm:mt-12 sm:gap-6"
            >
              {PILLARS.map((m) => (
                <div key={m.label}>
                  <dt className="font-serif text-3xl font-normal text-navy sm:text-4xl">{m.value}</dt>
                  <dd className="mt-1.5 text-[0.74rem] leading-snug text-muted sm:text-xs">{m.label}</dd>
                </div>
              ))}
            </dl>

            <div data-about-fade className="mt-10 flex items-center justify-between gap-6">
              <EditorialLink href="/about" tone="dark">
                Read Our Philosophy
              </EditorialLink>
            </div>

            {/* Architectural interior elevation drawing */}
            <div data-about-fade className="mt-12 hidden opacity-55 lg:block" aria-hidden="true">
              <DrawLines variant="elevation" className="w-full max-w-sm text-navy/50" />
            </div>
          </div>

          {/* Right Asymmetric Dual-Image Composition */}
          <div className="relative lg:col-span-6 lg:col-start-7">
            <div className="relative ml-auto w-full lg:w-[92%]">
              {content.primaryPhoto ? (
                <ClipFrame
                  src={content.primaryPhoto}
                  alt="Timber-lined architectural interior living pavilion — visualisation"
                  className="aspect-[4/5] w-full"
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  from="bottom"
                  parallax={12}
                />
              ) : (
                <div className="aspect-[4/5] w-full rounded-2xl border border-grey-border bg-grey-light" />
              )}
            </div>

            {/* Floating dining room plate with differential parallax */}
            <div
              ref={insetRef}
              className="relative z-10 mt-6 w-[78%] overflow-hidden rounded-2xl border-4 border-white bg-grey-light shadow-[0_30px_60px_-30px_rgba(8,41,91,0.38)] sm:w-64 md:absolute md:-bottom-12 md:-left-10 md:mt-0 lg:w-72"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                {content.secondaryPhoto && (
                  <Image
                    src={content.secondaryPhoto}
                    alt="Architectural stonework and material junction — visualisation"
                    fill
                    sizes="(min-width: 768px) 288px, 78vw"
                    className="grade object-cover"
                  />
                )}
              </div>
              <div className="bg-white px-4 py-3.5">
                <p className="text-[0.72rem] font-semibold tracking-[0.04em] text-navy">
                  One Vision · Refined Craft
                </p>
                <p className="mt-0.5 font-serif text-base text-navy-deep">
                  {content.floatingCaption}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Design Philosophy Ledger */}
        <div className="mt-24 border-t border-grey-border pt-14 lg:mt-32">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-navy">Design Philosophy</p>
              <h3 className="type-md mt-3 text-navy-deep">
                {content.philosophyHeading}
              </h3>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8 lg:gap-10">
              {content.convictions.map((item) => (
                <article
                  key={item.number}
                  className="border-t border-grey-border pt-5 transition-colors hover:border-navy"
                >
                  <span className="font-mono text-xs font-semibold text-navy">{item.number}</span>
                  <h4 className="mt-2.5 font-serif text-2xl font-normal text-navy-deep">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.statement}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
