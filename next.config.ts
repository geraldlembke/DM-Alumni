import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // "Wissen & Insights" is now "Insights" (PROJ-9); old links and bookmarks still arrive.
  async redirects() {
    return [
      // PROJ-9 AC-22: the posts live in the dashboard area; old addresses go straight there.
      { source: "/insights", destination: "/dashboard/beitraege", permanent: true },
      { source: "/insights/:pfad*", destination: "/dashboard/beitraege/:pfad*", permanent: true },
      { source: "/wissen", destination: "/dashboard/beitraege", permanent: true },
      { source: "/wissen/:pfad*", destination: "/dashboard/beitraege/:pfad*", permanent: true },
    ]
  },
  experimental: {
    // Profile photos may be up to 5 MB (PROJ-4 AC-11); the default limit for Server Actions is 1 MB.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
