"use client";

import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/utils";

/** Floating circular quick-contact WhatsApp button. */
export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink(site.whatsapp)}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with The Studio R on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed right-4 bottom-4 z-40 inline-flex size-13 items-center justify-center rounded-full border border-white/25 bg-[#25D366] text-white shadow-[0_14px_34px_-10px_rgba(37,211,102,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1EBE5D] sm:right-6 sm:bottom-6 sm:size-14"
    >
      <WhatsAppIcon className="size-7 text-white" />
    </a>
  );
}
