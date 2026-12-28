import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: false },
      { source: "/calendar", destination: "/nights", permanent: false },
      { source: "/become-facilitator", destination: "/host", permanent: false },
      { source: "/host-job", destination: "/jobs/san-diego-host", permanent: true },
    ];
  },
};

export default nextConfig;
