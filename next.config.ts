import type { NextConfig } from "next";

/**
 * Where the site is served from. Empty at the domain root; "/tripster-site"
 * when GitHub Pages serves it from a repository sub-path. It has to be known
 * at build time because the value is inlined into the client bundles.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export keeps the whole experience deployable on any static host
  // (GitHub Pages, Netlify, Vercel) with zero server cost.
  output: "export",
  basePath: basePath || undefined,
  images: {
    // The visual language is vector and generated, so the optimizer is unused.
    unoptimized: true,
  },
  // Every route becomes a directory with an index.html, which is what a plain
  // file host expects.
  trailingSlash: true,
};

export default nextConfig;
