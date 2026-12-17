import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { projects as defaultProjects } from "@/data/projects";
import { getProjectBySlug, getProjectsContent } from "@/lib/projects-content-server";
import { getSectorsContent } from "@/lib/sectors-content-server";
import { PageHero } from "@/components/layout/PageHero";
import { ChapterEyebrow, EditorialCursor } from "@/components/home/EditorialPrimitives";
import { RevealText } from "@/components/animations/RevealText";
import { RevealImage } from "@/components/animations/RevealImage";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import { FinalCTA } from "@/components/home/FinalCTA";
import { cn } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return defaultProjects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  return p ? { title: `${p.title}${p.sample ? " (Sample)" : ""}`, description: p.summary } : {};
}

const GALLERY = [
  "lg:col-span-8 aspect-[16/10]",
  "lg:col-span-4 aspect-[4/5] lg:mt-20",
  "lg:col-span-5 aspect-[4/5]",
  "lg:col-span-7 aspect-[16/11] lg:mt-16",
];

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const [projectsList, sectorsList] = await Promise.all([
    getProjectsContent(),
    getSectorsContent(),
  ]);
  const p = projectsList.find((item) => item.slug === slug);
  if (!p) notFound();
  const sector = sectorsList.find((s) => s.slug === p.category);
  const related = projectsList
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 2);
  const galleryPhotos = p.gallery.filter(Boolean);

  const facts = [
    { k: "Typology", v: sector?.title ?? p.category },
    { k: "Location", v: p.location },
    { k: "Area", v: p.area },
    { k: "Status", v: p.sample ? "Sample study" : p.year },
  ];

  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow={`${sector?.title ?? ""} — ${p.location}`}
        title={p.title}
        intro={p.summary}
        crumbs={[{ label: "Projects", href: "/projects" }, { label: p.title }]}
        image={p.cover}
        imageAlt={`${p.title} — interior study`}
        imageLabel={p.sample ? "Sample study" : undefined}
      >
        {p.sample && (
          <p className="mt-8 inline-block rounded-xl border border-navy/20 bg-navy-tint px-4 py-2 text-xs font-medium text-navy sm:text-sm">
            Illustrative sample study for development — not a completed client project.
          </p>
        )}
        <dl className="mt-8 grid grid-cols-2 border-y border-grey-border sm:mt-10 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.k} className="border-b border-grey-border py-5 pr-4 md:border-b-0">
              <dt className="text-xs font-semibold text-muted">{f.k}</dt>
              <dd className="mt-1.5 font-serif text-xl font-normal text-navy-deep">{f.v}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <section className="bg-grey-light py-20 text-text sm:py-24 lg:py-32">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <ChapterEyebrow index="01" label="The Spatial Brief" />
            <RevealText
              as="p"
              className="mt-8 font-serif text-[clamp(1.4rem,2.3vw,2.1rem)] leading-[1.25] font-normal text-navy-deep"
            >
              {p.description}
            </RevealText>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h2 className="text-xs font-semibold tracking-[0.06em] text-navy">Scope of Work</h2>
            <ul className="mt-6 border-t border-grey-border">
              {p.scope.map((s) => (
                <li key={s} className="border-b border-grey-border py-3.5 text-[0.95rem] text-text">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-28" aria-label="Gallery">
        {/* Mobile Swipeable Gallery */}
        <div className="md:hidden">
          <MobileSnapSlider
            label={`${p.title} gallery`}
            count={galleryPhotos.length}
            tone="light"
            swipeCue="Swipe gallery"
          >
            {galleryPhotos.map((g, i) => (
              <div
                key={`${g}-${i}`}
                className="relative aspect-[4/3] w-[86vw] max-w-[460px] shrink-0 snap-start overflow-hidden rounded-2xl bg-grey-light"
              >
                <Image
                  src={g}
                  alt={`${p.title} — view ${i + 1}`}
                  fill
                  sizes="88vw"
                  className="grade object-cover"
                />
              </div>
            ))}
          </MobileSnapSlider>
        </div>

        {/* Desktop & Tablet Asymmetric Gallery */}
        <div className="wrap hidden gap-6 md:grid lg:grid-cols-12 lg:gap-8">
          {galleryPhotos.map((g, i) => (
            <RevealImage
              key={`${g}-${i}`}
              src={g}
              alt={`${p.title} — view ${i + 1}`}
              from={i % 2 ? "right" : "bottom"}
              className={cn("w-full rounded-2xl", GALLERY[i % GALLERY.length])}
              sizes="(min-width:1024px) 60vw, 100vw"
            />
          ))}
        </div>
      </section>

      {/* Design & Execution Notes */}
      <section className="bg-navy-tint py-20 text-text sm:py-24 lg:py-32">
        <div className="wrap">
          <div className="border-b border-grey-border pb-6">
            <ChapterEyebrow index="02" label="Interior & Joinery Notes" />
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
            {[
              { h: "Design Approach", t: p.approach },
              { h: "Execution", t: p.execution },
              { h: "Detailing Focus", t: p.challenges },
            ].map((b, i) => (
              <article key={b.h} className="rounded-2xl border border-grey-border bg-white p-6 shadow-[0_22px_48px_-36px_rgba(6,28,64,0.4)] sm:p-8">
                <span className="font-mono text-xs text-navy">0{i + 1}</span>
                <h2 className="mt-4 font-serif text-2xl font-normal text-navy-deep">{b.h}</h2>
                <p className="mt-4 text-sm leading-relaxed text-muted">{b.t}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 text-text sm:py-24 lg:py-32">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-grey-border pb-6">
            <ChapterEyebrow index="03" label="Related Studies" />
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:text-navy-deep"
            >
              All projects
              <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
          <div className="mt-12 grid gap-12 md:grid-cols-2">
            {related.map((r, i) => (
              <ProjectCard key={r.slug} project={r} index={i} aspect="aspect-[16/10]" />
            ))}
          </div>
        </div>
      </section>
      <FinalCTA image={galleryPhotos[0] || p.cover || "/images/villa-day.png"} />
    </div>
  );
}
