import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  transpilePackages: ["@namaste/shared"],
  output: isGithubPages ? "export" : undefined,
  basePath: isGithubPages ? "/CarWash" : "",
  trailingSlash: isGithubPages,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
