// @ts-check
import { fileURLToPath } from "node:url";
import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";
import { baseLinks } from "./src/lib/base-links.mjs";
import { adsFilesystemDetected, astroVirtualModules, devToolbarStub, installAdsGuard } from "./ntfs-ads-guard.mjs";

// SITE_URL / BASE_PATH are set by the GitHub Pages workflow (actions/configure-pages).
// Locally they default to the dev server root.
const site = process.env.SITE_URL || "http://localhost:4321";
const base = process.env.BASE_PATH || "/";

// Only on NTFS volumes with alternate data streams; see ntfs-ads-guard.mjs.
const ads = adsFilesystemDetected();
if (ads) installAdsGuard();

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  // Root-relative links in content ([vehicles](/vehicles/)) get the base path.
  markdown: { processor: satteri({ hastPlugins: [baseLinks(base)] }) },
  // Learn articles are MDX, so they can place interactive animations and videos in the text.
  integrations: [mdx()],
  devToolbar: { enabled: false },
  build: { format: "directory" },
  vite: {
    // content/ lives at the repo root, shared with the MCP server and CI.
    server: { fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] } },
    ...(ads && {
      plugins: [astroVirtualModules()],
      environments: { client: { optimizeDeps: { rolldownOptions: { plugins: [devToolbarStub()] } } } },
    }),
  },
});
