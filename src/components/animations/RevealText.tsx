"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface Props {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** chars = character cascade for display type, lines = masked line rise for body copy */
  mode?: "chars" | "lines" | "words";
  delay?: number;
  /** When false, plays immediately instead of on scroll. */
  scroll?: boolean;
  stagger?: number;
}

export function RevealText({ as: Tag = "div", children, className, delay = 0, scroll = true, stagger }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        gsap.set(el, { visibility: "visible" });
        return;
      }

      let split: SplitText | null = null;
      const mm = gsap.matchMedia();

      // Wait for fonts so line breaks are measured with the real typeface.
      const run = () => {
        mm.add(
          {
            isDesktop: "(min-width: 768px)",
            isMobile: "(max-width: 767px)",
          },
          (context) => {
            const { isMobile } = context.conditions ?? {};
            split = SplitText.create(el, {
              // a calm line-by-line rise for every mode; character cascades read as gimmicky
              type: "lines",
              mask: "lines",
              linesClass: "split-line",
              autoSplit: true,
              onSplit(self) {
                const targets = self.lines;
                return gsap.from(targets, {
                  yPercent: isMobile ? 40 : 60,
                  opacity: 0,
                  duration: isMobile ? 0.6 : 0.9,
                  ease: "power3.out",
                  stagger: isMobile ? Math.min(stagger ?? 0.05, 0.05) : (stagger ?? 0.08),
                  delay: isMobile ? Math.min(delay, 0.1) : delay,
                  scrollTrigger: scroll
                    ? { trigger: el, start: isMobile ? "top 92%" : "top 88%", once: true }
                    : undefined,
                });
              },
            });
            gsap.set(el, { visibility: "visible" });
            return () => {
              split?.revert();
              split = null;
            };
          },
        );
      };
      if (document.fonts?.status === "loaded") run();
      else document.fonts.ready.then(run);
      return () => {
        mm.revert();
        split?.revert();
      };
    },
    { scope: ref, dependencies: [] },
  );

  return (
    <Tag ref={ref} className={cn("[.js_&]:invisible", className)}>
      {children}
    </Tag>
  );
}
