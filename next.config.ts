import type { NextConfig } from "next";

// STATIC_EXPORT=1 produces a fully static site in out/ (used for preview hosting).
const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // Cache Components can't be combined with static export yet, so preview builds turn it off.
  cacheComponents: !isExport,
  partialPrefetching: !isExport,
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
  ...(isExport
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {
        images: {
          remotePatterns: [
            {
              protocol: "https",
              hostname: "**.supabase.co",
            },
          ],
        },
      }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
