"use client";

import { MessageCircle } from "lucide-react";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/utils";

/** Floating quick-contact button — unified in the navy & white brand identity. */
export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink(site.whatsapp)}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with The Studio R on WhatsApp"
      className="fixed right-4 bottom-4 z-40 inline-flex size-12 items-center justify-center gap-2 rounded-full border border-white/25 bg-navy text-sm font-semibold text-white shadow-[0_14px_34px_-10px_rgba(8,41,91,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy-hover sm:right-6 sm:bottom-6 sm:h-auto sm:w-auto sm:py-3 sm:pr-5 sm:pl-4"
    >
      <MessageCircle className="size-5" />
      <span className="hidden sm:inline">Chat with us</span>
    </a>
  );
}
