import Image from "next/image";
import Link from "next/link";
import { sectors as defaultSectors } from "@/data/sectors";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Stagger } from "@/components/animations/Stagger";
import type { Sector } from "@/types";

export function Sectors({
  sectors = defaultSectors,
}: {
  sectors?: Sector[];
}) {
  return (
    <section className="bg-white py-20 lg:py-28" aria-labelledby="sectors-title">
      <div className="wrap">
        <div className="max-w-2xl">
          <SectionLabel>Sectors</SectionLabel>
          <h2 id="sectors-title" className="type-lg mt-4 text-navy-deep">
            Built for how people live, work and gather
          </h2>
        </div>
        <Stagger className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6" y={24}>
          {sectors.map((s) => (
            <Link
              key={s.slug}
              href={`/sectors/${s.slug}`}
              data-stagger
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl sm:aspect-[4/3]"
            >
              {s.image && (
                <Image
                  src={s.image}
                  alt={`${s.title} — visualisation`}
                  fill
                  sizes="(min-width:1024px) 33vw, 50vw"
                  className="grade object-cover transition-transform duration-700 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-navy-deep/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <h3 className="font-sans text-lg font-semibold text-white sm:text-xl">{s.title}</h3>
                <p className="mt-1 hidden text-sm text-slate-light sm:block">{s.tagline}</p>
              </div>
            </Link>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
