"use client";

import { useState } from "react";
import { insights as defaultInsights } from "@/data/content";
import { InsightCard } from "@/components/home/Insights";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import type { Insight } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Mobile horizontal swipeable article gallery for the Insights archive page.
 */
export function InsightsMobileGallery({
  insights = defaultInsights,
}: {
  insights?: Insight[];
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="md:hidden">
      <MobileSnapSlider
        label="Studio insights"
        count={insights.length}
        tone="light"
        nextLabels={insights.map((p) => p.title)}
        swipeCue="Swipe articles"
        onActiveChange={setActive}
      >
        {insights.map((post, idx) => (
          <div
            key={post.slug}
            className={cn(
              "w-[84vw] max-w-[440px] shrink-0 snap-start transition-[transform,opacity] duration-500 ease-[var(--ease-out-soft)]",
              idx === active ? "scale-100 opacity-100" : "scale-[0.97] opacity-80",
            )}
          >
            <InsightCard post={post} />
          </div>
        ))}
      </MobileSnapSlider>
    </div>
  );
}
