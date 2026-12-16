"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { services as defaultServices } from "@/data/services";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import type { Service } from "@/types";
import { cn } from "@/lib/utils";

/** Editorial index of interior services with a cursor-following image preview on desktop and swipeable slider on mobile. */
export function ServiceIndex({ services = defaultServices }: { services?: Service[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [mobileActive, setMobileActive] = useState(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 160, damping: 22 });
  const sy = useSpring(y, { stiffness: 160, damping: 22 });

  return (
    <>
      {/* Desktop Cursor-Following Editorial Index */}
      <div
        className="relative hidden overflow-x-clip lg:block"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          x.set(e.clientX - r.left);
          y.set(e.clientY - r.top);
        }}
        onPointerLeave={() => setHover(null)}
      >
        <ul className="border-t border-grey-border">
          {services.map((s, i) => (
            <li key={s.slug} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}>
              <Link
                href={`/services/${s.slug}`}
                className="group grid grid-cols-12 items-baseline gap-4 border-b border-grey-border py-11 transition-colors"
              >
                <span className="col-span-1 eyebrow text-navy tabular-nums">{s.number}</span>
                <span className="col-span-7 font-serif text-[clamp(1.75rem,3.6vw,3.4rem)] leading-[1.04] font-normal tracking-[-0.015em] text-navy-deep transition-all duration-700 ease-[var(--ease-architect)] group-hover:translate-x-4 group-hover:text-navy">
                  {s.title}
                </span>
                <span className="col-span-4 col-start-9 text-sm leading-relaxed text-muted">
                  {s.short}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <motion.div style={{ x: sx, y: sy }} className="pointer-events-none absolute top-0 left-0 z-10">
          <AnimatePresence>
            {hover !== null && (
              <motion.div
                key={hover}
                initial={{ clipPath: "inset(50% 50% 50% 50%)", opacity: 0 }}
                animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
                exit={{ clipPath: "inset(50% 50% 50% 50%)", opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.77, 0, 0.175, 1] }}
                className="absolute -top-36 -left-48 h-72 w-96 overflow-hidden rounded-2xl border border-grey-border shadow-[0_28px_60px_-20px_rgba(8,41,91,0.35)]"
              >
                {services[hover].image && (
                  <Image src={services[hover].image} alt="" fill sizes="384px" className="grade object-cover" />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Mobile & Tablet Horizontal Services Slider */}
      <div className="-mx-5 lg:hidden sm:-mx-8">
        <MobileSnapSlider
          label="Services"
          count={services.length}
          tone="light"
          nextLabels={services.map((s) => s.title)}
          swipeCue="Swipe services"
          onActiveChange={setMobileActive}
        >
          {services.map((s, i) => {
            const isActive = i === mobileActive;
            return (
              <article
                key={s.slug}
                className={cn(
                  "w-[84vw] max-w-[460px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-white transition-[transform,opacity,border-color] duration-500 ease-[var(--ease-out-soft)] sm:w-[68vw]",
                  isActive
                    ? "scale-100 border-navy/30 opacity-100"
                    : "scale-[0.97] border-grey-border opacity-85",
                )}
              >
                <Link href={`/services/${s.slug}`} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-grey-light">
                    {s.image && (
                      <Image
                        src={s.image}
                        alt={s.title}
                        fill
                        sizes="86vw"
                        className={cn(
                          "grade object-cover transition-transform duration-700 ease-[var(--ease-out-soft)]",
                          isActive ? "scale-100" : "scale-[1.04]",
                        )}
                      />
                    )}
                    <span className="absolute top-3 left-3 rounded-lg bg-white/95 px-2.5 py-1 font-mono text-xs font-semibold text-navy">
                      {s.number}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-serif text-2xl leading-tight text-navy-deep">{s.title}</h2>
                      <ArrowUpRight className="mt-1 size-4 shrink-0 text-navy" aria-hidden="true" />
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.short}</p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {s.capabilities.slice(0, 3).map((cap) => (
                        <li
                          key={cap}
                          className="rounded-lg border border-grey-border bg-grey-light px-2.5 py-1 text-[0.72rem] text-text"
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
    </>
  );
}
