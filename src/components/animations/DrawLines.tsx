"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Architectural line drawing: an interior elevation/plan diagram whose strokes draw
 * themselves on scroll. Purely decorative.
 */
export function DrawLines({
  className,
  variant = "elevation",
}: {
  className?: string;
  variant?: "elevation" | "plan";
}) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const paths = ref.current.querySelectorAll<SVGGeometryElement>("[data-draw]");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = prefersReducedMotion() ? "0" : `${len}`;
      });
      if (prefersReducedMotion()) return;
      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 2.2,
        ease: "power2.inOut",
        stagger: 0.04,
        scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
      });
    },
    { scope: ref },
  );

  if (variant === "plan") {
    return (
      <svg ref={ref} viewBox="0 0 400 300" fill="none" className={cn("text-navy", className)} aria-hidden="true">
        <rect data-draw x="20" y="20" width="360" height="260" stroke="currentColor" strokeWidth="1" />
        <rect data-draw x="20" y="20" width="140" height="120" stroke="currentColor" strokeWidth="0.6" />
        <rect data-draw x="160" y="20" width="220" height="80" stroke="currentColor" strokeWidth="0.6" />
        <rect data-draw x="200" y="140" width="140" height="100" stroke="currentColor" strokeWidth="0.6" strokeDasharray="4 4" />
        <path data-draw d="M20 200 H160 V280" stroke="currentColor" strokeWidth="0.6" />
        <path data-draw d="M90 140 A 30 30 0 0 1 120 170" stroke="currentColor" strokeWidth="0.5" />
        <path data-draw d="M0 150 H400 M200 0 V300" stroke="currentColor" strokeWidth="0.3" opacity="0.5" />
        <circle data-draw cx="270" cy="190" r="28" stroke="currentColor" strokeWidth="0.5" />
      </svg>
    );
  }

  return (
    <svg ref={ref} viewBox="0 0 600 260" fill="none" className={cn("text-navy", className)} aria-hidden="true">
      <path data-draw d="M0 240 H600" stroke="currentColor" strokeWidth="1" />
      <path data-draw d="M50 240 V90 H390 V240" stroke="currentColor" strokeWidth="0.8" />
      <path data-draw d="M90 240 V135 H235 V240" stroke="currentColor" strokeWidth="0.7" />
      <path data-draw d="M265 240 V120 H355 V240" stroke="currentColor" strokeWidth="0.7" />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} data-draw d={`M${415 + i * 20} 95 V235`} stroke="currentColor" strokeWidth="0.45" opacity="0.65" />
      ))}
      <path data-draw d="M405 90 H560 V240 H405" stroke="currentColor" strokeWidth="0.8" />
      <path data-draw d="M0 252 H600" stroke="currentColor" strokeWidth="0.35" strokeDasharray="3 6" />
    </svg>
  );
}
