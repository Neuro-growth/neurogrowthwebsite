import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,

  // ── Compiler ───────────────────────────────────────────────────────────────
  compiler: {
    // Remove console.* in production (except errors)
    removeConsole: { exclude: ["error"] },
  },

  // ── Images ────────────────────────────────────────────────────────────────
  images: {
    // Prefer AVIF (smaller) then WebP, fall back to original
    formats: ["image/avif", "image/webp"],
    // Sensible quality steps — avoids generating too many cached variants
    qualities: [50, 65, 80],
    // Covers all breakpoints used in sizes attributes
    deviceSizes: [390, 640, 828, 1080, 1280, 1440, 1920],
    imageSizes: [16, 32, 64, 96, 128, 256],
    // Minimum time CDN / browser caches optimised images
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year
  },

  // ── Experimental ──────────────────────────────────────────────────────────
  experimental: {
    scrollRestoration: false,
    // Optimise package imports so only used icons/components are bundled
    optimizePackageImports: [
      "lucide-react",
      "@base-ui/react",
      "three",
      "d3-geo",
    ],
  },

  // ── Redirects ─────────────────────────────────────────────────────────────
  async redirects() {
    return [
      { source: "/home",               destination: "/",           permanent: true },
      { source: "/solutions",          destination: "/products",   permanent: true },
      { source: "/resources",          destination: "/insights",   permanent: true },
      { source: "/resources/:slug*",   destination: "/insights/:slug*", permanent: true },
    ];
  },

  // ── Headers ───────────────────────────────────────────────────────────────
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options",  value: "nosniff" },
          { key: "Referrer-Policy",          value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options",          value: "DENY" },
          { key: "Permissions-Policy",       value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security",value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      // Long-lived cache for static assets
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // Long-lived cache for public images
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
