import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This project is the workspace root. Without this, Next picks up the unrelated
  // package-lock.json in the user's home folder and warns about multiple lockfiles.
  outputFileTracingRoot: path.join(__dirname),
  // Lets a production build run alongside `next dev` without both writing to .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=31536000",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
