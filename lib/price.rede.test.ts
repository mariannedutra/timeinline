// LT-19 · Rede falsa (CoinGecko, Jupiter): 429, timeout, erro. Sem rede real; setTimeout vira imediato.
import assert from "node:assert/strict";
import { fetchProof, PriceError } from "./price";

const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = ((fn: () => void) => realSetTimeout(fn, 0)) as unknown as typeof setTimeout;

const MINT = "KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS";
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

const day = (i: number) => [i, 0, 0, 0, 0.002 * Math.exp(i % 2 ? 0.01 : -0.01)];
const good = (url: string): Response => {
  if (url.includes("/ohlcv/")) return json({ data: { attributes: { ohlcv_list: Array.from({ length: 31 }, (_, i) => day(i)) } } });
  if (url.includes("/pools?")) return json({ data: [{ attributes: { address: "P", reserve_in_usd: "500000", base_token_price_usd: "0.002", quote_token_price_usd: "1" }, relationships: { base_token: { data: { id: `solana_${MINT}` } } } }] });
  if (url.includes("/tokens/")) return json({ data: { attributes: { symbol: "KMNO", decimals: 6, price_usd: "0.002" } } });
  if (url.includes("jup.ag")) return json({ outAmount: "50000000000" }); // 100 USDC / 50.000 tokens = 0,002
  return json({}, 404);
};
const args = { stageId: "s1", totalCents: 30000, days: 3 };
const setFetch = (f: (url: string, n: number) => Promise<Response> | Response) => {
  let n = 0;
  globalThis.fetch = ((u: string) => Promise.resolve(f(String(u), ++n))) as unknown as typeof fetch;
};

async function main() {
  // caminho feliz com respostas falsas
  setFetch((u) => good(u));
  const ok = await fetchProof(args);
  assert.equal(ok.light, "green");
  assert.equal(ok.comparedWith, "jupiter");
  assert.equal(ok.deviation, "0.0000");

  // 429 uma vez e depois sucesso: tenta de novo
  const seen: Record<string, number> = {};
  setFetch((u) => {
    const k = u.split("?")[0];
    seen[k] = (seen[k] ?? 0) + 1;
    return u.includes("/ohlcv/") && seen[k] === 1 ? json({}, 429, { "retry-after": "1" }) : good(u);
  });
  assert.equal((await fetchProof(args)).light, "green");
  assert.ok(Object.values(seen).some((n) => n === 2), "houve segunda tentativa");

  // 429 duas vezes: erro, sem terceira tentativa
  let hits = 0;
  setFetch((u) => (u.includes("/ohlcv/") ? (hits++, json({}, 429)) : good(u)));
  await assert.rejects(fetchProof(args), (e: unknown) => e instanceof PriceError && e.code === "upstream_http");
  assert.equal(hits, 2);

  // timeout: fetch que só termina quando o AbortController corta
  globalThis.fetch = ((_u: string, init?: RequestInit) =>
    new Promise((_r, rej) => init?.signal?.addEventListener("abort", () => rej(new Error("aborted"))))) as unknown as typeof fetch;
  await assert.rejects(fetchProof(args), (e: unknown) => e instanceof PriceError && /timed out/.test(e.message));

  // sem pools: erro claro; Jupiter fora do ar: prova ainda sai, comparada com o pool
  setFetch((u) => (u.includes("/pools?") ? json({ data: [] }) : good(u)));
  await assert.rejects(fetchProof(args), (e: unknown) => e instanceof PriceError && e.code === "no_data");
  setFetch((u) => (u.includes("jup.ag") ? json({}, 500) : good(u)));
  const noJup = await fetchProof(args);
  assert.equal(noJup.comparedWith, "pool");
  assert.equal(noJup.jupiterImpliedUsd, null);

  // preço zero na fonte: vermelho e depósito 0
  setFetch((u) => (u.includes("/tokens/") && !u.includes("/pools") ? json({ data: { attributes: { symbol: "K", decimals: 6, price_usd: "0" } } }) : good(u)));
  const zero = await fetchProof(args);
  assert.equal(zero.light, "red");
  assert.equal(zero.depositUnits, "0");
  console.log("price.rede ok");
}
main().catch((e) => { console.error(e); process.exit(1); });
