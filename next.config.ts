import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["node:sqlite", "pg-native"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
