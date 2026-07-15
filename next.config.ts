import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Node.js-only libraries — prevent webpack from bundling them
  serverExternalPackages: ["@react-pdf/renderer", "better-sqlite3", "groq-sdk"],

  // Optimized standalone output for Vercel and Docker deployments
  output: "standalone",

  // Hide the Next.js dev indicator ("N" button) in bottom-left corner
  devIndicators: false,
};

export default nextConfig;
