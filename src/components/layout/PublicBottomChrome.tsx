"use client";

import { usePathname } from "next/navigation";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

/** Hides public footer and floating WhatsApp CTA on `/admin` routes without altering public pages. */
export function PublicBottomChrome({ footer }: { footer: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  return (
    <>
      {footer}
      <WhatsAppButton />
    </>
  );
}
