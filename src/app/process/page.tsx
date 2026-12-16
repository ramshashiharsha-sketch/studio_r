import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Process } from "@/components/home/Process";
import { ChapterEyebrow, EditorialCursor } from "@/components/home/EditorialPrimitives";
import { RevealText } from "@/components/animations/RevealText";
import { FinalCTA } from "@/components/home/FinalCTA";

export const metadata: Metadata = {
  title: "Process",
  description: "Seven stages from discovery to handover.",
};

const models = [
  {
    t: "Complete turnkey interiors",
    d: "One studio from concept brief to styled handover. The Studio R designs, specifies, coordinates and executes with single-point accountability.",
    best: "Homeowners seeking cohesive design and supervised delivery.",
  },
  {
    t: "Design & detailing",
    d: "Spatial planning, 3D concept direction, material boards, lighting, and complete joinery working drawings.",
    best: "Clients working with their own preferred site team.",
  },
  {
    t: "Focused room & joinery",
    d: "Tailored modular kitchens, walk-in wardrobes, living rooms, or master bedroom suites executed with full material coordination.",
    best: "Targeted upgrades and bespoke joinery transformations.",
  },
];

export default function ProcessPage() {
  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow="Process"
        title={
          <>
            Clarity at
            <br />
            every stage.
          </>
        }
        intro="A defined route from first conversation to handover, with clear outputs and decisions recorded at every step."
        crumbs={[{ label: "Process" }]}
        image="/images/construction-early.png"
        imageAlt="Concrete frame in early construction — visualisation"
      />
      <div className="bg-grey-light">
        <Process />
      </div>

      {/* Engagement Models */}
      <section className="bg-grey-light py-24 text-text lg:py-36">
        <div className="wrap">
          <div className="border-b border-grey-border pb-8">
            <ChapterEyebrow index="02" label="Engagement Models" />
            <RevealText
              as="h2"
              className="mt-6 font-serif text-[clamp(2rem,4.5vw,3.75rem)] leading-[1.03] font-normal text-navy-deep"
            >
              Flexible, by Design.
            </RevealText>
          </div>

          <div className="mt-12 divide-y divide-grey-border border-b border-grey-border">
            {models.map((m, i) => (
              <article key={m.t} className="grid gap-6 py-10 lg:grid-cols-12 lg:items-baseline lg:gap-10">
                <span className="font-mono text-xs text-muted lg:col-span-1">
                  0{i + 1}
                </span>
                <h3 className="font-serif text-3xl font-normal text-navy-deep lg:col-span-4">{m.t}</h3>
                <p className="text-sm leading-relaxed text-muted lg:col-span-4">{m.d}</p>
                <p className="text-xs leading-relaxed text-muted/85 lg:col-span-3">
                  <span className="block font-semibold text-navy-deep">Best for</span>
                  <span className="mt-1 block">{m.best}</span>
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA />
    </div>
  );
}
