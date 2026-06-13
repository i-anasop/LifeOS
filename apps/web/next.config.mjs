import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
});

// Defense-in-depth HTTP headers (applied to every response).
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" }, // no clickjacking / embedding
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  {
    key: "Permissions-Policy",
    // allow mic (voice chat / dictation) on same origin; deny the rest
    value: "camera=(), geolocation=(), microphone=(self)",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // @lifeos/shared-types is vendored at lib/shared/types.ts (tsconfig path)
  // Self-host Docker image uses the standalone server (docs/ROADMAP.md Phase 3)
  ...(process.env.BUILD_STANDALONE === "true" ? { output: "standalone" } : {}),
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withPWA(nextConfig);
