import type { NextConfig } from "next";

const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? "/dupro" : "";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_EXPORT: isPages ? "true" : "",
  },
  ...(isPages
    ? {
        output: "export",
        basePath,
        images: { loader: "custom", loaderFile: "./src/lib/imageLoader.ts" },
      }
    : {
        images: {
          formats: ["image/avif", "image/webp"],
          deviceSizes: [640, 828, 1080, 1440, 1920],
          imageSizes: [48, 64, 128, 256, 384],
          minimumCacheTTL: 60 * 60 * 24 * 30,
        },
        async headers() {
          return [
            {
              source: "/images/:path*",
              headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
            },
          ];
        },
      }),
  experimental: {
    // Tree-shake large libraries so only the pieces we use ship.
    optimizePackageImports: ["@react-three/drei", "framer-motion", "gsap"],
  },
};

export default nextConfig;
