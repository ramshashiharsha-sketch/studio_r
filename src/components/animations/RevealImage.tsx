"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface Props {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  preload?: boolean;
  /** Direction the architectural mask opens from. */
  from?: "bottom" | "left" | "right" | "top";
  /** Parallax travel in percent (0 disables). */
  parallax?: number;
  /** Small caption marking architectural notes or studies. */
  label?: string;
}

const clipFrom = {
  bottom: "inset(100% 0% 0% 0%)",
  top: "inset(0% 0% 100% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
};

export function RevealImage({
  src,
  alt,
  className,
  imgClassName,
  sizes = "100vw",
  preload,
  from = "bottom",
  parallax = 8,
  label,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !wrap.current || !inner.current) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          wrap.current,
          { clipPath: clipFrom[from] },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.45,
            ease: "expo.inOut",
            scrollTrigger: { trigger: wrap.current, start: "top 85%", once: true },
          },
        );
        gsap.fromTo(
          inner.current,
          { scale: 1.16 },
          {
            scale: 1,
            duration: 1.85,
            ease: "expo.out",
            scrollTrigger: { trigger: wrap.current, start: "top 85%", once: true },
          },
        );
        if (parallax) {
          gsap.fromTo(
            inner.current,
            { yPercent: -parallax / 2 },
            {
              yPercent: parallax / 2,
              ease: "none",
              scrollTrigger: {
                trigger: wrap.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });

      mm.add("(max-width: 767px)", () => {
        gsap.fromTo(
          wrap.current,
          { clipPath: "inset(12% 0% 0% 0%)", opacity: 0.2 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: { trigger: wrap.current, start: "top 90%", once: true },
          },
        );
        gsap.fromTo(
          inner.current,
          { scale: 1.06 },
          {
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: wrap.current, start: "top 90%", once: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: wrap },
  );

  return (
    <div ref={wrap} className={cn("relative overflow-hidden rounded-2xl bg-grey-light", className)}>
      <div ref={inner} className="absolute inset-[-6%] will-change-transform">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          unoptimized={src.startsWith("http")}
          className={cn("grade object-cover", imgClassName)}
        />
      </div>
      {label && (
        <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-lg border border-white/25 bg-navy-deep/80 px-2.5 py-1 text-[0.7rem] font-medium text-white backdrop-blur-sm">
          {label}
        </span>
      )}
    </div>
  );
}
