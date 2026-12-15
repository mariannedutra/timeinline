// Gera o kit de marca do Timeinline: SVG (fonte da verdade) -> PNG (Chrome headless) em docs/brand-kit/.
// Uso: node scripts/brand/kit.mjs   (CHROME=<caminho> se o Chrome não estiver no lugar padrão)
// Só usa public/brand/* aprovados. Textos e posições ficam nos dados abaixo.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = join(root, "docs", "brand-kit");
const brand = (f) => readFileSync(join(root, "public", "brand", f), "utf8");

// Tokens de app/globals.css (tema escuro). Ouro = só dinheiro; clipes = só decoração.
const C = { paper: "#0c0a08", surface: "#181512", ink: "#f5efe2", muted: "#a39a88", line: "#2b2620", gold: "#c9a45a", lamp: "#f2c98b", teal: "#3fa7a0", rose: "#e06c8c", mango: "#f08a3c" };
const SANS = "Epilogue", MONO = "JetBrains Mono", COMIC = "Sedgwick Ave Display";
const HONESTY = "Prices: CoinGecko (mainnet, read-only) · Payments on Solana devnet";
const DESC = "Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.";

// Embute um SVG aprovado de public/brand/ com a altura h (largura pelo viewBox).
function art(file, x, y, h) {
  const s = brand(file);
  const [, , vw, vh] = s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const inner = s.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/ id="[^"]*"/g, "");
  return { w: (h * vw) / vh, svg: `<svg x="${x}" y="${y}" width="${(h * vw) / vh}" height="${h}" viewBox="0 0 ${vw} ${vh}">${inner}</svg>` };
}
const t = (x, y, str, { size = 20, font = SANS, weight = 400, fill = C.ink, anchor = "start", ls = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${str}</text>`;
const clip = (x, y, w, h, fill, label, size = 18) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}"/>` + (label ? t(x + 14, y + h / 2 + size * 0.35, label, { size, weight: 700, fill: C.paper }) : "");
const ruler = (x, y, w, step = 24) => {
  let d = "";
  for (let i = 0; i <= w; i += step) d += `<line x1="${x + i}" y1="${y}" x2="${x + i}" y2="${y + (i % (step * 5) ? 6 : 12)}" stroke="${C.line}" stroke-width="2"/>`;
  return d;
};
const playhead = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${C.ink}" stroke-width="3"/><path d="M${x - 9} ${y1 - 12}h18l-9 14z" fill="${C.ink}"/>`;
const glow = (id, cx, cy, r) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".22"/><stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/></radialGradient>`;
const doc = (w, h, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs><rect width="${w}" height="${h}" fill="${C.paper}"/>${body}</svg>\n`;

// --- Peças ---
function avatar() {
  const s = art("simbolo.svg", 0, 70, 260);
  return doc(400, 400, "", art("simbolo.svg", (400 - s.w) / 2, 70, 260).svg);
}

function banner() {
  const rows = [
    [[0, 150, C.teal], [166, 220, C.rose], [394, 120, C.mango], [522, 260, C.teal], [790, 180, C.rose], [978, 300, C.mango], [1286, 214, C.teal]],
    [[60, 240, C.mango], [308, 130, C.teal], [446, 200, C.rose], [654, 150, C.mango], [812, 280, C.teal], [1100, 160, C.rose], [1268, 232, C.mango]],
    [[0, 110, C.rose], [118, 260, C.mango], [386, 190, C.teal], [584, 230, C.rose], [822, 140, C.teal], [970, 210, C.mango], [1188, 312, C.rose]],
  ];
  let b = ruler(0, 14, 1500) + rows.map((r, i) => r.map(([x, w, f]) => clip(x, 34 + i * 44, w, 34, f)).join("")).join("") + playhead(1040, 26, 168);
  const m = art("mascote.svg", 1235, 150, 340);
  b = `<rect width="1500" height="500" fill="url(#g)"/>` + b + m.svg;
  b += t(260, 290, "Get paid like a king.", { size: 82, weight: 800, ls: -2 });
  b += t(262, 340, DESC, { size: 19, font: MONO, fill: C.muted });
  b += t(262, 440, HONESTY, { size: 15, font: MONO, fill: C.muted });
  return doc(1500, 500, glow("g", 1380, 330, 420), b);
}

function post() {
  const cuts = [[C.teal, "Cut 1"], [C.rose, "Cut 2"], [C.mango, "Cut 3"]];
  const u = (952 - 24) / 300; // $300 = 3×90 + 30
  let b = `<rect width="1080" height="1080" fill="url(#g)"/>` + art("logo-horizontal-escuro.svg", 64, 56, 52).svg;
  b += `<rect x="884" y="62" width="132" height="40" rx="20" fill="none" stroke="${C.line}" stroke-width="2"/>` + t(950, 89, "DEVNET", { size: 18, font: MONO, weight: 700, anchor: "middle", ls: 2 });
  b += art("mascote.svg", 730, 150, 420).svg;
  b += t(64, 300, "We are", { size: 170, font: COMIC }) + t(64, 460, "the rats.", { size: 170, font: COMIC });
  b += t(64, 540, "Get paid like a king.", { size: 44, weight: 800, ls: -1 });
  b += t(64, 582, DESC, { size: 19, font: MONO, fill: C.muted });
  let x = 64;
  b += ruler(64, 626, 952);
  cuts.forEach(([f, l]) => { b += clip(x, 654, 90 * u, 56, f, l, 22); x += 90 * u + 8; });
  b += `<rect x="${x}" y="655" width="${30 * u - 2}" height="54" rx="8" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="7 6"/>` + t(x + 9, 688, "Add-on", { size: 17, weight: 700 });
  b += playhead(64 + 2 * (90 * u + 8) + 45 * u, 640, 740);
  const nums = [[64, "$300.00", "locked in the vault"], [400, "$294.00", "to the editor, in USDC"], [790, "$6.00", "fee (2%)"]];
  nums.forEach(([nx, n, l]) => { b += t(nx, 850, n, { size: 72, weight: 800, fill: C.gold, ls: -2 }) + t(nx + 2, 890, l, { size: 20, font: MONO, fill: C.muted }); });
  b += t(64, 1030, HONESTY, { size: 16, font: MONO, fill: C.muted }) + t(1016, 1030, "Every rat has a long tail.", { size: 16, font: MONO, fill: C.ink, anchor: "end" });
  return doc(1080, 1080, glow("g", 880, 380, 520), b);
}

function discord() {
  const marks = [[C.teal, "1 Agree"], [C.rose, "2 Vault"], [C.mango, "3 Edit"], [C.teal, "4 Extras"], [C.rose, "5 Paid"]];
  let b = `<rect width="1200" height="630" fill="url(#g)"/>` + art("logo-horizontal-escuro.svg", 64, 52, 52).svg + art("mascote.svg", 800, 50, 520).svg;
  b += t(64, 250, "Be a rat.", { size: 120, font: COMIC }) + t(64, 372, "Be a king.", { size: 120, font: COMIC });
  b += t(66, 426, "Crypto escrow for freelancers.", { size: 22, font: MONO, fill: C.muted }) + t(66, 456, "Paid in USDC, guarded by the Rat King.", { size: 22, font: MONO, fill: C.muted });
  b += ruler(64, 492, 700);
  marks.forEach(([f, l], i) => { b += clip(64 + i * 140, 516, 132, 44, f, l, 17); });
  b += playhead(64 + 3 * 140 - 4, 506, 572);
  b += t(64, 604, HONESTY, { size: 14, font: MONO, fill: C.muted });
  return doc(1200, 630, glow("g", 980, 330, 460), b);
}

const PIECES = [
  { pagina: "Social", linha: "Avatar", nome: "Avatar X 400x400", fn: avatar, w: 400, h: 400 },
  { pagina: "Social", linha: "Banners", nome: "Banner X 1500x500", fn: banner, w: 1500, h: 500 },
  { pagina: "Posts", linha: "Lançamento", nome: "Post quadrado 1080x1080", fn: post, w: 1080, h: 1080 },
  { pagina: "Posts", linha: "Discord", nome: "Card Discord 1200x630", fn: discord, w: 1200, h: 630 },
];

const chrome = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const fontCss = [["Epilogue", "Epilogue.ttf", "100 900"], ["JetBrains Mono", "JetBrainsMono.ttf", "100 800"], ["Sedgwick Ave Display", "SedgwickAveDisplay-Regular.ttf", "400"]]
  .map(([n, f, w]) => `@font-face{font-family:"${n}";src:url("file:///${join(out, "fonts", f).replaceAll("\\", "/")}");font-weight:${w}}`).join("");

rmSync(join(out, "svg"), { recursive: true, force: true });
mkdirSync(join(out, "png"), { recursive: true });
const ordem = [];
for (const p of PIECES) {
  const rel = `${p.pagina}/${p.linha}/${p.nome}.svg`;
  mkdirSync(dirname(join(out, "svg", rel)), { recursive: true });
  const svg = p.fn();
  writeFileSync(join(out, "svg", rel), svg);
  ordem.push({ pagina: p.pagina, linha: p.linha, nome: p.nome, arquivo: rel });
  const html = join(process.env.TEMP || ".", `ti-kit-${p.w}x${p.h}.html`);
  writeFileSync(html, `<style>${fontCss}html,body{margin:0;background:#0c0a08}svg{display:block}</style>${svg}`);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--screenshot=${join(out, "png", p.nome + ".png")}`, `--window-size=${p.w},${p.h}`, "file:///" + html.replaceAll("\\", "/")], { stdio: "ignore" });
}
writeFileSync(join(out, "svg", "ordem.json"), JSON.stringify(ordem, null, 2));
console.log("ok", PIECES.length, "peças em", out);
