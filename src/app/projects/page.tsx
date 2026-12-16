import type { Metadata } from "next";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { PageHero } from "@/components/layout/PageHero";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { FinalCTA } from "@/components/home/FinalCTA";

export const metadata: Metadata = {
  title: "Projects",
  description: "The Studio R — Home Interiors portfolio (sample concepts during development).",
};

export default function ProjectsPage() {
  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow="Project Gallery"
        title={
          <>
            Interior studies
            <br />
            across residences.
          </>
        }
        intro="All project studies currently displayed are illustrative sample concepts prepared during development. Verified completed projects will replace them as photography is published."
        crumbs={[{ label: "Projects" }]}
      />
      <FeaturedProjects showHeader={false} />
      <FinalCTA image="/images/villa-day.png" />
    </div>
  );
}
