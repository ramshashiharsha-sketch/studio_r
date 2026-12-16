import { ChapterEyebrow, ClipFrame } from "@/components/home/EditorialPrimitives";
import { RevealText } from "@/components/animations/RevealText";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";

const LAYERS = [
  {
    num: "01",
    name: "Spatial Planning",
    text: "Circulation, daylight orientation, furniture proportions, and room-by-room clarity.",
  },
  {
    num: "02",
    name: "Services & Lighting",
    text: "Electrical points, false ceilings, AC slots, and layered warm lighting coordinated early.",
  },
  {
    num: "03",
    name: "Material Curation",
    text: "Natural marble, oak veneers, matte navy lacquers, and performance fabrics reviewed on physical boards.",
  },
  {
    num: "04",
    name: "Bespoke Joinery",
    text: "Modular kitchens, walk-in wardrobes, and wall panelling detailed down to shadow gaps.",
  },
  {
    num: "05",
    name: "Site Execution & Styling",
    text: "Supervised installation, snagging, soft furnishings, and move-in ready handover.",
  },
];

/** How the interior layers connect from plan to handover. */
export function Capability() {
  return (
    <section className="bg-white py-20 text-text lg:py-32" aria-labelledby="cap-title">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 border-b border-grey-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <ChapterEyebrow index="↗" label="How We Deliver" />
            <RevealText
              as="h2"
              className="mt-5 font-serif text-[clamp(1.9rem,3.6vw,3.25rem)] leading-[1.04] font-normal tracking-[-0.015em] text-navy-deep"
            >
              <span id="cap-title">
                One Vision. Refined Craft.{" "}
                <span className="italic font-normal text-navy">Enduring Execution.</span>
              </span>
            </RevealText>
          </div>
          <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">
            Every layer of a home interior depends on the next. The Studio R leads design, detailing, and supervision while coordinating vetted specialist craftsmen under one standard.
          </p>
        </div>

        {/* Desktop Ledger + Visual Plate */}
        <div className="mt-14 hidden items-start gap-12 lg:grid lg:grid-cols-12">
          <ol className="divide-y divide-grey-border border-b border-grey-border lg:col-span-7">
            {LAYERS.map((layer) => (
              <li key={layer.num} className="grid grid-cols-12 items-baseline gap-4 py-6">
                <span className="col-span-2 font-mono text-xs font-semibold text-navy">
                  {layer.num}
                </span>
                <h3 className="col-span-4 font-serif text-2xl font-normal text-navy-deep">
                  {layer.name}
                </h3>
                <p className="col-span-6 text-sm leading-relaxed text-muted">
                  {layer.text}
                </p>
              </li>
            ))}
          </ol>

          <div className="lg:col-span-5">
            <ClipFrame
              src="/images/facade-fins.png"
              alt="Architectural façade fins and material precision — visualisation"
              className="aspect-[4/4.2] w-full"
              from="right"
              parallax={8}
              sizes="(min-width: 1024px) 38vw, 100vw"
            />
          </div>
        </div>

        {/* Mobile Slider */}
        <div className="-mx-5 mt-10 lg:hidden">
          <MobileSnapSlider
            label="Delivery layers"
            count={LAYERS.length}
            tone="light"
            nextLabels={LAYERS.map((s) => s.name)}
            swipeCue="Swipe layers"
          >
            {LAYERS.map((layer) => (
              <div
                key={layer.num}
                className="w-[82vw] max-w-[380px] shrink-0 snap-start rounded-2xl border border-grey-border bg-grey-light p-6"
              >
                <span className="font-mono text-xs font-semibold text-navy">
                  Layer {layer.num}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-normal text-navy-deep">
                  {layer.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {layer.text}
                </p>
              </div>
            ))}
          </MobileSnapSlider>
        </div>
      </div>
    </section>
  );
}
