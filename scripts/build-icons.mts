// Gera components/ui/icons.ts só com os ícones MingCute usados (Apache-2.0). Rode `pnpm icons` ao mudar a lista.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const USED = ["check-line", "key-2-line", "scissors-2-line", "close-line", "download-2-line", "home-4-line", "group-line", "film-line", "wallet-3-line"];
const set = JSON.parse(readFileSync(createRequire(import.meta.url).resolve("@iconify-json/mingcute/icons.json"), "utf8"));
const body = Object.fromEntries(USED.map((n) => [n, set.icons[n]?.body ?? (() => { throw new Error(`sem ícone ${n}`); })()]));
writeFileSync(
  new URL("../components/ui/icons.ts", import.meta.url),
  `// Gerado por scripts/build-icons.mts a partir de @iconify-json/mingcute (Apache-2.0, viewBox 24). Não edite.\nexport const icons = ${JSON.stringify(body, null, 2)} as const;\n`,
);
