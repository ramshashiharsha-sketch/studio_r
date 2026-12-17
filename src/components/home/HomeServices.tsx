"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import { DEFAULT_HOME_CONTENT, type ServicesContent } from "@/lib/home-content";
import { cn } from "@/lib/utils";

export function HomeServices({
  content = DEFAULT_HOME_CONTENT.services,
}: {
  content?: ServicesContent;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const staticBySlug = new Map(services.map((service) => [service.slug, service]));
  const displayServices =
    content.items.length > 0
      ? content.items.map((item) => ({
          ...(staticBySlug.get(item.slug) ?? {
            description: item.short,
            capabilities: [],
            deliverables: [],
            delivery: "",
          }),
          ...item,
        }))
      : services;
  const activeService = displayServices[activeIdx] ?? displayServices[0];

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.from("[data-service-row]", {
          y: 24,
          opacity: 0,
          duration: 0.85,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-service-list]",
            start: "top 82%",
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
      aria-labelledby="services-heading"
      className="relative overflow-x-clip bg-navy-tint py-24 text-text lg:py-36"
    >
      {/* Subtle ambient background shift on service hover */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeService.slug}
            initial={reducedMotion ? false : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.14, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {activeService.image && (
              <Image
                src={activeService.image}
                alt=""
                fill
                sizes="100vw"
                className="object-cover blur-[2px]"
              />
            )}
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-navy-tint via-navy-tint/90 to-navy-tint" />
      </div>

      <div className="wrap relative z-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-grey-border pb-10 md:flex-row md:items-end">
          <div>
            <ChapterEyebrow index="03" label="Interior Design Services" />
            <RevealText
              as="h2"
              className="mt-6 font-serif text-[clamp(2rem,3.9vw,3.45rem)] leading-[1.03] font-normal tracking-[-0.015em] text-navy-deep"
            >
              <span id="services-heading">
                {content.heading === DEFAULT_HOME_CONTENT.services.heading ? (
                  <>
                    Six Disciplines.{" "}
                    <span className="italic font-normal text-navy">One Cohesive Home.</span>
                  </>
                ) : (
                  content.heading
                )}
              </span>
            </RevealText>
          </div>
          <EditorialLink href="/services">
            Explore All Services
          </EditorialLink>
        </div>

        {/* Desktop Interactive Split Showcase */}
        <div className="mt-12 hidden gap-14 lg:grid lg:grid-cols-12">
          <div data-service-list className="lg:col-span-7">
            <ul className="divide-y divide-grey-border border-b border-grey-border">
              {displayServices.map((service, index) => {
                const isActive = index === activeIdx;
                return (
                  <li key={service.slug} data-service-row>
                    <Link
                      href={`/services/${service.slug}`}
                      data-cursor="Service"
                      onMouseEnter={() => setActiveIdx(index)}
                      onFocus={() => setActiveIdx(index)}
                      className="group relative block py-7 transition-colors duration-300"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-0 bottom-0 h-px origin-left bg-navy transition-transform duration-500 ease-[var(--ease-architect)]",
                          isActive ? "scale-x-100" : "scale-x-0",
                        )}
                      />

                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-baseline gap-7">
                          <span
                            className={cn(
                              "font-mono text-sm tracking-[0.14em] transition-colors duration-300",
                              isActive ? "text-navy" : "text-muted/60",
                            )}
                          >
                            {service.number}
                          </span>
                          <div>
                            <h3
                              className={cn(
                                "font-serif text-[clamp(1.65rem,3vw,2.5rem)] leading-[1.1] font-normal transition-all duration-300",
                                isActive ? "translate-x-2 text-navy-deep" : "text-navy-deep/70 group-hover:text-navy-deep",
                              )}
                            >
                              {service.title}
                            </h3>
                            <p
                              className={cn(
                                "mt-2 max-w-xl text-sm leading-relaxed transition-colors duration-300",
                                isActive ? "text-muted" : "text-muted/75 group-hover:text-muted",
                              )}
                            >
                              {service.short}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-300",
                            isActive
                              ? "border-navy bg-navy text-white shadow-[0_10px_24px_-12px_rgba(8,41,91,0.55)]"
                              : "border-grey-border bg-white text-muted group-hover:border-navy/50 group-hover:text-navy",
                          )}
                        >
                          <ArrowUpRight
                            className={cn(
                              "size-4 transition-transform duration-300",
                              isActive && "translate-x-0.5 -translate-y-0.5",
                            )}
                          />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Desktop Sticky Architectural Preview Plate */}
          <div className="lg:col-span-5">
            <div className="sticky top-28">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-grey-border bg-navy shadow-[0_30px_60px_-34px_rgba(6,28,64,0.45)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeService.slug}
                    initial={reducedMotion ? false : { opacity: 0, clipPath: "inset(8% 0% 0% 0%)", scale: 1.07 }}
                    animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    {activeService.image && (
                      <Image
                        src={activeService.image}
                        alt={activeService.title}
                        fill
                        sizes="38vw"
                        className="grade object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/25 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                <div className="absolute inset-x-0 bottom-0 z-10 p-7">
                  <div className="flex items-center justify-between border-b border-white/20 pb-3">
                    <span className="font-mono text-xs tracking-[0.14em] text-slate-light">
                      Service {activeService.number} / 06
                    </span>
                    <span className="text-xs text-slate-light">The Studio R</span>
                  </div>
                  <p className="mt-4 font-serif text-2xl text-white">{activeService.title}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {activeService.capabilities.slice(0, 3).map((cap) => (
                      <li
                        key={cap}
                        className="rounded-lg border border-white/20 bg-navy-deep/70 px-2.5 py-1 text-[0.72rem] text-white/90 backdrop-blur-sm"
                      >
                        {cap}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Swipeable Services Slider */}
      <div className="relative z-10 mt-8 lg:hidden">
        <MobileSnapSlider
          label="Interior design services"
          count={displayServices.length}
          nextLabels={displayServices.map((s) => s.title)}
          swipeCue="Swipe services"
          onActiveChange={setActiveIdx}
        >
          {displayServices.map((service, index) => {
            const isActive = index === activeIdx;
            return (
              <article
                key={service.slug}
                className={cn(
                  "w-[84vw] max-w-[460px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-white shadow-[0_22px_48px_-34px_rgba(6,28,64,0.4)] transition-[transform,opacity,border-color] duration-500 ease-[var(--ease-out-soft)] sm:w-[68vw]",
                  isActive
                    ? "scale-100 border-navy/25 opacity-100"
                    : "scale-[0.97] border-grey-border opacity-80",
                )}
              >
                <Link href={`/services/${service.slug}`} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-deep">
                    {service.image && (
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        sizes="86vw"
                        className={cn(
                          "grade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]",
                          isActive ? "scale-100" : "scale-[1.04]",
                        )}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/20 to-transparent" />
                    <div className="absolute top-4 left-4 flex items-center gap-2.5">
                      <span className="rounded-lg border border-white/25 bg-navy-deep/80 px-2.5 py-1 font-mono text-xs text-white backdrop-blur-sm">
                        {service.number} / 06
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-xl border border-white/30 bg-navy-deep/75 text-white backdrop-blur-sm"
                    >
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    <h3 className="font-serif text-2xl leading-tight text-navy-deep sm:text-[1.75rem]">
                      {service.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                      {service.short}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {service.capabilities.slice(0, 3).map((cap) => (
                        <li
                          key={cap}
                          className="rounded-lg border border-grey-border bg-navy-tint px-2.5 py-1 text-[0.72rem] text-navy"
                        >
                          {cap}
                        </li>
                      ))}
                    </ul>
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
