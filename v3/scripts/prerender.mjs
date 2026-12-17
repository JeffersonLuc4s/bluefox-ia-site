// Gera o HTML da pagina ja pronto (o React so "acorda" por cima): nada de tela em branco nem pulo de layout.
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
const SITE = "C:/Users/jeffe/OpenBot/Shared/bluefox-ia/site";
const entry = new URL("../.ssr/entry-server.js", import.meta.url);
const { render } = await import(pathToFileURL(entry.pathname.replace(/^\/([A-Za-z]:)/, "$1")).href);
const file = `${SITE}/index.html`;
const html = readFileSync(file, "utf8");
if (!html.includes("<!--app-->")) throw new Error("marcador <!--app--> nao encontrado");
writeFileSync(file, html.replace("<!--app-->", render()));
rmSync(new URL("../.ssr", import.meta.url), { recursive: true, force: true });
console.log("pre-render ok");
