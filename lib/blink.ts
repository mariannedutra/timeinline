import type { PriceProof } from "./contract";
import { contractedCents, initialJob, sampleJob } from "./job.example";

/**
 * LT-17 · Solana Action / Blink do depósito (devnet). JSON e cabeçalhos à mão, sem @solana/actions.
 * Spec: https://solana.com/docs/advanced/actions
 * shortcut: o "id" é um job de exemplo (lib/job.example.ts); com a LT-09 vira consulta ao banco.
 */

export const DEVNET_BLOCKCHAIN_ID = "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1";

export const ACTION_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
  "access-control-allow-headers": "Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids",
  "access-control-expose-headers": "X-Action-Version, X-Blockchain-Ids",
  "content-type": "application/json",
  "x-action-version": "2.4",
  "x-blockchain-ids": DEVNET_BLOCKCHAIN_ID,
  "cache-control": "no-store",
} as const;

export interface ActionGet {
  type: "action";
  icon: string;
  title: string;
  description: string;
  label: string;
  disabled?: boolean;
  error?: { message: string };
}

export const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

/** Etapa do exemplo: jobId = id, stageId "s1" (igual ao app), valor = soma das etapas não recusadas. */
export function stageFor(id: string): { jobId: string; stageId: string; title: string; totalCents: number; days: number } | null {
  const h = sampleJob(id);
  if (!h) return null;
  const days = Math.min(365, Math.max(1, Math.ceil((Date.parse(`${h.deadline}T00:00:00Z`) - Date.now()) / 864e5)));
  return { jobId: h.id, stageId: "s1", title: h.title, totalCents: contractedCents(initialJob(h)), days };
}

export function actionGet(a: { icon: string; title: string; totalCents: number; proof: PriceProof | null; error?: string }): ActionGet {
  const amount = usd(a.totalCents);
  const base = { type: "action" as const, icon: a.icon, title: `${a.title} · deposit ${amount}`, label: `Deposit ${amount}` };
  const fail = a.error ?? (a.proof?.light === "red" ? `Deposit paused: the price check is red${a.proof.reasons[0] ? ` (${a.proof.reasons[0]})` : ""}.` : null);
  if (fail || !a.proof)
    return { ...base, description: `Devnet demo: ${amount} held in the vault until you approve the work. ${fail ?? ""}`.trim(), disabled: true, error: { message: fail ?? "Deposit unavailable." } };
  const p = a.proof;
  const tokens = (Number(p.depositUnits) / 10 ** p.decimals).toLocaleString("en-US", { maximumFractionDigits: 2 });
  return {
    ...base,
    description:
      `Reserve ${amount} for this job in the Timeinline vault. You send about ${tokens} ${p.symbol} (devnet mirror token) ` +
      `with a ${Math.round(Number(p.margin) * 1000) / 10}% safety margin for price swings. Price light: ${p.light}. ` +
      `Prices from CoinGecko (mainnet, read-only). Deposit and release happen on Solana devnet; the swap is simulated.`,
  };
}
