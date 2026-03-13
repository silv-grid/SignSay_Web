import type { NextConfig } from "next";

const nextConfig = {
  /* config options here */
  typescript: {
    // Dangerously allow production builds to complete even with type errors.
    ignoreBuildErrors: true,
  },
} as NextConfig;

export default nextConfig;
