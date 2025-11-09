import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    // ✅ Ignore lint errors on Vercel builds
    ignoreDuringBuilds: true,
  },
  typescript: {
    // ✅ Ignore TypeScript errors on Vercel builds
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
