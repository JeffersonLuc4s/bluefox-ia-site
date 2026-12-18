import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, existsSync, statSync } from "node:fs";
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

// No modo dev, serve as imagens de site/img (o site publicado continua sem build).
function devImages(): Plugin {
  const types: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", png: "image/png", webm: "video/webm", mp4: "video/mp4", json: "application/json" };
  return {
    name: "bluefox-dev-images",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? "").split("?")[0]);
        if (!url.startsWith("/img/")) return next();
        const file = resolve(SITE, "." + url);
        if (!file.startsWith(resolve(SITE)) || !existsSync(file) || !statSync(file).isFile()) { res.statusCode = 404; return res.end(); }
        res.setHeader("Content-Type", types[file.split(".").pop() ?? ""] ?? "application/octet-stream");
        res.end(readFileSync(file));
      });
    },
  };
}

// Pré-carrega as fontes principais (latim) para chegarem junto com a página.
function preloadFonts(): Plugin {
  const want = [/geist-latin-wght-normal.*\.woff2$/, /instrument-serif-latin-400-italic.*\.woff2$/];
  return {
    name: "bluefox-preload-fonts",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const files = Object.keys(ctx.bundle).filter((f) => want.some((re) => re.test(f)));
        const tags = files.map((f) => `<link rel="preload" href="./${f}" as="font" type="font/woff2" crossorigin>`).join("\n    ");
        return html.replace("</title>", `</title>\n    ${tags}`);
      },
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [react(), mascot(), preloadFonts(), devImages()],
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
