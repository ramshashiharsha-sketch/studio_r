import type { Metadata } from "next";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutPhilosophy } from "@/components/about/AboutPhilosophy";
import { AboutApproach } from "@/components/about/AboutApproach";
import { AboutCommitment } from "@/components/about/AboutCommitment";
import { AboutClosing } from "@/components/about/AboutClosing";

export const metadata: Metadata = {
  title: "About",
  description:
    "The Studio R — Home Interiors creates tailored residential interiors, modular kitchens, wardrobes, and turnkey homes across India.",
};

export default function AboutPage() {
  return (
    <div data-editorial-root>
      <EditorialCursor />
      <AboutHero />
      <AboutPhilosophy />
      <AboutApproach />
      <AboutCommitment />
      <AboutClosing />
    </div>
  );
}
