// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

// Domínio final: [PREENCHER]. Enquanto isso, o endereço do Cloudflare Pages.
const SITE = "https://bluefoxia.pages.dev";

export default defineConfig({
  site: SITE,
  trailingSlash: "ignore",
  build: { format: "directory" },
  vite: { plugins: [tailwindcss()] },
  integrations: [sitemap({ filter: (page) => !page.includes("/404") })],
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "media-src 'self' blob:",
        "connect-src 'self'",
        "worker-src 'none'",
        "manifest-src 'self'",
      ],
    },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Funnel Display",
      cssVariable: "--font-funnel-display",
      fallbacks: ["Arial", "sans-serif"],
      options: {
        variants: [{ weight: "300 800", style: "normal", src: ["./src/assets/fonts/funnel-display-latin-wght-normal.woff2"] }],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Funnel Sans",
      cssVariable: "--font-funnel-sans",
      fallbacks: ["Arial", "sans-serif"],
      options: {
        variants: [{ weight: "300 800", style: "normal", src: ["./src/assets/fonts/funnel-sans-latin-wght-normal.woff2"] }],
      },
    },
  ],
});
