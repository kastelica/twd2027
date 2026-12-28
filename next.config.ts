import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: false },
      { source: "/calendar", destination: "/sessions", permanent: false },
      { source: "/become-facilitator", destination: "/host", permanent: false },
      { source: "/host-job", destination: "/jobs/san-diego-host", permanent: true },
      { source: "/nights", destination: "/sessions", permanent: true },
      { source: "/nights/:path*", destination: "/sessions/:path*", permanent: true },
      { source: "/admin/nights", destination: "/admin/sessions", permanent: true },
      { source: "/admin/nights/:path*", destination: "/admin/sessions/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
