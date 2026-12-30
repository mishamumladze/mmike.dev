import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  agentRules: false,
  experimental: { globalNotFound: true },
};

export default config;
