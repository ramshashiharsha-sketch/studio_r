import type { Metadata } from "next";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";
import { ChapterEyebrow, EditorialCursor } from "@/components/home/EditorialPrimitives";
import { Button } from "@/components/ui/Button";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Contact", description: "Contact The Studio R." };

export default function ContactPage() {
  const rows = [
    { k: "Email", v: site.email, href: `mailto:${site.email}` },
    { k: "Phone", v: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    { k: "WhatsApp", v: "Message us", href: whatsappLink(site.whatsapp) },
    { k: "Hours", v: site.hours },
  ];
  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Let&apos;s talk
            <br />
            about your space.
          </>
        }
        intro="For new projects, the project enquiry gives us everything we need. For anything else, write to us here."
        crumbs={[{ label: "Contact" }]}
      />
      <section className="bg-grey-light pt-10 pb-20 sm:pb-28 lg:pb-40">
        <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-4">
            <ChapterEyebrow index="01" label="Studio" />
            <dl className="mt-8 border-t border-grey-border">
              {rows.map((r) => (
                <div
                  key={r.k}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-grey-border py-5"
                >
                  <dt className="text-xs font-semibold text-muted">{r.k}</dt>
                  <dd className="min-w-0 break-all text-right text-sm text-navy-deep sm:break-normal">
                    {r.href ? (
                      <a
                        href={r.href}
                        target={r.href.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer"
                        className="transition-colors hover:text-navy"
                      >
                        {r.v}
                      </a>
                    ) : (
                      r.v
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <address className="mt-8 text-sm leading-relaxed not-italic text-text">
              {site.address.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
            <div className="mt-10 flex flex-col gap-3">
              <Button href="/start-your-project">Start Your Project</Button>
              <a
                href={whatsappLink(site.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl border border-navy/25 bg-white px-6 py-3 text-[0.95rem] font-semibold text-navy-deep transition-colors hover:border-navy hover:bg-navy-tint/40"
              >
                <MessageCircle className="size-4 text-navy" strokeWidth={1.6} /> WhatsApp{" "}
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ChapterEyebrow index="02" label="General Enquiry" />
            <div className="mt-8 rounded-2xl border border-grey-border bg-white p-6 sm:p-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
