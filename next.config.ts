import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  outputFileTracingIncludes: {
    "/**": ["./db/schema.sql"],
  },
  // Temporary on purpose: browsers remember permanent ones, and these could move again.
  async redirects() {
    return [
      { source: "/chat", destination: "https://chatgg.app", permanent: false },
      { source: "/alerts", destination: "/", permanent: false },
      { source: "/account", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/chat/overlay",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/alerts/overlay",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
