"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { COMMITMENT_PILLARS } from "@/data/about";
import { services } from "@/data/services";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { cn } from "@/lib/utils";

/**
 * Chapter 04 — Craftsmanship & Execution Commitment.
 */
export function AboutCommitment() {
  const [activeId, setActiveId] = useState(COMMITMENT_PILLARS[0].id);
  const reducedMotion = useReducedMotion();

  const activePillar =
    COMMITMENT_PILLARS.find((p) => p.id === activeId) ?? COMMITMENT_PILLARS[0];

  return (
    <section aria-labelledby="commitment-heading" className="relative bg-white text-text">
      <div className="wrap py-28 lg:py-36">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grey-border pb-6">
          <ChapterEyebrow index="04" label="Craftsmanship & Execution" />
          <span className="font-mono text-xs text-muted">
            Materials · Joinery · Handover
          </span>
        </div>

        <div className="mt-14 grid items-start gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <RevealText
              as="h2"
              className="font-serif text-[clamp(2.3rem,4.6vw,4.15rem)] leading-[1.01] font-normal tracking-[-0.018em] text-navy-deep"
            >
              <span id="commitment-heading">
                Quality Is Decided Long Before{" "}
                <span className="italic font-normal text-navy">Handover.</span>
              </span>
            </RevealText>

            <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-muted">
              A great interior design concept only succeeds when joinery, lighting, stone, and upholstery are executed faithfully. We sample materials on site and inspect tolerances throughout fabrication.
            </p>

            <div className="mt-12 divide-y divide-grey-border border-y border-grey-border">
              {COMMITMENT_PILLARS.map((pillar) => {
                const isActive = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveId(pillar.id)}
                    onMouseEnter={() => setActiveId(pillar.id)}
                    onFocus={() => setActiveId(pillar.id)}
                    className="group relative block w-full py-6 text-left transition-colors focus-visible:outline-offset-4"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-navy transition-transform duration-500 ease-[var(--ease-architect)]",
                        isActive ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span
                          className={cn(
                            "font-mono text-xs font-semibold transition-colors",
                            isActive ? "text-navy" : "text-muted/60",
                          )}
                        >
                          {pillar.number}
                        </span>
                        <h3
                          className={cn(
                            "font-serif text-2xl transition-colors sm:text-[1.7rem]",
                            isActive ? "text-navy-deep" : "text-navy-deep/55 group-hover:text-navy-deep",
                          )}
                        >
                          {pillar.title}
                        </h3>
                      </div>
                      <span className="hidden font-mono text-xs text-muted sm:inline">
                        {pillar.kicker}
                      </span>
                    </div>

                    <p
                      className={cn(
                        "mt-3 pl-8 text-sm leading-relaxed transition-colors duration-300",
                        isActive ? "text-text" : "text-muted/80",
                      )}
                    >
                      {pillar.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="relative overflow-hidden rounded-2xl border border-grey-border bg-grey-light">
              <div className="relative aspect-[4/4.2] w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePillar.id}
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, clipPath: "inset(6% 0% 0% 0%)", scale: 1.06 }
                    }
                    animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activePillar.image}
                      alt={activePillar.alt}
                      fill
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      className="grade object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-grey-border bg-white px-5 py-4">
                <span className="font-mono text-xs font-semibold text-navy">
                  {activePillar.caption}
                </span>
                <span className="text-xs text-muted">{activePillar.kicker}</span>
              </div>
            </div>

            <div
              className="mt-4 grid grid-cols-3 gap-3"
              role="group"
              aria-label="Material detail plates"
            >
              {COMMITMENT_PILLARS.map((pillar) => {
                const isActive = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveId(pillar.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "group relative aspect-[16/10] overflow-hidden rounded-xl border transition-all duration-300",
                      isActive
                        ? "border-navy ring-1 ring-navy opacity-100"
                        : "border-grey-border opacity-60 hover:opacity-95",
                    )}
                  >
                    <Image
                      src={pillar.image}
                      alt={pillar.title}
                      fill
                      sizes="(min-width: 1024px) 15vw, 30vw"
                      className="grade object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-1.5 left-2 rounded-md bg-navy-deep/85 px-1.5 py-0.5 font-mono text-[0.65rem] text-white">
                      {pillar.number}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Lower Light Grey Specialist Band */}
      <div className="border-y border-grey-border bg-grey-light py-24 text-text lg:py-32">
        <div className="wrap">
          <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold text-navy">
                How We Work With Craftsmen
              </span>
              <h3 className="mt-5 font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.06] font-normal text-navy-deep">
                Our designers lead. Specialists deliver to spec.
              </h3>
              <p className="mt-6 text-[0.98rem] leading-relaxed text-muted">
                The Studio R leads interior architecture, spatial layouts, material specification, and site supervision. For specialist execution — modular kitchens, wardrobes, natural stonework, lighting, and upholstery — we coordinate vetted artisans under our quality standards.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-8">
                <EditorialLink href="/services" tone="dark">
                  Explore Services
                </EditorialLink>
                <EditorialLink href="/process" tone="dark">
                  View Seven-Stage Process
                </EditorialLink>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <div className="flex items-baseline justify-between border-b border-grey-border pb-3">
                <span className="font-mono text-xs font-semibold text-navy">
                  Six Disciplines · One Studio
                </span>
                <span className="text-xs text-muted">India-wide delivery</span>
              </div>

              <ul className="divide-y divide-grey-border border-b border-grey-border">
                {services.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`/services/${service.slug}`}
                      data-cursor="Service"
                      className="group flex items-center justify-between gap-4 py-4 transition-colors"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs font-semibold text-navy">
                          {service.number}
                        </span>
                        <span className="font-serif text-xl font-normal text-navy-deep transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-navy sm:text-2xl">
                          {service.title}
                        </span>
                      </div>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
