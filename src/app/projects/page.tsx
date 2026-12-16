import type { Metadata } from "next";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { PageHero } from "@/components/layout/PageHero";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { FinalCTA } from "@/components/home/FinalCTA";
import { getProjectsContent } from "@/lib/projects-content-server";

export const metadata: Metadata = {
  title: "Projects",
  description: "The Studio R — Home Interiors portfolio (sample concepts during development).",
};

export default async function ProjectsPage() {
  const projectsList = await getProjectsContent();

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
      <FeaturedProjects showHeader={false} projects={projectsList} />
      <FinalCTA image={projectsList[0]?.cover || "/images/villa-day.png"} />
    </div>
  );
}
