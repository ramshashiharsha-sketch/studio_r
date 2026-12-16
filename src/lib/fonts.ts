import localFont from "next/font/local";

export const dmSerifDisplay = localFont({
  variable: "--font-dm-serif",
  display: "swap",
  src: [
    { path: "../../public/fonts/dm-serif-display-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/dm-serif-display-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
});

export const plusJakartaSans = localFont({
  variable: "--font-plus-jakarta",
  display: "swap",
  src: [{ path: "../../public/fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", style: "normal" }],
});
