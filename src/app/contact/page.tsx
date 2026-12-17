import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { PageHero } from "@/components/layout/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";
import { ChapterEyebrow, EditorialCursor } from "@/components/home/EditorialPrimitives";
import { Button } from "@/components/ui/Button";
import { getContactContent } from "@/lib/contact-content-server";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Contact", description: "Contact The Studio R." };

export default async function ContactPage() {
  const content = await getContactContent();
  const headingLines = content.heading.split("\n").filter(Boolean);

  const rows = [
    { k: "Email", v: content.email, href: `mailto:${content.email}` },
    { k: "Phone", v: content.phone, href: `tel:${content.phone.replace(/\s/g, "")}` },
    { k: "WhatsApp", v: "Message us", href: whatsappLink(content.whatsapp) },
    { k: "Hours", v: content.hours },
  ];

  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow={content.eyebrow}
        title={
          <>
            {headingLines.map((line, idx) => (
              <span key={`${line}-${idx}`}>
                {idx > 0 && <br />}
                {line}
              </span>
            ))}
          </>
        }
        intro={content.intro}
        crumbs={[{ label: "Contact" }]}
        image={content.heroImage || undefined}
        imageAlt={content.heroImage ? "The Studio R — Contact" : undefined}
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
              {content.address.map((l, idx) => (
                <span key={`${l}-${idx}`} className="block">
                  {l}
                </span>
              ))}
            </address>
            {content.studioImage && (
              <div className="mt-8 relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-grey-border bg-white">
                <Image
                  src={content.studioImage}
                  alt="The Studio R studio space"
                  fill
                  sizes="(min-width:1024px) 28vw, 100vw"
                  className="grade object-cover"
                />
              </div>
            )}
            <div className="mt-10 flex flex-col gap-3">
              <Button href="/start-your-project">Start Your Project</Button>
              <a
                href={whatsappLink(content.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl border border-navy/25 bg-white px-6 py-3 text-[0.95rem] font-semibold text-navy-deep transition-colors hover:border-navy hover:bg-navy-tint/40"
              >
                <WhatsAppIcon className="size-4 text-[#25D366]" /> WhatsApp{" "}
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ChapterEyebrow index="02" label={content.enquiryLabel} />
            <div className="mt-8 rounded-2xl border border-grey-border bg-white p-6 sm:p-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
