import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site 100 % statique (CLAUDE.md, règle 9) : `next build` écrit tout dans out/.
  output: "export",
  // Pas de serveur d'images en export statique : les captures sont optimisées
  // avant d'être ajoutées (WebP, 1600 px max, voir PROMPTS.md étape 12).
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
