import { randomUUID } from "node:crypto";
import { RULES, type Dec, type Light, type PriceProof } from "./contract";
import { marginFromCloses } from "./margin";

/**
 * LT-04 · Prova de preço (servidor). Preço, liquidez, OHLCV e cotação: mainnet, só leitura.
 * `buildProof` é puro (testável com respostas falsas); `fetchProof` faz a rede.
 * sourceAt: a API onchain não expõe horário de atualização do preço, então usamos o horário
 * da resposta (a prova expira RULES.quoteTtlSeconds depois dele).
 */

export class PriceError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

// ---------------------------------------------------------------------------
// Decimal exato (sem float para unidades)
// ---------------------------------------------------------------------------

/** "1.2e-5" → "0.000012". Aceita só números finitos. */
export function plainDec(s: string): Dec {
  const t = s.trim();
  if (!/^\d+(\.\d+)?([eE][+-]?\d+)?$/.test(t)) throw new PriceError("bad_price", `invalid decimal "${t}"`);
  if (!/[eE]/.test(t)) return t;
  const [m, e] = t.toLowerCase().split("e");
  const [i, f = ""] = m.split(".");
  const shift = Number(e);
  const digits = i + f;
  const point = i.length + shift;
  if (point <= 0) return "0." + "0".repeat(-point) + digits;
  if (point >= digits.length) return digits + "0".repeat(point - digits.length);
  return digits.slice(0, point) + "." + digits.slice(point);
}

/** ceil(totalCents/100 × (1+margem) ÷ preço × 10^decimais), tudo em BigInt. */
export function depositUnits(totalCents: number, marginDec: Dec, priceDec: Dec, decimals: number): string {
  const [pi, pf = ""] = plainDec(priceDec).split(".");
  const P = BigInt(pi + pf);
  if (P === 0n) return "0";
  const [mi, mf = ""] = marginDec.split(".");
  const mScale = 10n ** BigInt(mf.length);
  const mNum = BigInt(mi + mf) + mScale; // (1+margem) × mScale
  const num = BigInt(totalCents) * mNum * 10n ** BigInt(decimals + pf.length);
  const den = 100n * mScale * P;
  return ((num + den - 1n) / den).toString();
}

// ---------------------------------------------------------------------------
// Núcleo puro
// ---------------------------------------------------------------------------

export interface ProofInputs {
  stageId: string;
  totalCents: number;
  days: number;
  mint: string;
  symbol: string;
  decimals: number;
  /** Preço do token (CoinGecko). */
  priceUsd: string;
  pool: string;
  liquidityUsd: number;
  /** Preço do pool mais líquido, usado como comparação se o Jupiter falhar. */
  poolPriceUsd: string;
  jupiterImpliedUsd: string | null;
  /** Fechamentos diários, do mais antigo ao mais novo. */
  closes: number[];
  sourceAt: Date;
}

export function buildProof(i: ProofInputs, now: Date = new Date()): PriceProof {
  const reasons: string[] = [];
  let red = false;
  let yellow = false;

  const price = Number(i.priceUsd);
  if (!Number.isFinite(price) || price <= 0) {
    red = true;
    reasons.push("price missing or zero");
  }
  const expiresAt = new Date(i.sourceAt.getTime() + RULES.quoteTtlSeconds * 1000);
  if (expiresAt <= now) {
    red = true;
    reasons.push("price expired");
  }

  const comparedWith = i.jupiterImpliedUsd ? "jupiter" : "pool";
  const other = Number(i.jupiterImpliedUsd ?? i.poolPriceUsd);
  if (!i.jupiterImpliedUsd) reasons.push("Jupiter unavailable, compared with pool");
  let deviation = 0;
  if (price > 0 && Number.isFinite(other) && other > 0) {
    deviation = Math.abs(other - price) / price;
  } else if (price > 0) {
    red = true;
    reasons.push("no comparison price");
  }
  const devMax = Number(RULES.deviationMax);
  if (deviation > devMax) {
    red = true;
    reasons.push(`deviation of ${(deviation * 100).toFixed(1)}% above ${devMax * 100}%`);
  }

  if (i.liquidityUsd < RULES.liquidityMinUsd) {
    red = true;
    reasons.push(`liquidity $${Math.round(i.liquidityUsd).toLocaleString("en-US")} below $${RULES.liquidityMinUsd.toLocaleString("en-US")}`);
  } else if (i.liquidityUsd < RULES.liquidityYellowUsd) {
    yellow = true;
    reasons.push(`liquidity $${Math.round(i.liquidityUsd).toLocaleString("en-US")} below $${RULES.liquidityYellowUsd.toLocaleString("en-US")}`);
  }

  const m = marginFromCloses(i.closes, i.days);
  if (!m.ok) {
    red = true;
    reasons.push(m.reason ?? "margin refused");
  }

  const light: Light = red ? "red" : yellow ? "yellow" : "green";
  const priceDec = price > 0 ? plainDec(i.priceUsd) : "0";
  return {
    id: randomUUID(),
    stageId: i.stageId,
    mint: i.mint,
    symbol: i.symbol,
    decimals: i.decimals,
    priceUsd: priceDec,
    source: "coingecko_onchain",
    pool: i.pool,
    liquidityUsd: i.liquidityUsd,
    sourceAt: i.sourceAt.toISOString(),
    jupiterImpliedUsd: i.jupiterImpliedUsd,
    comparedWith,
    deviation: deviation.toFixed(4),
    sigmaDaily: m.sigma,
    days: i.days,
    margin: m.margin,
    light,
    reasons,
    expiresAt: expiresAt.toISOString(),
    depositUnits: price > 0 && m.ok ? depositUnits(i.totalCents, m.margin, priceDec, i.decimals) : "0",
  };
}

