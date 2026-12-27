import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: false },
      { source: "/calendar", destination: "/nights", permanent: false },
      { source: "/become-facilitator", destination: "/host", permanent: false },
    ];
  },
};

export default nextConfig;
