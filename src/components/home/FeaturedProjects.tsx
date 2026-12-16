"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { projects as defaultProjects } from "@/data/projects";
import { sectors } from "@/data/sectors";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

const FILTERS = [
  { slug: "all", title: "All" },
  ...sectors.map((s) => ({ slug: s.slug, title: s.title })),
];

const PORTFOLIO_LAYOUT = [
  { col: "lg:col-span-7", aspect: "aspect-[16/10]" },
  { col: "lg:col-span-4 lg:col-start-9 lg:mt-16", aspect: "aspect-[4/5]" },
  { col: "lg:col-span-5", aspect: "aspect-[4/5]" },
  { col: "lg:col-span-7 lg:mt-12", aspect: "aspect-[16/10]" },
  { col: "lg:col-span-9 lg:col-start-2", aspect: "aspect-[16/9] lg:aspect-[21/9]" },
  { col: "lg:col-span-6 lg:col-start-4", aspect: "aspect-[16/10]" },
];

export function FeaturedProjects({
  limit,
  showHeader = true,
  projects = defaultProjects,
}: {
  limit?: number;
  showHeader?: boolean;
  projects?: Project[];
}) {
  const [filter, setFilter] = useState("all");
  const list = projects
    .filter((p) => filter === "all" || p.category === filter)
    .slice(0, limit ?? projects.length);
  const useAsymmetric = list.length > 2;

  return (
    <section className="bg-grey-light py-16 lg:py-28" aria-labelledby="projects-title">
      <div className="wrap">
        {showHeader && (
          <div className="flex flex-col justify-between gap-6 border-b border-grey-border pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <ChapterEyebrow index="↗" label="Projects" />
              <h2 id="projects-title" className="type-lg mt-4 text-navy-deep">
                Selected Work
              </h2>
            </div>
            {limit && (
              <EditorialLink href="/projects" tone="dark">
                View all projects
              </EditorialLink>
            )}
          </div>
        )}

        <div
          role="tablist"
          aria-label="Filter projects by sector"
          className="-mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none]"
        >
          {FILTERS.map((f) => (
            <button
              key={f.slug}
              role="tab"
              aria-selected={filter === f.slug}
              onClick={() => setFilter(f.slug)}
              className={cn(
                "min-h-10 shrink-0 rounded-xl border px-4 text-xs font-semibold transition-colors",
                filter === f.slug
                  ? "border-navy bg-navy text-white"
                  : "border-grey-border bg-white text-text hover:border-navy/40 hover:text-navy",
              )}
            >
              {f.title}
            </button>
          ))}
        </div>

        <LayoutGroup>
          <motion.div
            layout
            className="mt-12 hidden gap-x-8 gap-y-16 sm:grid sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-20"
          >
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => {
                const slot = useAsymmetric
                  ? PORTFOLIO_LAYOUT[i % PORTFOLIO_LAYOUT.length]
                  : { col: "lg:col-span-6", aspect: "aspect-[16/10]" };

                return (
                  <motion.div
                    key={p.slug}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className={slot.col}
                  >
                    <ProjectCard project={p} index={i} aspect={slot.aspect} />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        {/* Mobile Horizontal Swipeable Project Gallery */}
        {list.length > 0 && (
          <div className="-mx-5 mt-8 sm:hidden">
            <MobileSnapSlider
              key={filter}
              label="Filtered projects"
              count={list.length}
              tone="light"
              nextLabels={list.map((p) => p.title)}
              swipeCue="Swipe projects"
            >
              {list.map((p, i) => (
                <div key={p.slug} className="w-[84vw] shrink-0 snap-start">
                  <ProjectCard project={p} index={i} aspect="aspect-[4/3]" />
                </div>
              ))}
            </MobileSnapSlider>
          </div>
        )}
        {list.length === 0 && (
          <p className="mt-10 text-muted">No sample studies in this category yet.</p>
        )}
      </div>
    </section>
  );
}
