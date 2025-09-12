/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  // Keep local dev proxy; production uses NEXT_PUBLIC_API_BASE
  async rewrites() {
    if (process.env.NEXT_PUBLIC_API_BASE) {
      return [];
    }
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8080/api/:path*",
      },
    ];
  },
};

module.exports = nextConfig;
