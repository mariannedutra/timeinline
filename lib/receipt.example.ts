/**
 * LT-16 · Dados do recibo na amostra (FICTÍCIOS). O recibo real vem do servidor: Attempt + PriceProof + DeliveryProof (LT-14/LT-15).
 * shortcut: assinaturas e hash do Memo são marcadores de exemplo, não existem na devnet; trocar pelos de `Attempt.signature`/`DeliveryProof`.
 */
import { feeCents } from "./contract";
import { exampleJobView } from "./contract.example";
import { chainJobId, contractedCents, type JobState } from "./job.example";

const proof = exampleJobView.stages[0].priceProof!;

export interface ReceiptData {
  jobId: string;
  title: string;
  client: string;
  editor: string;
  editorWallet: string;
  contractedCents: number;
  editorCents: number;
  feeCents: number;
  symbol: string;
  leftoverUnits: string;
  /** `null` = sem preço na liberação, então a parte em US$ some. */
  leftoverUsdCents: number | null;
  /** true = números da cadeia (não do exemplo). */
  onchain: boolean;
  depositUnits: string;
  priceUsd: string;
  priceAt: string;
  memo: string;
  sigs: { deposit: string; release: string; memo: string };
  /** true quando as duas assinaturas são reais (devnet, conferidas no RPC). */
  real: boolean;
  /** LT-15: versão aprovada gravada no Memo `escopo:v1:<hash>`; ausente na amostra ou se o servidor não confirmou. */
  approval?: NonNullable<JobState["approval"]>;
}

/** Endereço ou hash curto: abcdef…uvwxyz. */
export const short = (s: string) => (s.length > 14 ? `${s.slice(0, 6)}…${s.slice(-6)}` : s);
export const when = (iso: string) =>
  `${new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Araguaina" })} (UTC−3)`;

/** Unidades inteiras do token em texto legível: "191,565" ou "0.000001". */
export function fmtUnits(units: bigint, decimals: number): string {
  const base = 10n ** BigInt(decimals);
  const frac = (units % base).toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${(units / base).toLocaleString("en-US")}${frac ? `.${frac}` : ""}`;
}

export function buildReceipt(s: JobState, title: string, client: string, editor: string): ReceiptData {
  const c = s.chain;
  const real = !!(s.sigs?.deposit && s.sigs?.release);
  const total = contractedCents(s);
  const fee = feeCents(total);
  const dec = BigInt(proof.decimals);
  const price = BigInt(Math.round(Number(proof.priceUsd) * 1e9)); // preço em 1e-9 US$, basta para o exemplo
  const need = (BigInt(total) * 10n ** dec * 1_000_000_000n + 100n * price - 1n) / (100n * price); // unidades pelo valor contratado, arredondado para cima
  const left = BigInt(proof.depositUnits) > need ? BigInt(proof.depositUnits) - need : 0n;
  const cdec = BigInt(c?.decimals ?? 0);
  const refund = BigInt(c?.refundUnits ?? 0);
  const rp = c?.releasePriceUsd ? BigInt(Math.round(Number(c.releasePriceUsd) * 1e12)) : 0n;
  return {
    jobId: s.jobId,
    title,
    client,
    editor,
    editorWallet: c?.editorWallet ?? exampleJobView.job.editorWallet,
    contractedCents: total,
    editorCents: total - fee,
    feeCents: fee,
    symbol: c?.symbol ?? proof.symbol,
    leftoverUnits: c ? fmtUnits(refund, c.decimals) : fmtUnits(left, proof.decimals),
    leftoverUsdCents: c ? (rp ? Number((refund * rp * 100n) / (10n ** cdec * 10n ** 12n)) : null) : Number((left * price * 100n) / (10n ** dec * 1_000_000_000n)),
    onchain: !!c,
    depositUnits: c ? fmtUnits(BigInt(c.depositUnits), c.decimals) : fmtUnits(BigInt(proof.depositUnits), proof.decimals),
    priceUsd: c?.priceUsd ?? proof.priceUsd,
    priceAt: c?.priceAt ?? proof.sourceAt,
    memo: real ? `timeinline:release:${chainJobId(s)}:s1` : "0".repeat(8) + "5a3c1e9b7d24f60812ac4be7d90135f6c8a2e47b19d03f5a6c7e8b21",
    real,
    approval: s.approval,
    sigs: {
      deposit: s.sigs?.deposit ?? "SAMPLE-deposit-signature-not-on-chain",
      release: s.sigs?.release ?? "SAMPLE-release-signature-not-on-chain",
      memo: "SAMPLE-memo-signature-not-on-chain",
    },
  };
}
