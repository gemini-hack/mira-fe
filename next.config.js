/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://miraproject.online/api/v1/:path*",
      },
    ];
  },
};

module.exports = nextConfig;
