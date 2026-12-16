"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { RouteChangeHandler } from "@/components/animations/SmoothScroll";

/** Pathname-dependent chrome, isolated so the rest of the layout prerenders (Cache Components). */
export function RouteAware() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  return (
    <>
      <Header pathname={pathname} />
      <RouteChangeHandler pathname={pathname} />
    </>
  );
}
