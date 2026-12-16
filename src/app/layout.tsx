import type { Metadata, Viewport } from "next";
import "./globals.css";
import { dmSerifDisplay, plusJakartaSans } from "@/lib/fonts";
import { Suspense } from "react";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { Header } from "@/components/layout/Header";
import { RouteAware } from "@/components/layout/RouteAware";
import { PublicBottomChrome } from "@/components/layout/PublicBottomChrome";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "The Studio R — Home Interiors",
    template: "%s — The Studio R",
  },
  description:
    "The Studio R — Home Interiors crafts tailored residential interiors, bespoke modular kitchens, living rooms, bedrooms, wardrobes and complete turnkey home spaces across India.",
  openGraph: {
    title: "The Studio R — Home Interiors",
    description: "Architectural calm, honest materials, and bespoke home interiors across India.",
    images: ["/images/hero-villa-dusk.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#08295b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      className={`${dmSerifDisplay.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Flag JS early so reveal-animated text can start hidden without a flash. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body className="bg-white text-text antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <Suspense fallback={<Header pathname={null} />}>
            <RouteAware />
          </Suspense>
          <main id="main">{children}</main>
          <Suspense
            fallback={
              <>
                <Footer />
                <WhatsAppButton />
              </>
            }
          >
            <PublicBottomChrome footer={<Footer />} />
          </Suspense>
        </SmoothScroll>
      </body>
    </html>
  );
}
