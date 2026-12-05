import type { NextConfig } from "next";

// GitHub Pages serves the project site under /hesham-essam-portfolio/.
// Leave unset (or "") for local dev and root-domain hosting.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  // Static export cannot run the image optimizer; assets are already small.
  images: { unoptimized: true },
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
