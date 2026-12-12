// Renders the /trailer page frame by frame (deterministic: the page's GSAP timeline is paused and seeked per frame),
// then muxes the music. Needs `pnpm dev` running and Chrome installed.
// Usage: node scripts/trailer/render.mjs [--fps 30] [--from 0] [--to 46] [--url http://localhost:3000/trailer]
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const fps = +arg("fps", 30);
const url = arg("url", "http://localhost:3000/trailer");
const out = "docs/trailer/out";
const frames = join(tmpdir(), "timeinline-trailer-frames");
const chromePath = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });
mkdirSync(out, { recursive: true });

const port = 9334;
const chrome = spawn(chromePath, [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${join(frames, "profile")}`,
  "--hide-scrollbars", "--mute-audio", "--window-size=1920,1080", "--force-color-profile=srgb", "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let info;
for (let i = 0; i < 50 && !info; i++) {
  try { info = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(200); }
}
const ws = new WebSocket(info.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const errors = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) (pending.get(m.id)(m), pending.delete(m.id));
  else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description?.split("\n")[0]);
};
const send = (method, params = {}, sessionId) =>
  new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank" });
const { result: { sessionId } } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
const ev = async (expression) => (await S("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.result?.value;

await S("Runtime.enable");
await S("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }, { name: "prefers-reduced-motion", value: "no-preference" }] });
await S("Page.navigate", { url });
for (let i = 0; i < 100 && !(await ev("!!window.__trailer?.ready")); i++) await sleep(200);
const duration = await ev("window.__trailer?.duration");
if (!duration) throw new Error(`trailer page not ready at ${url} ${errors.join(" | ")}`);
await ev("document.querySelectorAll('nextjs-portal').forEach((e) => e.remove())"); // dev badge
const from = +arg("from", 0);
const to = Math.min(+arg("to", duration), duration);

const total = Math.round((to - from) * fps);
const t0 = Date.now();
for (let f = 0; f < total; f++) {
  await ev(`window.__trailer.seek(${(from + f / fps).toFixed(5)})`);
  await ev("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"); // let the seek paint
  const shot = await S("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(frames, `${String(f).padStart(5, "0")}.png`), Buffer.from(shot.result.data, "base64"));
  if (f % fps === 0) process.stdout.write(`\r${(f / fps).toFixed(0)}s / ${(total / fps).toFixed(0)}s`);
}
console.log(`\nframes: ${total} in ${((Date.now() - t0) / 1000).toFixed(0)}s, page errors: ${errors.length ? errors.join(" | ") : "none"}`);
ws.close();
chrome.kill();

const music = join(out, "trailer-music.wav");
const video = join(out, "timeinline-trailer.mp4");
const ff = ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", join(frames, "%05d.png")];
if (existsSync(music) && from === 0) ff.push("-ss", "0", "-t", String(to), "-i", music, "-c:a", "aac", "-b:a", "192k", "-shortest");
ff.push("-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", video);
const r = spawnSync("ffmpeg", ff, { stdio: "inherit" });
if (r.status) process.exit(r.status);
console.log(`wrote ${video}${existsSync(music) ? " (with music)" : " (no music found)"}`);
process.exit(0);
