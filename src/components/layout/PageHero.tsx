import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { RevealImage } from "@/components/animations/RevealImage";
import { RevealText } from "@/components/animations/RevealText";

interface Crumb {
  label: string;
  href?: string;
}

interface Props {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  image?: string;
  imageAlt?: string;
  imageLabel?: string;
  crumbs?: Crumb[];
  layout?: "split" | "stacked";
  children?: React.ReactNode;
}

/** Shared inner-page architectural editorial header. */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  imageAlt = "",
  imageLabel,
  crumbs,
  children,
}: Props) {
  return (
    <section className="bg-gradient-to-b from-navy-tint via-white to-white pt-26 pb-12 sm:pt-30 lg:pt-38 lg:pb-16">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grey-border pb-5">
          {crumbs ? (
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted">
                <li>
                  <Link href="/" className="transition-colors hover:text-navy">
                    Home
                  </Link>
                </li>
                {crumbs.map((c) => (
                  <li key={c.label} className="flex items-center gap-1.5">
                    <ChevronRight className="size-3.5 text-muted/60" />
                    {c.href ? (
                      <Link href={c.href} className="transition-colors hover:text-navy">
                        {c.label}
                      </Link>
                    ) : (
                      <span className="font-semibold text-navy-deep" aria-current="page">
                        {c.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          ) : (
            <span />
          )}

          <p className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.06em] text-navy">
            <span className="h-px w-6 bg-navy/40" aria-hidden="true" />
            {eyebrow}
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <RevealText
              as="h1"
              mode="words"
              scroll={false}
              className="font-serif text-[clamp(2.35rem,4.9vw,4.35rem)] leading-[1.01] font-normal tracking-[-0.02em] text-navy-deep"
            >
              {title}
            </RevealText>
          </div>
          {intro && (
            <p className="lede text-text lg:col-span-5 lg:pb-2">{intro}</p>
          )}
        </div>

        {children}
      </div>

      {image && (
        <div className="wrap mt-12 lg:mt-16">
          <RevealImage
            src={image}
            alt={imageAlt}
            preload
            className="aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-[16/9] lg:aspect-[21/9]"
            label={imageLabel}
            parallax={8}
          />
        </div>
      )}
    </section>
  );
}
