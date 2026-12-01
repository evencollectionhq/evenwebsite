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
  async headers() {
    return [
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
