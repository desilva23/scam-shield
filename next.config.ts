import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Next writes an AGENTS.md during `next dev` unless told not to; the repo documents itself.
  agentRules: false,
  async headers() {
    return [
      {
        // The Content-Security-Policy needs a fresh nonce per page, so src/proxy.ts sets it.
        source: "/(.*)",
        headers: [
          // HTTPS only, for two years, on every subdomain too. Browsers ignore it over plain HTTP.
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          // No other site can hold a reference to this window or embed its responses.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The app needs none of these, so no script on the page may ask for them.
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
