import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/jobs", destination: "/tables", permanent: true },
      { source: "/jobs/new", destination: "/tables/new", permanent: true },
      { source: "/jobs/:slug", destination: "/tables/:slug", permanent: true },
      {
        source: "/dashboard/jobs/:path*",
        destination: "/dashboard/tables/:path*",
        permanent: true,
      },
      {
        source: "/dashboard/jobs",
        destination: "/dashboard",
        permanent: true,
      },
      {
        source: "/job-submitted",
        destination: "/table-submitted",
        permanent: true,
      },
      { source: "/job-edited", destination: "/table-edited", permanent: true },
      {
        source: "/job-deleted",
        destination: "/table-deleted",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
