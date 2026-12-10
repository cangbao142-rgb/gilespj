import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ljyktooeikwjdhwcxazm.supabase.co",
      },
    ],
  },
};

export default nextConfig;
