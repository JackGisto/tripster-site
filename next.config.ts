import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export keeps the whole experience deployable on any static host
  // (GitHub Pages, Netlify, Vercel) with zero server cost.
  output: "export",
  images: {
    // The visual language is vector + generated, so the optimizer is unused.
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
