import type { NextConfig } from "next";

// The live addresses unless the environment says otherwise (locally: .env.local).
const apiUrl = new URL(process.env.API_URL || "https://stock-api.pkapparel.com");

/** The live site runs on HTTPS; local copies (http://localhost) must not be pushed to HTTPS. */
const https = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.stock.pkapparel.com").startsWith("https://");

/** Google Tag Manager (components/site/google-analytics.tsx), when its container ID is set: its addresses join the policy. */
const analytics = /^GTM-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GTM_ID ?? "");
const gaScripts = analytics ? " https://*.googletagmanager.com" : "";
const gaConnect = analytics ? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com" : "";
const gaImages = analytics ? " https://*.google-analytics.com https://*.googletagmanager.com" : "";

/*
 * Content-Security-Policy without per-request nonces, so pages stay static (see the Next.js CSP guide).
 * Everything the site loads comes from its own domain (fonts are self-hosted; photos and files go through /uploads and
 * the route handlers), except Google Tag Manager when it is set up. There are no third-party frames.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}${gaScripts}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data:${gaImages}`,
  "font-src 'self'",
  `connect-src 'self'${gaConnect}`,
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(https ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,

  experimental: {
    // Admin photo uploads go through a server action (the API takes up to 10 MB; the admin allows 9 MB).
    serverActions: { bodySizeLimit: "10mb" },
  },

  async rewrites() {
    return {
      // Listing photos and the pages' images live in the API's public/uploads. Serving them through this domain keeps
      // image addresses on www.stock.pkapparel.com. Before the pages, so the [segment] page never answers these addresses.
      beforeFiles: [{ source: "/uploads/:path*", destination: `${apiUrl.origin}/uploads/:path*` }],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    return [
      // The men's listings are on the home page. The filters in the address (?category=…) carry over.
      { source: "/men", destination: "/", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // One year, for this subdomain only.
          ...(https ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
        ],
      },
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
