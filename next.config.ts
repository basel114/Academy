import type { NextConfig } from "next";
const config: NextConfig = {
  agentRules: false,
  // Transfer receipts (up to 5 MB) are sent through a server action.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  async rewrites() {
    return [{ source: "/.well-known/mcp/server-card.json", destination: "/mcp/server-card" }];
  },
};
export default config;
