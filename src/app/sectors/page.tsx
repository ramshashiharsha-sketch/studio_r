import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSectorsContent } from "@/lib/sectors-content-server";
import { PageHero } from "@/components/layout/PageHero";
import { RevealImage } from "@/components/animations/RevealImage";
import { RevealText } from "@/components/animations/RevealText";
import { EditorialCursor, EditorialLink } from "@/components/home/EditorialPrimitives";
import { FinalCTA } from "@/components/home/FinalCTA";
import { SectorsMobileSlider } from "@/components/sectors/SectorsMobileSlider";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sectors",
  description:
    "Apartments, independent houses, luxury villas, residential spaces, and commercial interiors designed by The Studio R.",
};

const SECTOR_COMPOSITIONS = [
  {
    imgCol: "lg:col-span-7",
    copyCol: "lg:col-span-4 lg:col-start-9",
    aspect: "aspect-[16/10]",
    from: "bottom" as const,
  },
  {
    imgCol: "lg:col-span-5 lg:col-start-8 lg:order-2",
    copyCol: "lg:col-span-5 lg:col-start-1 lg:order-1",
    aspect: "aspect-[4/5]",
    from: "right" as const,
  },
  {
    imgCol: "lg:col-span-8",
    copyCol: "lg:col-span-4",
    aspect: "aspect-[16/9]",
    from: "left" as const,
  },
  {
    imgCol: "lg:col-span-6 lg:col-start-7 lg:order-2",
    copyCol: "lg:col-span-5 lg:col-start-1 lg:order-1",
    aspect: "aspect-[4/3]",
    from: "bottom" as const,
  },
  {
    imgCol: "lg:col-span-7",
    copyCol: "lg:col-span-4 lg:col-start-9",
    aspect: "aspect-[16/10]",
    from: "left" as const,
  },
];

export default async function SectorsPage() {
  const sectorsList = await getSectorsContent();

  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow="Spaces & Sectors"
        title={
          <>
            Tailored for every
            <br />
            kind of home.
          </>
        }
        intro="From urban apartments and independent houses to expansive luxury villas and selective commercial studios, our design approach adapts to the architecture and the people within it."
        crumbs={[{ label: "Sectors" }]}
      />
      <section className="bg-grey-light pt-8 pb-24 lg:pb-36">
        <SectorsMobileSlider sectors={sectorsList} />
        <div className="wrap hidden flex-col gap-24 md:flex lg:gap-32">
          {sectorsList.map((s, i) => {
            const comp = SECTOR_COMPOSITIONS[i % SECTOR_COMPOSITIONS.length];
            const indexNum = String(i + 1).padStart(2, "0");
            const totalNum = String(sectorsList.length).padStart(2, "0");

            return (
              <article
                key={s.slug}
                className="grid items-end gap-10 border-t border-grey-border pt-12 lg:grid-cols-12"
              >
                <Link
                  href={`/sectors/${s.slug}`}
                  data-cursor="Explore"
                  className={cn("group block overflow-hidden rounded-2xl", comp.imgCol)}
                >
                  {s.image ? (
                    <RevealImage
                      src={s.image}
                      alt={s.title}
                      from={comp.from}
                      className={comp.aspect}
                      imgClassName="transition-transform duration-[1100ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                      sizes="(min-width:1024px) 58vw, 100vw"
                    />
                  ) : (
                    <div className={cn("w-full rounded-2xl bg-white", comp.aspect)} />
                  )}
                </Link>

                <div className={cn("flex flex-col", comp.copyCol)}>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-navy">
                      {indexNum} / {totalNum}
                    </span>
                    <span className="h-px w-6 bg-grey-border" aria-hidden="true" />
                    <span className="text-xs font-medium text-muted">
                      {s.tagline}
                    </span>
                  </div>

                  <RevealText
                    as="h2"
                    className="mt-5 font-serif text-[clamp(2rem,3.4vw,3rem)] leading-[1.05] font-normal text-navy-deep"
                  >
                    <Link
                      href={`/sectors/${s.slug}`}
                      className="inline-flex items-baseline gap-2 transition-colors hover:text-navy"
                    >
                      {s.title}
                      <ArrowUpRight className="size-5 opacity-60" />
                    </Link>
                  </RevealText>

                  <p className="mt-5 text-[0.98rem] leading-relaxed text-text">
                    {s.description}
                  </p>

                  <ul className="mt-7 divide-y divide-grey-border border-y border-grey-border">
                    {s.focus.map((f) => (
                      <li key={f} className="py-2.5 text-xs font-medium text-muted">
                        {f}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8">
                    <EditorialLink href={`/sectors/${s.slug}`} tone="dark">
                      Explore {s.title}
                    </EditorialLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <FinalCTA image="/images/resort-dusk.png" />
    </div>
  );
}
