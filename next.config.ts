import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "scores.iplt20.com",
        pathname: "/ipl/teamlogos/**",
      },
    ],
  },
};

export default nextConfig;
