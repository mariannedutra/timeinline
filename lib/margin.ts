import { RULES, type Dec } from "./contract";

/**
 * LT-05 · σ diária e margem. Puro, sem dependências.
 * Formato: `Dec` sempre com 4 casas ("0.0500", "0.2771"), igual ao arredondamento da regra.
 * shortcut: aritmética em float só para σ e margem (não é dinheiro); o depósito usa decimal exato em price.ts.
 */

/** σ diária: desvio-padrão amostral (n-1) dos retornos log dos fechamentos consecutivos. */
export function sigmaDaily(closes: number[]): number {
  if (closes.length < RULES.ohlcvCandles) {
    throw new Error(`need ${RULES.ohlcvCandles} daily candles, got ${closes.length}`);
  }
  if (closes.some((c) => !Number.isFinite(c) || c <= 0)) throw new Error("invalid close price");
  const r: number[] = [];
  for (let i = 1; i < closes.length; i++) r.push(Math.log(closes[i] / closes[i - 1]));
  const mean = r.reduce((a, b) => a + b, 0) / r.length;
  return Math.sqrt(r.reduce((a, b) => a + (b - mean) ** 2, 0) / (r.length - 1));
}

export function margin(sigma: number, days: number): { margin: Dec; ok: boolean; reason?: string } {
  const m = Math.max(Number(RULES.marginMin), 2 * sigma * Math.sqrt(days));
  const out = m.toFixed(4);
  if (Number(out) > Number(RULES.marginMax)) {
    return {
      margin: out,
      ok: false,
      reason: `margin ${Math.round(m * 100)}% above ${Number(RULES.marginMax) * 100}%`,
    };
  }
  return { margin: out, ok: true };
}

/** Das velas diárias à margem. Recusa com menos de 31 velas. */
export function marginFromCloses(
  closes: number[],
  days: number,
): { sigma: Dec; margin: Dec; ok: boolean; reason?: string } {
  if (closes.length < RULES.ohlcvCandles) {
    return {
      sigma: "0.0000",
      margin: "0.0000",
      ok: false,
      reason: `only ${closes.length} day${closes.length === 1 ? "" : "s"} of price history, need ${RULES.ohlcvCandles}`,
    };
  }
  const sigma = sigmaDaily(closes);
  return { sigma: sigma.toFixed(4), ...margin(sigma, days) };
}
