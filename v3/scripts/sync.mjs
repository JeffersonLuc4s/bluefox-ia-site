// Copia o codigo-fonte (sem node_modules) para a pasta v3/ do repositorio, para versionar no GitHub.
import { cpSync, rmSync, mkdirSync } from "node:fs";
const REPO = "C:/Users/jeffe/OpenBot/Shared/bluefox-ia/v3";
const items = ["src", "scripts", "static", "index.html", "vite.config.ts", "tsconfig.json", "package.json", "package-lock.json", "README.md"];
rmSync(REPO, { recursive: true, force: true });
mkdirSync(REPO, { recursive: true });
for (const it of items) {
  try { cpSync(new URL(`../${it}`, import.meta.url), `${REPO}/${it}`, { recursive: true }); } catch (e) { if (e.code !== "ENOENT") throw e; }
}
console.log("codigo copiado para", REPO);
