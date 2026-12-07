import type { NextConfig } from "next";

// Security headers for the admin area. A nonce-based script CSP is added in the hardening
// phase (docs/cms-plan.md §8); these already block framing, sniffing and caching.
const ADMIN_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "same-origin" },
  { key: "Cache-Control", value: "no-store, max-age=0" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Media uploaded through the admin is served from the Supabase Storage public bucket.
const supabaseHost = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).hostname : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Native argon2 binding: load it from node_modules at runtime instead of bundling it.
  serverExternalPackages: ["@node-rs/argon2"],
  images: {
    // WebP only: AVIF files are a little smaller, but encoding them on a cache miss took up to
    // ~3 s per large image on Vercel (WebP: well under 1 s), which is what made photos appear
    // late on first visits after a deploy or cache expiry.
    formats: ["image/webp"],
    // Optimised images are cached for 31 days. Safe because sources never change in place:
    // files in /public get a new name when replaced and CMS uploads use unique (UUID) paths.
    minimumCacheTTL: 2678400,
    qualities: [70, 75, 80, 85, 90, 100],
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  async headers() {
    return [
      { source: "/admin", headers: ADMIN_HEADERS },
      { source: "/admin/:path*", headers: ADMIN_HEADERS },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
