import { execSync } from "child_process";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lock build ID to git commit - prevents Server Action mismatches
  generateBuildId: async () => {
    // In GitHub Actions, use the commit SHA
    // Locally, use git command
    if (process.env.GITHUB_SHA) {
      return process.env.GITHUB_SHA.substring(0, 7);
    }

    try {
      return execSync("git rev-parse --short HEAD").toString().trim();
    } catch {
      return "development";
    }
  },

  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ui-avatars.com",
      },
    ],
  },
  // Add other config as needed
};

export default nextConfig;
