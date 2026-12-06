import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the repository free of generated agent-instruction files.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    // Profile photos come from arbitrary public sources discovered via SerpAPI.
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
};

export default nextConfig;
