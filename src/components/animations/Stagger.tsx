"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Staggered entrance for direct children marked with [data-stagger]. */
export function Stagger({ as: Tag = "div", children, className, y = 40, delay = 0 }: { as?: ElementType; children: ReactNode; className?: string; y?: number; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-stagger]", ref.current);
      if (!items.length) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.from(items, {
          y,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.08,
          delay,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });

      mm.add("(max-width: 767px)", () => {
        gsap.from(items, {
          y: Math.min(y, 20),
          opacity: 0,
          duration: 0.55,
          ease: "power3.out",
          stagger: 0.05,
          delay: Math.min(delay, 0.1),
          scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
