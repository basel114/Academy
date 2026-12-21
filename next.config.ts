import type { NextConfig } from "next";
const config: NextConfig = {
  agentRules: false,
  async rewrites() {
    return [{ source: "/.well-known/mcp/server-card.json", destination: "/mcp/server-card" }];
  },
};
export default config;
