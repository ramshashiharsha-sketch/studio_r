"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { sectors as defaultSectors } from "@/data/sectors";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import type { Sector } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Mobile horizontal storytelling slider for the Sectors archive page.
 */
export function SectorsMobileSlider({
  sectors = defaultSectors,
}: {
  sectors?: Sector[];
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="md:hidden">
      <MobileSnapSlider
        label="Sectors"
        count={sectors.length}
        tone="light"
        nextLabels={sectors.map((s) => s.title)}
        swipeCue="Swipe sectors"
        onActiveChange={setActive}
      >
        {sectors.map((s, i) => {
          const isActive = i === active;
          return (
            <article
              key={s.slug}
              className={cn(
                "w-[86vw] max-w-[440px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-white transition-[transform,opacity,border-color] duration-500 ease-[var(--ease-out-soft)]",
                isActive
                  ? "scale-100 border-navy/30 opacity-100"
                  : "scale-[0.97] border-grey-border opacity-85",
              )}
            >
              <Link href={`/sectors/${s.slug}`} className="group block">
                <div className="relative aspect-[4/4] w-full overflow-hidden bg-grey-light">
                  {s.image && (
                    <Image
                      src={s.image}
                      alt={s.title}
                      fill
                      sizes="88vw"
                      className={cn(
                        "grade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]",
                        isActive ? "scale-100" : "scale-[1.04]",
                      )}
                    />
                  )}
                  <span className="absolute top-3 left-3 rounded-lg bg-white/95 px-2.5 py-1 font-mono text-xs font-semibold text-navy">
                    0{i + 1} / 0{sectors.length}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif text-2xl leading-tight text-navy-deep">{s.title}</h2>
                    <ArrowUpRight className="mt-1 size-4 shrink-0 text-navy" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-text">
                    {s.description}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {s.focus.slice(0, 3).map((f) => (
                      <li
                        key={f}
                        className="rounded-lg border border-grey-border bg-grey-light px-2.5 py-1 text-[0.72rem] text-text"
                      >
                        {f}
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
  );
}
