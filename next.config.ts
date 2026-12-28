import type { NextConfig } from "next";

const staticCache = "public, max-age=31536000, immutable";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    remotePatterns: [
      { protocol: "https", hostname: "**.cimalpes.com" },
      { protocol: "https", hostname: "cimalpes.com" },
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/ahi26wg0/**" },
    ],
  },
  async rewrites() {
    return [
      // White-label guide photos: same Cloudinary files, served from a neutral path.
      {
        source: "/media/:tx/r/:path*",
        destination: "https://res.cloudinary.com/ahi26wg0/image/upload/:tx/even/restaurants/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        // White-label guide: private links, kept out of search engines.
        source: "/guide/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/guide",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // Bundle is edited often — avoid year-long immutable cache
        source: "/ds/_ds_bundle.js",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }],
      },
      {
        source: "/ds/_ds_bundle.css",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }],
      },
      {
        source: "/site-overrides.css",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }],
      },
      {
        // Old name, kept for pages cached before the rename (2026-12-29).
        source: "/even-overrides.css",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }],
      },
      {
        source: "/ds/:path*",
        headers: [{ key: "Cache-Control", value: staticCache }],
      },
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: staticCache }],
      },
      {
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: staticCache }],
      },
    ];
  },
};

export default nextConfig;
