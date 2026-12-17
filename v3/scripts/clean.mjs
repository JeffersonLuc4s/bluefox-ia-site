// Apaga os arquivos gerados no build anterior (site/assets) sem tocar em site/img.
import { rmSync } from "node:fs";
const SITE = "C:/Users/jeffe/OpenBot/Shared/bluefox-ia/site";
rmSync(`${SITE}/assets`, { recursive: true, force: true });
rmSync(new URL("../.ssr", import.meta.url), { recursive: true, force: true });
console.log("limpo: site/assets");
