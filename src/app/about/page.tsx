import type { Metadata } from "next";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutPhilosophy } from "@/components/about/AboutPhilosophy";
import { AboutApproach } from "@/components/about/AboutApproach";
import { AboutCommitment } from "@/components/about/AboutCommitment";
import { AboutClosing } from "@/components/about/AboutClosing";
import { getAboutPageContent } from "@/lib/about-content-server";

export const metadata: Metadata = {
  title: "About",
  description:
    "The Studio R — Home Interiors creates tailored residential interiors, modular kitchens, wardrobes, and turnkey homes across India.",
};

export default async function AboutPage() {
  const content = await getAboutPageContent();

  return (
    <div data-editorial-root>
      <EditorialCursor />
      <AboutHero content={content.hero} />
      <AboutPhilosophy content={content.philosophy} />
      <AboutApproach content={content.approach} />
      <AboutCommitment content={content.commitment} />
      <AboutClosing content={content.closing} />
    </div>
  );
}
