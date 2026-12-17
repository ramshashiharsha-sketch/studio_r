import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Logo } from "@/components/ui/Logo";
import { legalNav, mainNav, secondaryNav, site } from "@/data/site";
import { services } from "@/data/services";
import { sectors } from "@/data/sectors";
import { whatsappLink } from "@/lib/utils";

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 font-sans text-xs font-semibold tracking-[0.06em] text-white uppercase">
        {title}
      </h3>
      <ul className="flex flex-col gap-2.5 text-[0.94rem] text-slate-light">{children}</ul>
    </div>
  );
}

const linkCls = "transition-colors hover:text-white";

export function Footer() {
  return (
    <footer className="border-t border-white/15 bg-navy-deep text-white">
      <div className="wrap py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <Logo tone="light" sealClassName="size-12" />
            <p className="mt-5 max-w-sm text-[0.94rem] leading-relaxed text-slate-light">
              {site.description}
            </p>
            <ul className="mt-6 flex flex-col gap-3 text-[0.94rem]">
              <li>
                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2.5 text-white/90 transition-colors hover:text-white"
                >
                  <Phone className="size-4 text-slate-light" /> {site.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex items-center gap-2.5 text-white/90 transition-colors hover:text-white"
                >
                  <Mail className="size-4 text-slate-light" /> {site.email}
                </a>
              </li>
              <li className="inline-flex items-start gap-2.5 text-slate-light">
                <MapPin className="mt-1 size-4 shrink-0 text-slate-light" />{" "}
                {site.address.slice(1).join(", ")}
              </li>
            </ul>
            <a
              href={whatsappLink(site.whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-navy"
            >
              <WhatsAppIcon className="size-4 text-[#25D366]" /> Chat on WhatsApp
            </a>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-10 lg:col-span-8">
            <Col title="Studio">
              {[...mainNav.slice(1), ...secondaryNav.slice(0, 2)].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={linkCls}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </Col>
            <Col title="Services">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className={linkCls}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </Col>
            <Col title="Sectors">
              {sectors.map((s) => (
                <li key={s.slug}>
                  <Link href={`/sectors/${s.slug}`} className={linkCls}>
                    {s.title}
                  </Link>
                </li>
              ))}
              <li className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/12 pt-4">
                {site.social.map((s) => (
                  <a key={s.label} href={s.href} className={linkCls}>
                    {s.label}
                  </a>
                ))}
              </li>
            </Col>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/12 pt-6 text-sm text-slate-light sm:flex-row sm:items-center sm:justify-between">
          <p>© The Studio R — Home Interiors.</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {legalNav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={linkCls}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/admin/login"
                className="text-xs text-slate-light/75 transition-colors hover:text-white"
              >
                Admin Sign In
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
