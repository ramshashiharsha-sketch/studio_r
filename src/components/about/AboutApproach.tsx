"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLenis } from "@/components/animations/SmoothScroll";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, ClipFrame } from "@/components/home/EditorialPrimitives";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import {
  DEFAULT_ABOUT_CONTENT,
  type AboutApproachContent,
} from "@/lib/about-content";
import { cn } from "@/lib/utils";

/**
 * Chapter 03 — Interior Design Approach & Process Continuum.
 */
export function AboutApproach({
  content = DEFAULT_ABOUT_CONTENT.approach,
}: {
  content?: AboutApproachContent;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const progressRailRef = useRef<HTMLDivElement>(null);
  const stemRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [mobileActive, setMobileActive] = useState(0);
  const reducedMotion = useReducedMotion();
  const lenis = useLenis();

  const stages = content.stages;
  const total = stages.length;
  const activeStage = stages[activeIdx] ?? stages[0];

  useGSAP(
    () => {
      if (prefersReducedMotion() || !pinWrapperRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const wrapper = pinWrapperRef.current;
        if (!wrapper) return;

        const st = ScrollTrigger.create({
          trigger: wrapper,
          start: "top top",
          end: () => `+=${window.innerHeight * 3.1}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRailRef.current) {
              progressRailRef.current.style.transform = `scaleX(${self.progress})`;
            }
            if (stemRef.current) {
              stemRef.current.style.transform = `scaleY(${self.progress})`;
            }
            const nextIdx = Math.min(total - 1, Math.floor(self.progress * total));
            setActiveIdx(nextIdx);
          },
        });

        stRef.current = st;

        requestAnimationFrame(() => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });

        return () => {
          st.kill();
          stRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [total] },
  );

  const handleStageSelect = (idx: number) => {
    const st = stRef.current;
    if (!st) {
      setActiveIdx(idx);
      return;
    }
    const targetProgress = total > 1 ? (idx + 0.15) / total : 0;
    const clamped = Math.min(0.98, Math.max(0.01, targetProgress));
    const scrollTarget = st.start + clamped * (st.end - st.start);
    if (lenis) {
      lenis.scrollTo(scrollTarget, { duration: 1.0 });
    } else {
      window.scrollTo({ top: scrollTarget, behavior: "smooth" });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="approach-heading"
      className="relative overflow-x-clip bg-navy text-white"
    >
      {/* Desktop Pinned Stage */}
      <div
        ref={pinWrapperRef}
        className={cn(
          reducedMotion
            ? "hidden"
            : "hidden min-h-svh flex-col justify-between pt-24 pb-10 lg:flex",
        )}
      >
        <div className="wrap">
          <div className="flex items-end justify-between gap-8 border-b border-white/15 pb-6">
            <div>
              <ChapterEyebrow index="03" label="Approach & Process" tone="light" />
              <RevealText
                as="h2"
                className="mt-5 font-serif text-[clamp(2.25rem,4.4vw,3.85rem)] leading-[1.02] font-normal text-white"
              >
                <span id="approach-heading">{content.heading}</span>
              </RevealText>
            </div>

            <div className="shrink-0 text-right">
              <span className="block font-mono text-xs text-slate-light">Stage index</span>
              <span className="mt-1 block font-serif text-3xl text-white">
                {activeStage.number}{" "}
                <span className="text-white/40">/ 0{total}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="wrap my-auto py-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative pl-6">
                <div
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-0 w-px bg-white/15"
                >
                  <div
                    ref={stemRef}
                    className="h-full w-full origin-top scale-y-0 bg-white"
                  />
                </div>

                <ol className="space-y-2">
                  {stages.map((stage, idx) => {
                    const isActive = idx === activeIdx;
                    const isPassed = idx < activeIdx;
                    return (
                      <li key={stage.number}>
                        <button
                          type="button"
                          onClick={() => handleStageSelect(idx)}
                          className="group flex w-full items-baseline gap-4 py-2 text-left transition-colors focus-visible:outline-offset-4"
                        >
                          <span
                            className={cn(
                              "font-mono text-xs transition-colors duration-300",
                              isActive
                                ? "text-white"
                                : isPassed
                                  ? "text-slate-light"
                                  : "text-white/40",
                            )}
                          >
                            {stage.number}
                          </span>
                          <span
                            className={cn(
                              "font-serif text-[clamp(1.45rem,2.3vw,2.05rem)] leading-[1.1] transition-all duration-300",
                              isActive
                                ? "translate-x-2 text-white"
                                : isPassed
                                  ? "text-slate-light group-hover:text-white"
                                  : "text-white/45 group-hover:text-white/80",
                            )}
                          >
                            {stage.discipline}
                          </span>
                          {isActive && (
                            <span className="ml-auto font-mono text-[0.7rem] text-slate-light">
                              Active
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-8 min-h-[9.5rem] border-t border-white/15 pt-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.number}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="font-mono text-xs font-semibold text-slate-light">
                      {activeStage.bridge}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl leading-snug text-white">
                      {activeStage.headline}
                    </h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-light">
                      {activeStage.summary}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="relative lg:col-span-6 lg:col-start-7">
              <div className="relative ml-auto aspect-[16/11] w-[92%] overflow-hidden rounded-2xl border border-white/20 bg-navy-deep">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.primaryImage}
                    initial={{ opacity: 0, clipPath: "inset(8% 0% 0% 0%)", scale: 1.07 }}
                    animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activeStage.primaryImage || "/images/massing-model.png"}
                      alt={activeStage.primaryAlt}
                      fill
                      sizes="46vw"
                      className="grade object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/75 via-transparent to-navy-deep/15" />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="relative z-10 -mt-20 w-[44%] overflow-hidden rounded-xl border-2 border-navy bg-navy-deep shadow-[0_28px_60px_-24px_rgba(8,41,91,0.75)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeStage.secondaryImage}
                      initial={{ opacity: 0, clipPath: "inset(0% 10% 0% 0%)", scale: 1.08 }}
                      animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={activeStage.secondaryImage || "/images/landscape-court.png"}
                        alt={activeStage.secondaryAlt}
                        fill
                        sizes="22vw"
                        className="grade object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex items-center justify-between border-t border-white/15 bg-navy-deep px-3.5 py-2.5">
                  <span className="font-mono text-[0.7rem] text-white">
                    {activeStage.number} · {activeStage.discipline}
                  </span>
                  <span className="text-[0.68rem] text-slate-light">Studio Detail</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="wrap">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-slate-light">
              Scroll to advance sequence
            </span>
            <div className="relative h-px flex-1 bg-white/20">
              <div
                ref={progressRailRef}
                className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tablet & Reduced-Motion Sequence */}
      <div className={cn("py-24", reducedMotion ? "block" : "hidden md:block lg:hidden")}>
        <div className="wrap">
          <div className="border-b border-white/15 pb-8">
            <ChapterEyebrow index="03" label="Approach & Process" tone="light" />
            <h2 className="mt-5 font-serif text-[clamp(2.25rem,7vw,3.4rem)] leading-[1.04] font-normal text-white">
              {content.heading}
            </h2>
          </div>

          <div className="mt-14 space-y-20">
            {stages.map((stage, idx) => (
              <article
                key={stage.number}
                className="grid gap-8 border-b border-white/15 pb-16 last:border-b-0 last:pb-0 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-light">{stage.number}</span>
                    <span className="h-px w-6 bg-white/25" aria-hidden="true" />
                    <span className="text-xs font-semibold text-white">{stage.discipline}</span>
                  </div>
                  <h3 className="mt-4 font-serif text-3xl leading-[1.1] text-white">
                    {stage.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-light">{stage.summary}</p>
                  <p className="mt-5 font-mono text-xs text-white/80">{stage.bridge}</p>
                </div>

                <div className="relative md:col-span-7">
                  <ClipFrame
                    src={stage.primaryImage}
                    alt={stage.primaryAlt}
                    className="aspect-[16/10] w-full"
                    from={idx % 2 === 0 ? "bottom" : "left"}
                    parallax={6}
                    sizes="(min-width: 768px) 55vw, 100vw"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Unpinned Horizontal Slider */}
      {!reducedMotion && (
        <div className="py-20 md:hidden">
          <div className="wrap">
            <div className="border-b border-white/15 pb-7">
              <ChapterEyebrow index="03" label="Approach & Process" tone="light" />
              <h2 className="mt-5 font-serif text-[clamp(2.1rem,7.5vw,2.9rem)] leading-[1.05] font-normal text-white">
                {content.heading}
              </h2>
            </div>
          </div>

          <MobileSnapSlider
            label="Interior design approach"
            count={total}
            tone="dark"
            nextLabels={stages.map((s) => s.discipline)}
            swipeCue="Swipe stages"
            onActiveChange={setMobileActive}
            className="mt-8"
          >
            {stages.map((stage, idx) => {
              const isActive = idx === mobileActive;
              return (
                <article
                  key={stage.number}
                  className={cn(
                    "w-[84vw] max-w-[420px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-navy-deep transition-[transform,opacity,border-color] duration-500 ease-[var(--ease-out-soft)]",
                    isActive
                      ? "scale-100 border-white/30 opacity-100"
                      : "scale-[0.97] border-white/12 opacity-80",
                  )}
                >
                  <div className="relative aspect-[16/11] w-full overflow-hidden bg-navy">
                    <Image
                      src={stage.primaryImage}
                      alt={stage.primaryAlt}
                      fill
                      sizes="86vw"
                      className={cn(
                        "grade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]",
                        isActive ? "scale-100" : "scale-[1.04]",
                      )}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-transparent to-navy-deep/20" />
                    <span className="absolute top-3 left-3 rounded-lg border border-white/25 bg-navy-deep/80 px-2.5 py-1 font-mono text-xs text-white backdrop-blur-sm">
                      {stage.number} · {stage.discipline}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="font-mono text-xs text-slate-light">{stage.bridge}</p>
                    <h3 className="mt-2 font-serif text-2xl leading-snug text-white">
                      {stage.headline}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-light">{stage.summary}</p>
                  </div>
                </article>
              );
            })}
          </MobileSnapSlider>
        </div>
      )}
    </section>
  );
}
