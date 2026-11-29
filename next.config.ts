import type { NextConfig } from "next";

/**
 * Export statique (POC GitHub Pages, puis hébergement de production).
 * NEXT_PUBLIC_BASE_PATH : sous-chemin du site, ex. "/TIMI" sur GitHub Pages,
 * vide sur un domaine racine. Aucune autre valeur n'est codée en dur.
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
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
