import type { NextConfig } from "next";

// GitHub Pages serves the project site under /hesham-essam-portfolio/.
// Leave unset (or "") for local dev and root-domain hosting.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  // The idle dev badge covers Pixel’s dock button on narrow RTL screens.
  devIndicators: false,
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  experimental: {
    globalNotFound: true,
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
