import type { NextConfig } from "next";

// GitHub Pages serves static files only: export the site, leave out the API
// route (the only .ts file under app/), and serve it from /<repo-name>.
const pages = process.env.GITHUB_PAGES === "true";
const basePath = pages ? (process.env.PAGES_BASE_PATH ?? "/Clause") : "";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@anthropic-ai/sdk"],
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  ...(pages && {
    output: "export",
    basePath,
    pageExtensions: ["tsx"],
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
