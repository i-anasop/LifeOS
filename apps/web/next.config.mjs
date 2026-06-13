import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@lifeos/shared-types"],
  // Self-host Docker image uses the standalone server (docs/ROADMAP.md Phase 3)
  ...(process.env.BUILD_STANDALONE === "true" ? { output: "standalone" } : {}),
};

export default withPWA(nextConfig);
