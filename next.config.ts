import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite aislar builds de CI/E2E que corren en paralelo sobre el mismo
  // checkout sin que una compilacion reemplace los artefactos de otra.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  reactStrictMode: true,
  // El indicador de desarrollo se superpone al contenido en las capturas de QA.
  devIndicators: false,
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
