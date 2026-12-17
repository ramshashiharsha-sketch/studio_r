"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { sectors } from "@/data/sectors";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, ClipFrame, EditorialLink } from "@/components/home/EditorialPrimitives";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import { DEFAULT_HOME_CONTENT, type SectorsContent } from "@/lib/home-content";
import { cn } from "@/lib/utils";

/**
 * Varied asymmetric editorial layout across our 5 spaces/sectors.
 */
const SECTOR_LAYOUT = [
  {
    colClass: "lg:col-span-7",
    aspectClass: "aspect-[16/10]",
    offsetClass: "",
    from: "bottom" as const,
    parallax: 10,
    sizes: "(min-width: 1024px) 56vw, 100vw",
  },
  {
    colClass: "lg:col-span-4 lg:col-start-9",
    aspectClass: "aspect-[4/5]",
    offsetClass: "lg:mt-16",
    from: "right" as const,
    parallax: 12,
    sizes: "(min-width: 1024px) 32vw, 100vw",
  },
  {
    colClass: "lg:col-span-5",
    aspectClass: "aspect-[4/5]",
    offsetClass: "lg:-mt-6",
    from: "bottom" as const,
    parallax: 10,
    sizes: "(min-width: 1024px) 40vw, 100vw",
  },
  {
    colClass: "lg:col-span-6 lg:col-start-7",
    aspectClass: "aspect-[16/10]",
    offsetClass: "lg:mt-12",
    from: "left" as const,
    parallax: 8,
    sizes: "(min-width: 1024px) 48vw, 100vw",
  },
  {
    colClass: "lg:col-span-10 lg:col-start-2",
    aspectClass: "aspect-[16/9] lg:aspect-[21/9]",
    offsetClass: "lg:mt-8",
    from: "bottom" as const,
    parallax: 10,
    sizes: "(min-width: 1024px) 80vw, 100vw",
  },
];

export function HomeSectors({
  content = DEFAULT_HOME_CONTENT.sectors,
}: {
  content?: SectorsContent;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [mobileActive, setMobileActive] = useState(0);
  const itemsBySlug = new Map(content.items.map((item) => [item.slug, item]));
  const displaySectors = sectors.map((sector) => {
    const override = itemsBySlug.get(sector.slug);
    return override
      ? {
          ...sector,
          title: override.title,
          tagline: override.tagline,
          image: override.image,
        }
      : sector;
  });

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.from("[data-sector-meta]", {
          y: 20,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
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
      aria-labelledby="sectors-heading"
      className="relative bg-grey-light py-24 text-text lg:py-36"
    >
      <div className="wrap">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-grey-border pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <ChapterEyebrow index="02" label="Spaces & Sectors" />
            <RevealText
              as="h2"
              className="mt-6 font-serif text-[clamp(2rem,3.9vw,3.45rem)] leading-[1.03] font-normal tracking-[-0.015em] text-navy-deep"
            >
              <span id="sectors-heading">
                {content.heading === DEFAULT_HOME_CONTENT.sectors.heading ? (
                  <>
                    Featured Interior{" "}
                    <span className="italic font-normal text-navy">Typologies.</span>
                  </>
                ) : (
                  content.heading
                )}
              </span>
            </RevealText>
          </div>
          <EditorialLink href="/sectors" tone="dark">
            Explore All Sectors
          </EditorialLink>
        </div>

        {/* Desktop & Tablet Asymmetric Editorial Composition */}
        <div className="mt-14 hidden gap-x-8 gap-y-16 md:grid md:grid-cols-2 lg:mt-20 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-20">
          {displaySectors.map((sector, idx) => {
            const layout = SECTOR_LAYOUT[idx % SECTOR_LAYOUT.length];
            const indexNum = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={sector.slug}
                className={cn("group", layout.colClass, layout.offsetClass)}
              >
                <Link href={`/sectors/${sector.slug}`} data-cursor="Explore" className="block">
                  <div className="relative overflow-hidden rounded-2xl">
                    {sector.image ? (
                      <ClipFrame
                        src={sector.image}
                        alt={`${sector.title} — ${sector.tagline}`}
                        className={cn(layout.aspectClass, "w-full")}
                        imgClassName="transition-transform duration-[1100ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
                        from={layout.from}
                        parallax={layout.parallax}
                        sizes={layout.sizes}
                      />
                    ) : (
                      <div className={cn(layout.aspectClass, "w-full bg-white")} />
                    )}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 rounded-xl border border-white/0 transition-colors duration-500 group-hover:border-white/50"
                    />
                  </div>

                  {/* Category Typography & Metadata */}
                  <div
                    data-sector-meta
                    className="mt-5 flex items-start justify-between gap-4 border-t border-grey-border pt-4 transition-colors duration-300 group-hover:border-navy"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-navy">
                          {indexNum}
                        </span>
                        <h3 className="font-serif text-[clamp(1.7rem,2.6vw,2.4rem)] leading-[1.05] font-normal text-navy-deep transition-colors duration-300 group-hover:text-navy">
                          {sector.title}
                        </h3>
                      </div>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                        {sector.tagline}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-xl border border-navy/20 bg-white text-navy transition-all duration-300 group-hover:border-navy group-hover:bg-navy group-hover:text-white"
                    >
                      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>

      {/* Mobile Horizontal Storytelling Slider */}
      <div className="mt-10 md:hidden">
        <MobileSnapSlider
          label="Interior sectors"
          count={displaySectors.length}
          tone="light"
          nextLabels={displaySectors.map((s) => s.title)}
          swipeCue="Swipe spaces"
          continuous
          speed={36}
          onActiveChange={setMobileActive}
        >
          {displaySectors.map((sector, idx) => {
            const indexNum = String(idx + 1).padStart(2, "0");
            const isActive = idx === mobileActive;

            return (
              <article
                key={sector.slug}
                className={cn(
                  "w-[86vw] max-w-[440px] shrink-0 snap-start transition-[transform,opacity] duration-500 ease-[var(--ease-out-soft)]",
                  isActive ? "scale-100 opacity-100" : "scale-[0.97] opacity-85",
                )}
              >
                <Link href={`/sectors/${sector.slug}`} className="group block">
                  <div className="relative aspect-[4/4] w-full overflow-hidden rounded-2xl bg-white">
                    {sector.image && (
                      <Image
                        src={sector.image}
                        alt={sector.title}
                        fill
                        sizes="88vw"
                        unoptimized={sector.image.startsWith("http")}
                        className={cn(
                          "grade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]",
                          isActive ? "scale-100" : "scale-[1.04]",
                        )}
                      />
                    )}
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-4 border-t border-grey-border pt-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-navy">
                          {indexNum}
                        </span>
                        <h3 className="font-serif text-2xl leading-[1.08] font-normal text-navy-deep">
                          {sector.title}
                        </h3>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                        {sector.tagline}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-navy/20 bg-white text-navy"
                    >
                      <ArrowUpRight className="size-4" />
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
