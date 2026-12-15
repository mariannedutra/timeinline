import { readFileSync } from "node:fs";
import path from "node:path";
import { Connection, Keypair, PublicKey, Transaction, TransactionInstruction, clusterApiUrl, sendAndConfirmTransaction, type ParsedTransactionWithMeta } from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddressSync,
} from "@solana/spl-token";
import { feeCents } from "./contract";
import { depositUnits as unitsFor, fetchProof, MINT_RE } from "./price";
import { approvalHash, approvalMemo, type ApprovalFields } from "./approval";

/**
 * LT-06 + LT-14 · Depósito e liberação reais na devnet (servidor). Sem banco: a idempotência vem do Memo
 * (`timeinline:<tipo>:<job>:<etapa>`) lido nas últimas assinaturas do cofre. A carteira do cliente é de teste e fica no servidor.
 * Preço: mainnet, só leitura (lib/price.ts). Liquidação: só devnet.
 * shortcut: totalCents/days vêm do navegador (sem banco para guardar o contrato); a LT-09 passa a ler do banco.
 * shortcut: a busca do Memo olha as últimas 100 assinaturas do cofre; para a demo basta, com banco vira consulta direta.
 */

const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
const DEVNET_GENESIS = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
const USDC_DECIMALS = 6;
const CENT_TO_USDC_UNITS = 10_000n; // 1 centavo = 0,01 USDC = 10_000 unidades de 6 casas

export class DevnetError extends Error {
  constructor(public status: number, public code: string, message: string, public reasons: string[] = []) {
    super(message);
  }
}

// ---------------------------------------------------------------------------
// Núcleo puro (testável sem rede)
// ---------------------------------------------------------------------------

export const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;

export const memoRef = (kind: "deposit" | "release", jobId: string, stageId: string) => `timeinline:${kind}:${jobId}:${stageId}`;

/** O campo `memo` do RPC vem como "[34] texto" e junta vários memos com "; ". Igualdade exata, nunca prefixo. */
export function memoMatches(memoField: string | null | undefined, ref: string): boolean {
  return !!memoField && memoField.split("; ").some((m) => m.replace(/^\[\d+\] /, "") === ref);
}

/** Segundo Memo do depósito: token e preço usados, gravados na cadeia (a liberação lê daqui, não do navegador). */
export const quoteMemo = (mint: string, priceUsd: string, margin: string, sourceAt: string) =>
  `timeinline:quote:v1:${mint}:${priceUsd}:${margin}:${Math.floor(Date.parse(sourceAt) / 1000)}`;

export function parseQuoteMemo(text: string): { mint: string; priceUsd: string; margin: string; at: string } | null {
  const m = /^timeinline:quote:v1:([^:]+):(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):(\d{1,12})$/.exec(text);
  if (!m || !MINT_RE.test(m[1])) return null;
  return { mint: m[1], priceUsd: m[2], margin: m[3], at: new Date(Number(m[4]) * 1000).toISOString() };
}

export interface ReleaseAmounts {
  editorCents: number;
  feeCents: number;
  editorUnits: bigint;
  feeUnits: bigint;
  /** Token espelho que volta ao cliente: depositado − ceil(valor ÷ preço novo), nunca negativo. */
  refundUnits: bigint;
}

export function releaseAmounts(amountCents: number, depositedUnits: bigint, priceUsd: string, decimals: number): ReleaseAmounts {
  const fee = feeCents(amountCents);
  const need = BigInt(unitsFor(amountCents, "0", priceUsd, decimals));
  return {
    editorCents: amountCents - fee,
    feeCents: fee,
    editorUnits: BigInt(amountCents - fee) * CENT_TO_USDC_UNITS,
    feeUnits: BigInt(fee) * CENT_TO_USDC_UNITS,
    refundUnits: depositedUnits > need ? depositedUnits - need : 0n,
  };
}

export interface TokenBal {
  mint: string;
  owner?: string;
  uiTokenAmount: { amount: string };
}
export interface Expected {
  owner: string;
  mint: string;
  /** Variação exata em unidades: negativa para quem paga. */
  delta: bigint;
}

/** Variação por "dono|mint" entre os saldos antes e depois. Conta nova (sem saldo antes) conta como zero. */
export function tokenDeltas(pre: TokenBal[], post: TokenBal[]): Map<string, bigint> {
  const m = new Map<string, bigint>();
  const add = (b: TokenBal, sign: bigint) => {
    const k = `${b.owner}|${b.mint}`;
    m.set(k, (m.get(k) ?? 0n) + sign * BigInt(b.uiTokenAmount.amount));
  };
  pre.forEach((b) => add(b, -1n));
  post.forEach((b) => add(b, 1n));
  return m;
}

