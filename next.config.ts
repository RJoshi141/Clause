import type { NextConfig } from "next";

// GitHub Pages serves static files only: export the site, leave out the API
// route (the only .ts file under app/), and serve it from /<repo-name>.
const pages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@anthropic-ai/sdk"],
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  ...(pages && {
    output: "export",
    basePath: process.env.PAGES_BASE_PATH ?? "/Clause",
    pageExtensions: ["tsx"],
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
