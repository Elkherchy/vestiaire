import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.VERCEL ? undefined : "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    // Photos des fiches Decathlon (champ medias.images.product)
    remotePatterns: [{ protocol: "https", hostname: "contents.mediadecathlon.com" }],
  },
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