/** Cada variação esperada tem de bater exata, e nenhuma outra pode existir (destino ou valor errado → motivo). */
export function checkDeltas(deltas: Map<string, bigint>, expected: Expected[]): string[] {
  const reasons: string[] = [];
  const want = new Map(expected.map((e) => [`${e.owner}|${e.mint}`, e.delta]));
  for (const [k, d] of want) {
    const got = deltas.get(k) ?? 0n;
    if (got !== d) reasons.push(`${k.split("|")[0]} expected ${d} but got ${got}`);
  }
  for (const [k, d] of deltas) if (d !== 0n && !want.has(k)) reasons.push(`unexpected movement of ${d} for ${k.split("|")[0]}`);
  return reasons;
}

// ---------------------------------------------------------------------------
// Rede
// ---------------------------------------------------------------------------

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new DevnetError(503, "devnet_not_configured", `${name} is not set. Run pnpm devnet:setup`);
  return v;
}

/** A chave pode vir do env (deploy) ou do arquivo (local). O env tem prioridade. Nunca logar o conteúdo. */
function loadKey(envName: string, pathEnv: string | null, fallbackFile: string): Keypair {
  const raw = process.env[envName]?.trim();
  try {
    const json = raw ?? readFileSync(path.resolve(/*turbopackIgnore: true*/ process.cwd(), (pathEnv && process.env[pathEnv]) || fallbackFile), "utf8");
    return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(json)));
  } catch {
    throw new DevnetError(503, "devnet_not_configured", `${envName} (or its wallet file) is missing or invalid`);
  }
}

let genesisOk: Promise<void> | null = null;
function connection(): Connection {
  const url = process.env.SOLANA_RPC_URL ?? clusterApiUrl("devnet");
  if (/mainnet/i.test(url)) throw new DevnetError(503, "not_devnet", "refused: RPC is not devnet");
  const conn = new Connection(url, "confirmed");
  genesisOk ??= conn.getGenesisHash().then((h) => {
    if (h !== DEVNET_GENESIS) throw new DevnetError(503, "not_devnet", "refused: RPC is not devnet");
  });
  genesisOk.catch(() => (genesisOk = null)); // falha de rede não trava para sempre
  return conn;
}

const memoIx = (text: string) => new TransactionInstruction({ programId: MEMO_PROGRAM, keys: [], data: Buffer.from(text, "utf8") });
export const explorerUrl = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;

async function ctx() {
  const conn = connection();
  await genesisOk;
  const cofre = loadKey("COFRE_SECRET_KEY", "COFRE_KEYPAIR_PATH", "wallets/cofre.json");
  return {
    conn,
    cofre,
    // preguiçoso: o Blink (carteira do visitante) não precisa da chave do cliente de teste
    get cliente() {
      return loadKey("CLIENTE_SECRET_KEY", null, "wallets/cliente.json");
    },
    espelho: new PublicKey(env("ESPELHO_MINT")),
    decimals: Number(process.env.ESPELHO_DECIMALS ?? 6),
    usdc: new PublicKey(env("USDC_TEST_MINT")),
    editora: new PublicKey(env("EDITORA_WALLET")),
    taxa: new PublicKey(env("TAXA_WALLET")),
  };
}
type Ctx = Awaited<ReturnType<typeof ctx>>;

/** Assinatura já enviada com este Memo (sem erro), se houver. */
export async function findByRef(c: Ctx, ref: string): Promise<string | null> {
  const list = await c.conn.getSignaturesForAddress(c.cofre.publicKey, { limit: 100 }, "confirmed");
  return list.find((s) => !s.err && memoMatches(s.memo, ref))?.signature ?? null;
}

