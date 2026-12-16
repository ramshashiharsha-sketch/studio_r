"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { testimonials } from "@/data/content";
import { SectionLabel } from "@/components/ui/SectionLabel";

/** Renders only verified testimonials. With none available, the section is omitted entirely. */
export function Testimonials() {
  const verified = testimonials.filter((t) => t.verified);
  const [i, setI] = useState(0);
  if (verified.length === 0) return null;
  const t = verified[i];
  const go = (d: number) => setI((v) => (v + d + verified.length) % verified.length);

  return (
    <section className="bg-grey-light py-28 lg:py-40" aria-roledescription="carousel" aria-label="Client testimonials">
      <div className="wrap">
        <SectionLabel>Client Words</SectionLabel>
        <div className="mt-14 min-h-[16rem]">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <blockquote className="type-md max-w-5xl text-navy-deep">“{t.quote}”</blockquote>
              <figcaption className="mt-10 eyebrow text-navy">
                {t.name} — <span className="text-muted">{t.role}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        {verified.length > 1 && (
          <div className="mt-12 flex items-center gap-3">
            <button
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="flex size-12 items-center justify-center rounded-xl border border-grey-border bg-white text-navy hover:border-navy"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="flex size-12 items-center justify-center rounded-xl border border-grey-border bg-white text-navy hover:border-navy"
            >
              <ArrowRight className="size-4" />
            </button>
            <span className="ml-4 eyebrow text-muted tabular-nums">
              {i + 1} / {verified.length}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