// ---------------------------------------------------------------------------
// Rede
// ---------------------------------------------------------------------------

const TIMEOUT_MS = 6000;

async function getJson(url: string, headers: Record<string, string> = {}, retry = true): Promise<unknown> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { accept: "application/json", ...headers }, signal: ctl.signal, cache: "no-store" });
    if (res.status === 429 && retry) {
      const wait = Math.min(Number(res.headers.get("retry-after")) || 1, 5) * 1000;
      await new Promise((r) => setTimeout(r, wait));
      return getJson(url, headers, false);
    }
    if (res.status === 404) throw new PriceError("no_data", "CoinGecko has no pool for this token");
    if (!res.ok) throw new PriceError("upstream_http", `upstream returned ${res.status}`);
    return await res.json();
  } catch (e) {
    if (e instanceof PriceError) throw e;
    throw new PriceError("upstream_unreachable", ctl.signal.aborted ? "upstream timed out" : "upstream unreachable");
  } finally {
    clearTimeout(t);
  }
}

function cgConfig(): { base: string; headers: Record<string, string> } {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) return { base: "https://api.geckoterminal.com/api/v2", headers: {} };
  return process.env.COINGECKO_PLAN === "pro"
    ? { base: "https://pro-api.coingecko.com/api/v3/onchain", headers: { "x-cg-pro-api-key": key } }
    : { base: "https://api.coingecko.com/api/v3/onchain", headers: { "x-cg-demo-api-key": key } };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function jupiterImplied(mint: string, decimals: number): Promise<string | null> {
  if (mint === RULES.mainnetUsdcMint) return null; // o Jupiter não cota USDC→USDC
  try {
    const inAmt = 100_000_000; // 100 USDC (6 decimais)
    const q: any = await getJson(
      `https://lite-api.jup.ag/swap/v1/quote?inputMint=${RULES.mainnetUsdcMint}&outputMint=${mint}&amount=${inAmt}&slippageBps=50`,
    );
    const out = BigInt(q.outAmount);
    if (out <= 0n) return null;
    // implícito = 100 USDC ÷ tokens recebidos, com 12 casas
    const scaled = (100n * 10n ** BigInt(decimals) * 10n ** 12n) / out;
    const s = scaled.toString().padStart(13, "0");
    return `${s.slice(0, -12)}.${s.slice(-12)}`;
  } catch {
    return null;
  }
}

/** Endereço base58 de 32 a 44 caracteres. Nada fora disso entra em URL. */
export const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export async function fetchProof(args: { stageId: string; totalCents: number; days: number; mint?: string }): Promise<PriceProof> {
  // Sem mint: Kamino (KMNO) na mainnet, endereço público, só leitura de preço (LT-01). O env só troca o padrão.
  const mint = args.mint ?? (process.env.REAL_TOKEN_MINT || "KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS");
  if (!MINT_RE.test(mint)) throw new PriceError("bad_mint", "invalid token address");
  const { base, headers } = cgConfig();
  const net = `${base}/networks/solana`;

  const [tok, pools]: any[] = await Promise.all([
    getJson(`${net}/tokens/${mint}`, headers),
    getJson(`${net}/tokens/${mint}/pools?page=1`, headers),
  ]);
  const ta = tok?.data?.attributes;
  const list: any[] = pools?.data ?? [];
  if (!ta || list.length === 0) throw new PriceError("no_data", "token or pools not found");
  // Pool de referência = maior reserva entre os pools DO token (ele é a base). Sem isso, SOL e USDC caíam em pools de outros
  // tokens com reserva inflada e poucos dias de vida. Moeda que só aparece como cotação (USDC): vale o maior volume em 24 h.
  const own = list.filter((p) => p.relationships?.base_token?.data?.id?.endsWith(mint) ?? true);
  const by = (p: any) => Number(own.length ? p.attributes.reserve_in_usd : p.attributes.volume_usd?.h24) || 0;
  const top = (own.length ? own : list).reduce((a, b) => (by(b) > by(a) ? b : a));
  const isBase = top.relationships?.base_token?.data?.id?.endsWith(mint) ?? true;
  const poolPrice: string = isBase ? top.attributes.base_token_price_usd : top.attributes.quote_token_price_usd;
  const decimals = Number(ta.decimals);

  const oh: any = await getJson(
    `${net}/pools/${top.attributes.address}/ohlcv/day?limit=${RULES.ohlcvCandles}&token=${isBase ? "base" : "quote"}`,
    headers,
  );
  const rows: number[][] = oh?.data?.attributes?.ohlcv_list ?? [];
  const closes = [...rows].sort((a, b) => a[0] - b[0]).map((r) => Number(r[4]));

  const [jup] = await Promise.all([jupiterImplied(mint, decimals)]);
  return buildProof({
    stageId: args.stageId,
    totalCents: args.totalCents,
    days: args.days,
    mint,
    symbol: String(ta.symbol),
    decimals,
    priceUsd: String(ta.price_usd ?? ""),
    pool: top.attributes.address,
    liquidityUsd: Number(top.attributes.reserve_in_usd),
    poolPriceUsd: String(poolPrice ?? ""),
    jupiterImpliedUsd: jup,
    closes,
    sourceAt: new Date(),
  });
}
