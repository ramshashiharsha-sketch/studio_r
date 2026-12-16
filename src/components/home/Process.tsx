"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { processSteps } from "@/data/content";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/utils";

/** Interactive stepper: pick a stage to see what happens and what you receive. */
export function Process() {
  const [active, setActive] = useState(0);
  const step = processSteps[active];

  return (
    <section className="py-20 lg:py-28" aria-labelledby="process-title">
      <div className="wrap">
        <div className="max-w-2xl">
          <SectionLabel>Our process</SectionLabel>
          <h2 id="process-title" className="type-lg mt-4 text-navy-deep">
            Seven clear stages, from first idea to handover
          </h2>
        </div>

        {/* Mobile horizontal pill selector */}
        <div
          role="tablist"
          aria-label="Project stages"
          className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:hidden"
        >
          {processSteps.map((s, i) => (
            <button
              key={s.number}
              role="tab"
              aria-selected={i === active}
              aria-controls="process-panel"
              onClick={() => setActive(i)}
              className={cn(
                "shrink-0 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors",
                i === active
                  ? "border-navy bg-navy text-white"
                  : "border-grey-border bg-white text-text",
              )}
            >
              {s.number} · {s.title}
            </button>
          ))}
        </div>

        {/* Desktop & Tablet 7-stage stepper */}
        <div
          role="tablist"
          aria-label="Project stages"
          className="relative mt-12 hidden grid-cols-7 gap-2 md:grid"
        >
          <span className="absolute top-5 right-[7%] left-[7%] h-0.5 bg-grey-border" aria-hidden />
          <motion.span
            className="absolute top-5 left-[7%] h-0.5 origin-left bg-navy"
            animate={{ width: `${(active / (processSteps.length - 1)) * 86}%` }}
            transition={{ duration: 0.5 }}
            aria-hidden
          />
          {processSteps.map((s, i) => (
            <button
              key={s.number}
              role="tab"
              aria-selected={i === active}
              aria-controls="process-panel"
              onClick={() => setActive(i)}
              className="relative flex min-h-11 flex-col items-center gap-2.5 text-center"
            >
              <span
                className={cn(
                  "flex size-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all",
                  i < active
                    ? "border-navy bg-navy text-white"
                    : i === active
                      ? "border-navy bg-white text-navy ring-4 ring-navy/10"
                      : "border-grey-border bg-white text-muted",
                )}
              >
                {i < active ? <Check className="size-4" strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={cn(
                  "text-xs leading-snug font-medium lg:text-sm",
                  i === active ? "font-semibold text-navy-deep" : "text-muted",
                )}
              >
                {s.title}
              </span>
            </button>
          ))}
        </div>

        <div id="process-panel" role="tabpanel" className="card mt-8 p-6 sm:p-8 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid gap-8 md:grid-cols-12"
            >
              <div className="md:col-span-7">
                <p className="text-sm font-semibold text-navy">
                  Stage {active + 1} of {processSteps.length}
                </p>
                <h3 className="type-md mt-2 text-navy-deep">{step.title}</h3>
                <p className="mt-4 text-text">{step.text}</p>
              </div>
              <div className="md:col-span-5">
                <p className="text-sm font-semibold text-navy-deep">What you receive</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {step.outputs.map((o) => (
                    <li
                      key={o}
                      className="flex items-center gap-2.5 rounded-xl border border-grey-border bg-grey-light px-4 py-3 text-[0.95rem] text-navy-deep"
                    >
                      <Check className="size-4 shrink-0 text-navy" strokeWidth={2.5} /> {o}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex justify-between border-t border-grey-border pt-5">
            <button
              onClick={() => setActive((a) => Math.max(0, a - 1))}
              disabled={active === 0}
              className="min-h-10 rounded-xl px-4 text-sm font-semibold text-text transition-colors hover:bg-grey-light disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              onClick={() => setActive((a) => Math.min(processSteps.length - 1, a + 1))}
              disabled={active === processSteps.length - 1}
              className="min-h-10 rounded-xl px-4 text-sm font-semibold text-navy transition-colors hover:bg-navy-tint disabled:opacity-40"
            >
              Next stage →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
