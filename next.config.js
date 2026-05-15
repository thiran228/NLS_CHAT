/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["cdn.nlschat.com", "localhost"],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options",          value: "DENY"                          },
          { key: "X-Content-Type-Options",   value: "nosniff"                       },
          { key: "Referrer-Policy",          value: "strict-origin-when-cross-origin" },
        ],
      },
      // Extra headers on all gateway routes
      {
        source: "/api/(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },

  // When BACKEND_URL is a different origin (e.g. ECS on AWS),
  // this rewrites /api/* → backend so you don't need route handlers at all.
  // Commented out for now because we use route handlers for middleware logic.
  //
  // async rewrites() {
  //   return [
  //     {
  //       source:      "/api/:path*",
  //       destination: `${process.env.BACKEND_URL}/api/v1/:path*`,
  //     },
  //   ];
  // },
};

module.exports = nextConfig;
