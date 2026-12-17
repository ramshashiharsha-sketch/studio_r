"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Mail, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { site } from "@/data/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { RevealText } from "@/components/animations/RevealText";
import { ChapterEyebrow, EditorialLink } from "@/components/home/EditorialPrimitives";
import { DEFAULT_HOME_CONTENT, type ContactContent } from "@/lib/home-content";
import { cn, whatsappLink } from "@/lib/utils";

const SCOPE_OPTIONS = [
  "Complete Home Interiors",
  "Living & Dining",
  "Modular Kitchen",
  "Bedroom & Wardrobe",
  "Commercial Interiors",
] as const;

export function HomeContact({
  content = DEFAULT_HOME_CONTENT.contact,
}: {
  content?: ContactContent;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const [selectedScope, setSelectedScope] = useState<string>("Complete Home Interiors");
  const [city, setCity] = useState("");

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        if (bgRef.current) {
          gsap.fromTo(
            bgRef.current,
            { yPercent: -6, scale: 1.08 },
            {
              yPercent: 6,
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        gsap.from("[data-contact-fade]", {
          y: 26,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
          },
        });
      });

      mm.add("(max-width: 767px)", () => {
        gsap.from("[data-contact-fade]", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 88%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  const whatsappMessage = `Hello The Studio R, I'd like to discuss ${selectedScope}${
    city.trim() ? ` in ${city.trim()}` : ""
  }.`;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative overflow-hidden bg-white pt-28 pb-16 text-text lg:pt-40 lg:pb-20"
    >
      {/* Architectural Interior Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div ref={bgRef} className="absolute inset-[-8%] will-change-transform">
          {content.photo && (
            <Image
              src={content.photo}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-[0.12]"
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/85 to-white" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/70 to-navy-tint/80" />
      </div>

      <div className="wrap relative z-10">
        <div className="border-b border-grey-border pb-6">
          <ChapterEyebrow index="07" label="Begin Your Interior" />
        </div>

        <div className="mt-12 grid items-end gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Oversized Headline & Primary Contact Links */}
          <div className="lg:col-span-7">
            <RevealText
              as="h2"
              className="font-serif text-[clamp(2.2rem,4.7vw,4.25rem)] leading-[1.0] font-normal tracking-[-0.02em] text-navy-deep"
            >
              <span id="contact-heading">
                {content.heading === DEFAULT_HOME_CONTENT.contact.heading ? (
                  <>
                    Let&apos;s Shape a Home{" "}
                    <span className="italic font-normal text-navy">Worth Living In.</span>
                  </>
                ) : (
                  content.heading
                )}
              </span>
            </RevealText>

            <p data-contact-fade className="lede mt-7 max-w-xl text-muted">
              {content.description}
            </p>

            <div data-contact-fade className="mt-10 flex flex-wrap items-center gap-8">
              <EditorialLink href="/contact">
                Start a Conversation
              </EditorialLink>

              <Link
                href="/start-your-project"
                className="group inline-flex items-center gap-2 rounded-xl border border-navy/30 bg-white px-5 py-3 text-xs font-semibold tracking-[0.06em] text-navy transition-colors duration-300 hover:border-navy hover:bg-navy hover:text-white"
              >
                Project Brief Form
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            {/* Direct Channels */}
            <div
              data-contact-fade
              className="mt-14 grid gap-6 border-t border-grey-border pt-8 sm:grid-cols-3"
            >
              <a
                href={whatsappLink(site.whatsapp, whatsappMessage)}
                target="_blank"
                rel="noreferrer"
                data-cursor="Chat"
                className="group flex items-start gap-3 text-navy-deep transition-colors hover:text-navy"
              >
                <WhatsAppIcon className="mt-0.5 size-4 text-[#25D366]" />
                <div>
                  <span className="block text-xs font-semibold text-muted">WhatsApp</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium">
                    Direct studio chat
                    <ArrowUpRight className="size-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </a>

              <a
                href={`tel:${site.phone.replace(/\s/g, "")}`}
                className="group flex items-start gap-3 text-navy-deep transition-colors hover:text-navy"
              >
                <Phone className="mt-0.5 size-4 shrink-0 text-navy" />
                <div>
                  <span className="block text-xs font-semibold text-muted">Telephone</span>
                  <span className="mt-1 block text-sm font-medium">{site.phone}</span>
                </div>
              </a>

              <a
                href={`mailto:${site.email}`}
                className="group flex items-start gap-3 text-navy-deep transition-colors hover:text-navy"
              >
                <Mail className="mt-0.5 size-4 shrink-0 text-navy" />
                <div>
                  <span className="block text-xs font-semibold text-muted">Email</span>
                  <span className="mt-1 block text-sm font-medium">{site.email}</span>
                </div>
              </a>
            </div>
          </div>

          {/* Interactive Architectural Enquiry Preview */}
          <div data-contact-fade className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-navy bg-navy p-6 shadow-[0_34px_70px_-36px_rgba(6,28,64,0.7)] sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4">
                <span className="font-mono text-xs font-semibold text-white">
                  Quick Enquiry Preview
                </span>
                <span className="text-xs text-slate-light">{site.hours}</span>
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold text-slate-light">1. Interior Scope</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SCOPE_OPTIONS.map((option) => {
                    const active = selectedScope === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedScope(option)}
                        className={cn(
                          "min-h-10 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-200",
                          active
                            ? "border-white bg-white text-navy"
                            : "border-white/20 bg-navy-deep/50 text-slate-light hover:border-white/60 hover:text-white",
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6">
                <label htmlFor="home-contact-city" className="block text-xs font-semibold text-slate-light">
                  2. Residence City (Optional)
                </label>
                <input
                  id="home-contact-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Hyderabad, Bengaluru, Mumbai"
                  className="mt-2.5 w-full border-b border-white/25 bg-transparent py-2.5 text-sm text-white placeholder:text-slate-light/50 focus:border-white focus:outline-none"
                />
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="group inline-flex flex-1 items-center justify-between rounded-xl bg-white px-5 py-3.5 text-xs font-semibold text-navy transition-colors hover:bg-navy-tint"
                >
                  <span>Book a Consultation</span>
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <a
                  href={whatsappLink(site.whatsapp, whatsappMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 px-4 py-3.5 text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
                >
                  <WhatsAppIcon className="size-4 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-grey-border pt-8 text-xs text-muted sm:flex-row sm:items-center">
          <span>The Studio R — Home Interiors</span>
          <span>Living Rooms · Bedrooms · Modular Kitchens · Wardrobes · Complete Homes</span>
        </div>
      </div>
    </section>
  );
}
