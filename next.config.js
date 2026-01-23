/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*", // local path you call in frontend
        destination: "https://www.miraproject.online/api/v1/:path*", // actual backend
      },
    ];
  },
};

module.exports = nextConfig;
