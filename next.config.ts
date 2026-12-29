import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Put page titles/descriptions in the initial <head> for every client instead of streaming
  // them into <body>; SEO tools like Lighthouse only read <head>. Production only: `next dev`'s
  // static-shell check throws a false "did not produce a static shell" invariant with it.
  ...(process.env.NODE_ENV === "production" ? { htmlLimitedBots: /.*/ } : {}),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Only framing and form/base rules: a full script policy would need nonces for Shopify's scripts.
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests",
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        // Start the homepage LCP image with the first response, before the streamed body.
        source: "/",
        headers: [
          {
            key: "Link",
            value: "</home-hero.webp>; rel=preload; as=image; fetchpriority=high",
          },
        ],
      },
      {
        // Let the preload and the hero <img> share one download.
        source: "/home-hero.webp",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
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