async function fetchTx(conn: Connection, sig: string): Promise<ParsedTransactionWithMeta | null> {
  for (let i = 0; i < 6; i++) {
    const tx = await conn.getParsedTransaction(sig, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
    if (tx) return tx;
    await new Promise((r) => setTimeout(r, 700));
  }
  return null;
}

/** Confere a transação no RPC: sem erro, assinada pelos esperados, Memo certo, e variações de saldo exatas. */
export async function verify(sig: string, expected: { memo: string; signers: string[]; moves: Expected[] }): Promise<{ ok: boolean; reasons: string[] }> {
  const c = connection();
  await genesisOk;
  return checkTx(await fetchTx(c, sig), expected);
}

/** Parte pura da conferência (testável sem RPC). */
export function checkTx(tx: ParsedTransactionWithMeta | null, expected: { memo: string; signers: string[]; moves: Expected[] }): { ok: boolean; reasons: string[] } {
  if (!tx || !tx.meta) return { ok: false, reasons: ["transaction not found on devnet"] };
  const reasons: string[] = [];
  if (tx.meta.err) reasons.push("transaction failed on chain");
  const signers = tx.transaction.message.accountKeys.filter((k) => k.signer).map((k) => k.pubkey.toBase58());
  for (const s of expected.signers) if (!signers.includes(s)) reasons.push(`missing signer ${s}`);
  const memos = tx.transaction.message.instructions.filter((i) => i.programId.equals(MEMO_PROGRAM)).map((i) => ("parsed" in i ? String(i.parsed) : ""));
  if (!memos.includes(expected.memo)) reasons.push("memo does not match");
  const deltas = tokenDeltas((tx.meta.preTokenBalances ?? []) as TokenBal[], (tx.meta.postTokenBalances ?? []) as TokenBal[]);
  reasons.push(...checkDeltas(deltas, expected.moves));
  return { ok: reasons.length === 0, reasons };
}

/** Lê quanto o cofre recebeu e qual cotação foi gravada nesta transação de depósito (a prova é a própria cadeia). */
async function depositOnChain(c: Ctx, sig: string): Promise<{ units: bigint; quote: ReturnType<typeof parseQuoteMemo> }> {
  const tx = await fetchTx(c.conn, sig);
  if (!tx?.meta) throw new DevnetError(502, "tx_unreadable", "could not read the deposit transaction");
  const d = tokenDeltas((tx.meta.preTokenBalances ?? []) as TokenBal[], (tx.meta.postTokenBalances ?? []) as TokenBal[]);
  const memos = tx.transaction.message.instructions.filter((i) => i.programId.equals(MEMO_PROGRAM)).map((i) => ("parsed" in i ? String(i.parsed) : ""));
  const quote = memos.map(parseQuoteMemo).find((q) => q) ?? null;
  return { units: d.get(`${c.cofre.publicKey.toBase58()}|${c.espelho.toBase58()}`) ?? 0n, quote };
}

/** Transação de depósito (app e Blink usam esta). Quem paga a taxa pode ser outro que o dono dos tokens. */
export function depositTx(a: { feePayer: PublicKey; owner: PublicKey; vault: PublicKey; mint: PublicKey; decimals: number; units: bigint; ref: string; quote?: string }): Transaction {
  const from = getAssociatedTokenAddressSync(a.mint, a.owner);
  const to = getAssociatedTokenAddressSync(a.mint, a.vault);
  const tx = new Transaction().add(
    createAssociatedTokenAccountIdempotentInstruction(a.feePayer, to, a.vault, a.mint),
    createTransferCheckedInstruction(from, a.mint, to, a.owner, a.units, a.decimals),
    memoIx(a.ref),
  );
  return a.quote ? tx.add(memoIx(a.quote)) : tx;
}

/** LT-17 · Blink: transação NÃO assinada, com a carteira do visitante como pagadora e dona dos tokens. Nada é enviado. */
export async function blinkDeposit(account: PublicKey, a: { jobId: string; stageId: string; totalCents: number; days: number; mint?: string }): Promise<{ transaction: string; units: string }> {
  const ref = memoRef("deposit", a.jobId, a.stageId);
  const c = await ctx();
  if (await findByRef(c, ref)) throw new DevnetError(409, "already_deposited", "Already deposited");
  const proof = await fetchProof({ stageId: a.stageId, totalCents: a.totalCents, days: a.days, mint: a.mint });
  if (proof.light === "red") throw new DevnetError(422, "price_red", "Deposit refused: the price check is red", proof.reasons);
  // mesma quantidade humana do token real, com as casas do espelho
  const units = BigInt(unitsFor(a.totalCents, proof.margin, proof.priceUsd, c.decimals));
  if (units <= 0n) throw new DevnetError(422, "bad_amount", "Deposit refused: zero tokens to deposit");
  const quote = quoteMemo(proof.mint, proof.priceUsd, proof.margin, proof.sourceAt);
  const tx = depositTx({ feePayer: account, owner: account, vault: c.cofre.publicKey, mint: c.espelho, decimals: c.decimals, units, ref, quote });
  tx.feePayer = account;
  tx.recentBlockhash = (await c.conn.getLatestBlockhash("confirmed")).blockhash;
  return { transaction: tx.serialize({ requireAllSignatures: false, verifySignatures: false }).toString("base64"), units: units.toString() };
}

const inflight = new Map<string, Promise<unknown>>();
/** Duas chamadas ao mesmo tempo para a mesma referência esperam a mesma operação (o scan sozinho não pega a corrida). */
export function once<T>(ref: string, fn: () => Promise<T>): Promise<T> {
  const p = (inflight.get(ref) as Promise<T> | undefined) ?? fn().finally(() => inflight.delete(ref));
  inflight.set(ref, p);
  return p;
}

export interface Result {
  signature: string;
  explorerUrl: string;
  verified: boolean;
  reasons: string[];
  /** true quando a assinatura já existia (chamada repetida): nada novo foi enviado. */
  existing: boolean;
  amounts: Record<string, string | number>;
}

export function deposit(a: { jobId: string; stageId: string; totalCents: number; days: number; mint?: string }): Promise<Result> {
  const ref = memoRef("deposit", a.jobId, a.stageId);
  return once(ref, async () => {
    const c = await ctx();
    const me = c.cofre.publicKey.toBase58();
    const client = c.cliente.publicKey.toBase58();
    const mint = c.espelho.toBase58();
    let sig = await findByRef(c, ref);
    const existing = !!sig;
    let units: bigint;
    let quote: ReturnType<typeof parseQuoteMemo> = null;
    if (sig) ({ units, quote } = await depositOnChain(c, sig));
    else {
      const proof = await fetchProof({ stageId: a.stageId, totalCents: a.totalCents, days: a.days, mint: a.mint });
      if (proof.light === "red") throw new DevnetError(422, "price_red", "deposit refused: the price check is red", proof.reasons);
      units = BigInt(unitsFor(a.totalCents, proof.margin, proof.priceUsd, c.decimals));
      if (units <= 0n) throw new DevnetError(422, "bad_amount", "deposit refused: zero tokens to deposit");
      const cliente = c.cliente;
      const q = quoteMemo(proof.mint, proof.priceUsd, proof.margin, proof.sourceAt);
      quote = parseQuoteMemo(q);
      const tx = depositTx({ feePayer: c.cofre.publicKey, owner: cliente.publicKey, vault: c.cofre.publicKey, mint: c.espelho, decimals: c.decimals, units, ref, quote: q });
      sig = await sendAndConfirmTransaction(c.conn, tx, [c.cofre, cliente], { commitment: "confirmed" });
    }
    const v = await verify(sig, {
      memo: ref,
      signers: [me, client],
      moves: [{ owner: client, mint, delta: -units }, { owner: me, mint, delta: units }],
    });
    return { signature: sig, explorerUrl: explorerUrl(sig), verified: v.ok, reasons: v.reasons, existing, amounts: {
        depositUnits: units.toString(), decimals: c.decimals, editorWallet: c.editora.toBase58(),
        ...(quote && { mint: quote.mint, priceUsd: quote.priceUsd, margin: quote.margin, priceAt: quote.at }),
      },
    };
  });
}

export function release(a: { jobId: string; stageId: string; amountCents: number; days: number }): Promise<Result> {
  const ref = memoRef("release", a.jobId, a.stageId);
  return once(ref, async () => {
    const c = await ctx();
    const me = c.cofre.publicKey.toBase58();
    const client = c.cliente.publicKey.toBase58();
    const editor = c.editora.toBase58();
    const fee = c.taxa.toBase58();
    const depSig = await findByRef(c, memoRef("deposit", a.jobId, a.stageId));
    if (!depSig) throw new DevnetError(409, "no_deposit", "no confirmed deposit found for this stage");
    const { units: dep, quote } = await depositOnChain(c, depSig);
    let sig = await findByRef(c, ref);
    const existing = !!sig;
    // Preço novo: só leitura da mainnet. Vermelho não bloqueia a liberação (o editor já entregou), mas preço zero sim.
    // Chamada repetida não consulta preço: o reembolso conferido vem da própria transação (abaixo).
    let price = "1";
    let newPrice: string | undefined;
    if (!sig) {
      const proof = await fetchProof({ stageId: a.stageId, totalCents: a.amountCents, days: a.days, mint: quote?.mint });
      if (!(Number(proof.priceUsd) > 0)) throw new DevnetError(503, "no_price", "release paused: no valid price for the refund", proof.reasons);
      price = newPrice = proof.priceUsd;
    }
    const amt = releaseAmounts(a.amountCents, dep, price, c.decimals);
    if (!sig) {
      const usdcFrom = getAssociatedTokenAddressSync(c.usdc, c.cofre.publicKey);
      const ata = (owner: PublicKey) => getAssociatedTokenAddressSync(c.usdc, owner);
      const tx = new Transaction().add(
        createAssociatedTokenAccountIdempotentInstruction(c.cofre.publicKey, ata(c.editora), c.editora, c.usdc),
        createAssociatedTokenAccountIdempotentInstruction(c.cofre.publicKey, ata(c.taxa), c.taxa, c.usdc),
        createTransferCheckedInstruction(usdcFrom, c.usdc, ata(c.editora), c.cofre.publicKey, amt.editorUnits, USDC_DECIMALS),
        createTransferCheckedInstruction(usdcFrom, c.usdc, ata(c.taxa), c.cofre.publicKey, amt.feeUnits, USDC_DECIMALS),
      );
      if (amt.refundUnits > 0n)
        tx.add(
          createTransferCheckedInstruction(
            getAssociatedTokenAddressSync(c.espelho, c.cofre.publicKey), c.espelho,
            getAssociatedTokenAddressSync(c.espelho, c.cliente.publicKey), c.cofre.publicKey, amt.refundUnits, c.decimals,
          ),
        );
      tx.add(memoIx(ref));
      sig = await sendAndConfirmTransaction(c.conn, tx, [c.cofre], { commitment: "confirmed" });
    }
    const usdc = c.usdc.toBase58();
    const mint = c.espelho.toBase58();
    const refund = existing ? await refundOf(c, sig) : amt.refundUnits;
    const moves: Expected[] = [
      { owner: me, mint: usdc, delta: -(amt.editorUnits + amt.feeUnits) },
      { owner: editor, mint: usdc, delta: amt.editorUnits },
      { owner: fee, mint: usdc, delta: amt.feeUnits },
    ];
    if (refund > 0n) moves.push({ owner: me, mint, delta: -refund }, { owner: client, mint, delta: refund });
    const v = await verify(sig, { memo: ref, signers: [me], moves });
    return {
      signature: sig, explorerUrl: explorerUrl(sig), verified: v.ok, reasons: v.reasons, existing,
      amounts: { editorCents: amt.editorCents, feeCents: amt.feeCents, refundUnits: refund.toString(), decimals: c.decimals, ...(newPrice && { priceUsd: newPrice }) },
    };
  });
}

/** LT-15 · Grava o hash da versão aprovada num Memo assinado pelo cofre. Mesmo hash já gravado → devolve a assinatura existente. */
export function approve(f: ApprovalFields): Promise<{ signature: string; explorerUrl: string; hash: string; existing: boolean; verified: boolean; reasons: string[] }> {
  const hash = approvalHash(f);
  const memo = approvalMemo(hash);
  return once(memo, async () => {
    const c = await ctx();
    let sig = await findByRef(c, memo);
    const existing = !!sig;
    sig ??= await sendAndConfirmTransaction(c.conn, new Transaction().add(memoIx(memo)), [c.cofre], { commitment: "confirmed" });
    const v = await verify(sig, { memo, signers: [c.cofre.publicKey.toBase58()], moves: [] });
    return { signature: sig, explorerUrl: explorerUrl(sig), hash, existing, verified: v.ok, reasons: v.reasons };
  });
}

async function refundOf(c: Ctx, sig: string): Promise<bigint> {
  const tx = await fetchTx(c.conn, sig);
  if (!tx?.meta) return 0n;
  const d = tokenDeltas((tx.meta.preTokenBalances ?? []) as TokenBal[], (tx.meta.postTokenBalances ?? []) as TokenBal[]);
  return d.get(`${c.cliente.publicKey.toBase58()}|${c.espelho.toBase58()}`) ?? 0n;
}

/** Resposta de erro padrão das rotas. Mensagens nunca incluem chave ou conteúdo de arquivo. */
export function errorResponse(e: unknown): Response {
  const err = e instanceof DevnetError ? e : new DevnetError(500, "internal", "devnet operation failed");
  if (!(e instanceof DevnetError)) console.error("devnet error:", e instanceof Error ? e.message.slice(0, 200) : "unknown");
  return Response.json({ error: { status: err.status, code: err.code, message: err.message, reasons: err.reasons } }, { status: err.status, headers: { "cache-control": "no-store" } });
}

export const noStore = { "cache-control": "no-store" };

/** LT-17 · Só confere as variáveis (sem rede, sem ler chave): o Blink GET avisa "indisponível" em vez de montar um botão que falha. */
export const devnetConfigured = () =>
  !!(process.env.ESPELHO_MINT && process.env.USDC_TEST_MINT && process.env.EDITORA_WALLET && process.env.TAXA_WALLET && (process.env.COFRE_SECRET_KEY || process.env.COFRE_KEYPAIR_PATH));
