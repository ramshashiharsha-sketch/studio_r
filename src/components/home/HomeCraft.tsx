"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COMMITMENT_PILLARS } from "@/data/about";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { DEFAULT_HOME_CONTENT, type CraftContent } from "@/lib/home-content";
import { cn } from "@/lib/utils";

/**
 * Materials and craftsmanship storytelling section on crisp white.
 */
export function HomeCraft({
  content = DEFAULT_HOME_CONTENT.craft,
}: {
  content?: CraftContent;
}) {
  const itemsById = new Map(content.items.map((item) => [item.id, item]));
  const displayPillars = COMMITMENT_PILLARS.map((pillar) => {
    const override = itemsById.get(pillar.id);
    return override
      ? {
          ...pillar,
          title: override.title,
          description: override.description,
          image: override.image,
        }
      : pillar;
  });

  const [activeId, setActiveId] = useState(displayPillars[0].id);
  const reducedMotion = useReducedMotion();

  const activePillar =
    displayPillars.find((p) => p.id === activeId) ?? displayPillars[0];

  return (
    <section
      aria-labelledby="craft-heading"
      className="relative bg-white py-24 text-text lg:py-36"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grey-border pb-6">
          <ChapterEyebrow index="05" label="Materials & Craftsmanship" />
          <span className="text-xs font-medium text-muted">
            Natural Stone · Quarter-Sawn Timber · Bespoke Millwork
          </span>
        </div>

        <div className="mt-12 grid items-start gap-14 lg:mt-18 lg:grid-cols-12 lg:gap-12">
          {/* Left Interactive Craft & Material Ledger */}
          <div className="lg:col-span-5">
            <RevealText
              as="h2"
              className="font-serif text-[clamp(2.15rem,4.3vw,3.85rem)] leading-[1.02] font-normal tracking-[-0.018em] text-navy-deep"
            >
              <span id="craft-heading">
                {content.heading === DEFAULT_HOME_CONTENT.craft.heading ? (
                  <>
                    Crafted in{" "}
                    <span className="italic font-normal text-navy">Physical Detail.</span>
                  </>
                ) : (
                  content.heading
                )}
              </span>
            </RevealText>

            <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-muted">
              {content.description}
            </p>

            <div className="mt-10 divide-y divide-grey-border border-y border-grey-border">
              {displayPillars.map((pillar) => {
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
                      <span className="hidden text-xs font-medium text-muted sm:inline">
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

            <div className="mt-9">
              <EditorialLink href="/process" tone="dark">
                See Our 7-Stage Process
              </EditorialLink>
            </div>
          </div>

          {/* Right Material Plate & Thumbnail Contact Sheet */}
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="relative overflow-hidden rounded-2xl border border-grey-border bg-grey-light">
              <div className="relative aspect-[4/4.2] w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePillar.id}
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, clipPath: "inset(6% 0% 0% 0%)", scale: 1.05 }
                    }
                    animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    {activePillar.image && (
                      <Image
                        src={activePillar.image}
                        alt={activePillar.alt}
                        fill
                        sizes="(min-width: 1024px) 46vw, 100vw"
                        className="grade object-cover"
                      />
                    )}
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

            {/* 3-Plate Thumbnail Selector */}
            <div
              className="mt-4 grid grid-cols-3 gap-3"
              role="group"
              aria-label="Craftsmanship plates"
            >
              {displayPillars.map((pillar) => {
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
                        : "border-grey-border opacity-65 hover:opacity-95",
                    )}
                  >
                    {pillar.image && (
                      <Image
                        src={pillar.image}
                        alt={pillar.title}
                        fill
                        sizes="(min-width: 1024px) 15vw, 30vw"
                        className="grade object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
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
    </section>
  );
}
