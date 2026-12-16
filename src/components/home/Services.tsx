import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { services } from "@/data/services";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Stagger } from "@/components/animations/Stagger";
import { TextLink } from "@/components/ui/Button";

export function Services() {
  return (
    <section className="bg-white py-20 lg:py-28" aria-labelledby="services-title">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <SectionLabel>Our services</SectionLabel>
            <h2 id="services-title" className="type-lg mt-4 text-navy-deep">
              Everything your home interior needs, in one place
            </h2>
          </div>
          <TextLink href="/services">All services</TextLink>
        </div>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" y={30}>
          {services.map((s) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              data-stagger
              className="group flex flex-col overflow-hidden rounded-2xl border border-grey-border bg-grey-light transition-shadow duration-300 hover:shadow-[0_24px_50px_-32px_rgba(8,41,91,0.45)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={s.image}
                  alt={`${s.title} — visualisation`}
                  fill
                  sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  className="grade object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-sans text-xl font-semibold text-navy-deep">{s.title}</h3>
                <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{s.short}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                  Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
