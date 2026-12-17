"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { mainNav, secondaryNav, site } from "@/data/site";
import { cn, whatsappLink } from "@/lib/utils";
import { useLenis } from "@/components/animations/SmoothScroll";

/** Pathname is injected so the header can render inside a Suspense fallback (Cache Components). */
export function Header({ pathname }: { pathname: string | null }) {
  const lenis = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- closing drawer in response to route change
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [open, lenis]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const isActive = (href: string) =>
    pathname ? (href === "/" ? pathname === "/" : pathname.startsWith(href)) : false;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[60] px-3 pt-3 sm:px-4 sm:pt-4">
        {/* Frosted-glass bar: translucent white, navy type, floating with rounded corners */}
        <div
          className={cn(
            "mx-auto flex h-[4.25rem] max-w-[84rem] items-center justify-between gap-6 rounded-2xl border px-3.5 text-navy-deep backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 sm:px-5",
            scrolled || open
              ? "border-white/80 bg-white/80 shadow-[0_18px_44px_-22px_rgba(6,28,64,0.45)] ring-1 ring-navy/[0.06]"
              : "border-white/60 bg-white/60 shadow-[0_10px_30px_-22px_rgba(6,28,64,0.35)] ring-1 ring-navy/[0.04]",
          )}
        >
          <Logo className="relative z-[60]" sealClassName="size-10 sm:size-11" />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {mainNav.slice(1).map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative rounded-xl px-3.5 py-2 text-[0.93rem] font-medium transition-all duration-200",
                        active
                          ? "bg-navy/[0.07] font-semibold text-navy"
                          : "text-navy-deep/70 hover:bg-navy-tint hover:text-navy",
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-3.5 bottom-0.5 h-[2px] origin-left rounded-full bg-navy transition-transform duration-300 ease-[var(--ease-architect)]",
                          active ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="hidden items-center gap-2 rounded-xl px-3 py-2 text-[0.9rem] font-medium text-navy-deep/75 transition-colors hover:bg-navy-tint hover:text-navy lg:inline-flex"
            >
              <Phone className="size-4 text-navy" strokeWidth={2} />
              <span>{site.phone}</span>
            </a>

            <span className="hidden h-5 w-px bg-navy/15 lg:block" aria-hidden="true" />

            <span className="hidden md:block">
              <Button href="/start-your-project" className="min-h-11 rounded-xl px-5 text-sm">
                Start your project
              </Button>
            </span>

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              onClick={() => setOpen((v) => !v)}
              className="relative z-[60] flex size-11 items-center justify-center rounded-xl border border-navy/15 bg-white/70 text-navy transition-colors hover:bg-navy-tint xl:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-[55] flex flex-col bg-white/90 text-navy-deep backdrop-blur-2xl xl:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="wrap flex flex-1 flex-col justify-between overflow-y-auto pt-28 pb-8"
              data-lenis-prevent
            >
              <ul className="flex flex-col border-t border-grey-border">
                {mainNav.map((item) => (
                  <li key={item.href} className="border-b border-grey-border">
                    <Link
                      href={item.href}
                      className="flex min-h-12 items-center justify-between py-3 sm:py-4"
                      onClick={() => setOpen(false)}
                    >
                      <span
                        className={cn(
                          "font-serif text-2xl sm:text-3xl",
                          isActive(item.href)
                            ? "text-navy underline decoration-navy/40 underline-offset-8"
                            : "text-navy-deep/75",
                        )}
                      >
                        {item.label}
                      </span>
                      <span aria-hidden="true" className="text-navy/50">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
                {secondaryNav.slice(0, 2).map((item) => (
                  <li key={item.href} className="border-b border-grey-border">
                    <Link
                      href={item.href}
                      className="flex min-h-11 items-center py-3 text-sm font-medium text-muted hover:text-navy sm:text-base"
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid gap-3">
                <Button href="/start-your-project" className="w-full">
                  Start your project
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`tel:${site.phone.replace(/\s/g, "")}`}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-grey-border bg-white font-semibold text-navy"
                  >
                    <Phone className="size-4 text-navy" /> Call
                  </a>
                  <a
                    href={whatsappLink(site.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-grey-border bg-white font-semibold text-navy"
                  >
                    <WhatsAppIcon className="size-4 text-[#25D366]" /> WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
