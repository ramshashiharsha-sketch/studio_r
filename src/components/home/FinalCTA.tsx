import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/utils";

export function FinalCTA({
  image = "/images/hero-villa-dusk.png",
  eyebrow = "Next Step",
  title = "Let's design a home that feels unmistakably yours.",
  description = "Share your floor plan, home location, and timeline. Our interior designers respond with clear next steps — whether you need complete home interiors or a bespoke kitchen, wardrobe, or living space.",
}: {
  image?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-tint py-20 text-text lg:py-28" aria-labelledby="cta-title">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-[0.1]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-navy-tint via-navy-tint/85 to-navy-tint" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-tint/95 via-navy-tint/75 to-white/70" />
      </div>

      <div className="wrap relative z-10">
        <div className="border-b border-grey-border pb-6">
          <ChapterEyebrow index="↗" label={eyebrow} />
        </div>

        <div className="mt-10 grid items-end gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h2
              id="cta-title"
              className="font-serif text-[clamp(2rem,3.9vw,3.5rem)] leading-[1.03] font-normal tracking-[-0.015em] text-navy-deep"
            >
              {title}
            </h2>
            <p className="lede mt-5 max-w-xl text-muted">{description}</p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <EditorialLink href="/start-your-project">
                Start Your Project
              </EditorialLink>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 rounded-xl border border-navy/30 bg-white px-5 py-3 text-xs font-semibold tracking-[0.06em] text-navy transition-colors duration-300 hover:border-navy hover:bg-navy hover:text-white"
              >
                General Enquiry
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-grey-border bg-white p-6 shadow-[0_26px_56px_-36px_rgba(6,28,64,0.45)] sm:p-8">
              <p className="text-xs font-semibold text-navy">
                Direct Studio Desk
              </p>
              <ul className="mt-5 divide-y divide-grey-border text-sm">
                <li>
                  <a
                    href={`tel:${site.phone.replace(/\s/g, "")}`}
                    className="group flex items-center justify-between py-3.5 text-navy-deep transition-colors hover:text-navy"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Phone className="size-4 text-navy" />
                      {site.phone}
                    </span>
                    <ArrowUpRight className="size-3.5 opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappLink(site.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between py-3.5 text-navy-deep transition-colors hover:text-navy"
                  >
                    <span className="inline-flex items-center gap-3">
                      <WhatsAppIcon className="size-4 text-[#25D366]" />
                      WhatsApp Studio Desk
                    </span>
                    <ArrowUpRight className="size-3.5 opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${site.email}`}
                    className="group flex items-center justify-between pt-3.5 text-navy-deep transition-colors hover:text-navy"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Mail className="size-4 text-navy" />
                      {site.email}
                    </span>
                    <ArrowUpRight className="size-3.5 opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
