import type { NextConfig } from "next";

/**
 * Trusted build-time analytics classification (see lib/analytics/env.ts).
 * Vercel sets VERCEL_ENV during its builds. ANALYTICS_E2E=1 is only honoured
 * outside Vercel, for the local analytics browser tests.
 */
function analyticsEnvironment(): "production" | "preview" | "development" | "test" {
  const vercelEnv = process.env.VERCEL_ENV;
  if (vercelEnv === "production") return "production";
  if (vercelEnv === "preview") return "preview";
  if (!vercelEnv && process.env.ANALYTICS_E2E === "1") return "test";
  return "development";
}

const appVersion = (
  process.env.VERCEL_GIT_COMMIT_SHA ??
  process.env.GITHUB_SHA ??
  "local"
).slice(0, 12);

const nextConfig: NextConfig = {
  // Separate output for the analytics browser tests so they never reuse a
  // production build directory.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  env: {
    NEXT_PUBLIC_ANALYTICS_ENV: analyticsEnvironment(),
    NEXT_PUBLIC_APP_VERSION: appVersion,
    // Production collection gate: off unless explicitly approved for this
    // build (see docs/analytics-consent-proposal.md). Only the server-side
    // variable can turn it on; a NEXT_PUBLIC_ value set elsewhere is ignored.
    NEXT_PUBLIC_ANALYTICS_COLLECTION:
      process.env.ANALYTICS_PRODUCTION_COLLECTION === "approved" ? "approved" : "disabled",
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "cerofallos.es",
          },
        ],
        destination: "https://www.cerofallos.es/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://eu-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://eu-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://eu.i.posthog.com/:path*",
      },
    ];
  },
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
