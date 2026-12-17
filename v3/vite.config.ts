import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// O site publicado fica na pasta site/ do repositorio (Cloudflare Pages publica essa pasta sem build).
const SITE = "C:/Users/jeffe/OpenBot/Shared/bluefox-ia/site";

// Coloca o mascote (mesmo bloco do site v2) direto no HTML, fora do React.
function mascot(): Plugin {
  return {
    name: "bluefox-mascot",
    transformIndexHtml(html) {
      const block = readFileSync(resolve(import.meta.dirname, "static/mascot.html"), "utf8");
      return html.replace("<!--mascot-->", block);
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [react(), mascot()],
  base: "./",
  publicDir: false,
  server: { port: 5173, fs: { allow: [".", SITE] } },
  build: {
    outDir: SITE,
    emptyOutDir: false,
    assetsDir: "assets",
    target: "es2022",
    cssMinify: true,
  },
}));
