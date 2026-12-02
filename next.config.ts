import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // pdf-parse relies on native Node.js module semantics and should not be
  // transformed into the server bundle (its package entry checks module.parent).
  serverExternalPackages: ["pdf-parse"],
};

export default nextConfig;
