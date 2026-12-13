// LT-19 · Valores: semáforo, arredondamento, conferência de transação, idempotência, ordem do dinheiro. Sem rede, relógio fixo.
import assert from "node:assert/strict";
import { PublicKey, type ParsedTransactionWithMeta } from "@solana/web3.js";
import { feeCents } from "./contract";
import { checkTx, findByRef, once, releaseAmounts, type TokenBal } from "./devnet";
import { jobReducer, initialJob, sampleJob, type JobAction, type JobState } from "./job.example";
import { buildProof, depositUnits, type ProofInputs } from "./price";

const now = new Date("2026-12-13T12:00:00Z");
const closes: number[] = [0.002];
for (let i = 1; i < 31; i++) closes.push(closes[i - 1] * Math.exp(i % 2 ? 0.01 : -0.01));
const base: ProofInputs = {
  stageId: "s1", totalCents: 30000, days: 3, mint: "M", symbol: "K", decimals: 6,
  priceUsd: "100", pool: "P", liquidityUsd: 500_000, poolPriceUsd: "100",
  jupiterImpliedUsd: "100", closes, sourceAt: now,
};
const light = (o: Partial<ProofInputs>, at = now) => buildProof({ ...base, ...o }, at).light;

// --- prova expirada: TTL de 120 s, o instante exato já expira
assert.equal(light({}, new Date(now.getTime() + 119_999)), "green");
assert.equal(light({}, new Date(now.getTime() + 120_000)), "red");
assert.ok(buildProof(base, new Date(now.getTime() + 999_000)).reasons.includes("price expired"));

// --- desvio: 3% exato passa, 3,01% é vermelho
assert.equal(light({ jupiterImpliedUsd: "103" }), "green");
assert.equal(light({ jupiterImpliedUsd: "97" }), "green");
assert.equal(light({ jupiterImpliedUsd: "103.01" }), "red");
assert.equal(light({ jupiterImpliedUsd: "96.99" }), "red");

// --- liquidez: < 50k vermelho; 50k a < 100k amarelo; 100k verde
assert.equal(light({ liquidityUsd: 49_999 }), "red");
assert.equal(light({ liquidityUsd: 50_000 }), "yellow");
assert.equal(light({ liquidityUsd: 99_999 }), "yellow");
assert.equal(light({ liquidityUsd: 100_000 }), "green");

// --- σ alta: margem > 50% recusa, e o depósito sai zerado
const wild: number[] = [100];
for (let i = 1; i < 31; i++) wild.push(wild[i - 1] * Math.exp(i % 2 ? 0.2 : -0.2));
const refused = buildProof({ ...base, closes: wild, days: 4 }, now);
assert.equal(refused.light, "red");
assert.equal(refused.depositUnits, "0");
assert.ok(refused.reasons.some((r) => /above 50%/.test(r)));

// --- preço zero, ausente ou lixo: vermelho, depósito 0
for (const p of ["0", "", "abc", "-1"]) {
  const r = buildProof({ ...base, priceUsd: p }, now);
  assert.equal(r.light, "red", `preço "${p}"`);
  assert.equal(r.depositUnits, "0");
}
// sem preço de comparação (Jupiter e pool zerados): vermelho
assert.equal(light({ jupiterImpliedUsd: null, poolPriceUsd: "0" }), "red");

// --- arredondamento do depósito: sempre ceil exato, nunca falta
assert.equal(depositUnits(30000, "0.0500", "1", 6), "315000000");
assert.equal(depositUnits(100, "0", "3", 6), "333334"); // 333333,33 sobe
assert.equal(depositUnits(30000, "0.0500", "1e-9", 6), "315000000000000000"); // preço minúsculo
assert.equal(depositUnits(30000, "0.0500", "0.000000001", 6), "315000000000000000");
assert.equal(depositUnits(30000, "0.2771", "0", 6), "0");
for (const [cents, m, p, d] of [
  [30000, "0.2771", "0.002", 6], [9000, "0.0500", "0.123456789012", 9], [7000, "0.1234", "7.000000001", 9],
  [100, "0.5000", "1e-9", 9], [1, "0.0500", "99999.99999", 6], [30000, "0.0500", "0.000123456789", 8],
] as const) {
  const u = BigInt(depositUnits(cents, m, p, d));
  const [pi, pf = ""] = p.includes("e") ? ["0", "000000001"] : p.split(".");
  const P = BigInt(pi + pf), s = 10n ** BigInt(pf.length);
  const [mi, mf = ""] = m.split(".");
  const ms = 10n ** BigInt(mf.length);
  // valor devido ×(100·ms·P) ; u·preço ≥ devido e (u−1)·preço < devido
  const need = BigInt(cents) * (BigInt(mi + mf) + ms) * 10n ** BigInt(d) * s;
  const den = 100n * ms * P;
  assert.ok(u * den >= need && (u - 1n) * den < need, `ceil ${cents} ${m} ${p}`);
}

// --- taxa: 2% arredondado ao centavo, mínimo US$ 1
assert.equal(feeCents(5025), 101); // 100,5 → 101
assert.equal(feeCents(5024), 100); // 100,48 → 100
assert.equal(feeCents(5075), 102); // 101,5 → 102
assert.equal(feeCents(5000), 100); // exatamente o mínimo
assert.equal(feeCents(1), 100);
assert.equal(feeCents(7000), 140);
assert.equal(feeCents(30000), 600);
for (const c of [9000, 3000, 7000, 30000, 5025, 100, 1]) {
  const r = releaseAmounts(c, 0n, "0.002", 6);
  assert.equal(r.editorCents + r.feeCents, c, `editor+taxa=${c}`);
  assert.equal(r.editorUnits + r.feeUnits, BigInt(c) * 10_000n);
}
// sobra nunca negativa, para qualquer depósito e preço
for (const dep of [0n, 1n, 44_999_999_999n, 45_000_000_000n, 10n ** 18n])
  for (const price of ["0.002", "1e-9", "5", "1234.5"]) assert.ok(releaseAmounts(9000, dep, price, 6).refundUnits >= 0n);

// --- conferência da transação (RPC falso)
const MEMO = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
const cofre = PublicKey.unique(), cliente = PublicKey.unique(), mint = PublicKey.unique();
const bal = (o: PublicKey, a: string): TokenBal => ({ owner: o.toBase58(), mint: mint.toBase58(), uiTokenAmount: { amount: a } });
const fakeTx = (o: { err?: unknown; memo?: string; pre?: TokenBal[]; post?: TokenBal[] } = {}) =>
  ({
    meta: { err: o.err ?? null, preTokenBalances: o.pre ?? [bal(cliente, "1000"), bal(cofre, "0")], postTokenBalances: o.post ?? [bal(cliente, "400"), bal(cofre, "600")] },
    transaction: { message: { accountKeys: [{ pubkey: cofre, signer: true }, { pubkey: cliente, signer: true }], instructions: [{ programId: MEMO, parsed: o.memo ?? "ref1" }] } },
  }) as unknown as ParsedTransactionWithMeta;
const want = {
  memo: "ref1", signers: [cofre.toBase58(), cliente.toBase58()],
  moves: [{ owner: cliente.toBase58(), mint: mint.toBase58(), delta: -600n }, { owner: cofre.toBase58(), mint: mint.toBase58(), delta: 600n }],
};
assert.deepEqual(checkTx(fakeTx(), want), { ok: true, reasons: [] });
assert.equal(checkTx(fakeTx({ err: { InstructionError: [0, "Custom"] } }), want).ok, false); // meta.err
assert.equal(checkTx(null, want).ok, false); // não achou
assert.equal(checkTx({ ...fakeTx(), meta: null } as unknown as ParsedTransactionWithMeta, want).ok, false); // sem meta
assert.equal(checkTx(fakeTx({ memo: "ref10" }), want).ok, false); // Memo de outra etapa
const third = PublicKey.unique();
assert.equal(checkTx(fakeTx({ post: [bal(cliente, "300"), bal(cofre, "600"), bal(third, "100")] }), want).ok, false); // movimento extra
assert.equal(checkTx(fakeTx({ post: [bal(cliente, "400"), bal(cofre, "599")] }), want).ok, false); // valor a menos
assert.equal(checkTx(fakeTx(), { ...want, signers: [PublicKey.unique().toBase58()] }).ok, false); // assinante faltando

// --- idempotência: findByRef igualdade exata, ignora transação com erro
const c = (list: { signature: string; memo: string | null; err: unknown }[]) =>
  ({ cofre: { publicKey: cofre }, conn: { getSignaturesForAddress: async () => list } }) as unknown as Parameters<typeof findByRef>[0];
const ctx = c([
  { signature: "sig10", memo: "[31] timeinline:deposit:j:s10", err: null },
  { signature: "sigErr", memo: "[29] timeinline:deposit:j:s1", err: { x: 1 } },
  { signature: "sig1", memo: "[29] timeinline:deposit:j:s1", err: null },
]);
async function idem() {
  assert.equal(await findByRef(ctx, "timeinline:deposit:j:s1"), "sig1");
  assert.equal(await findByRef(ctx, "timeinline:deposit:j:s10"), "sig10");
  assert.equal(await findByRef(ctx, "timeinline:deposit:j:s"), null);
  assert.equal(await findByRef(c([{ signature: "e", memo: "timeinline:deposit:j:s1", err: { x: 1 } }]), "timeinline:deposit:j:s1"), null);

  // duas chamadas ao mesmo tempo, mesma referência: o envio roda uma vez e as duas recebem a mesma assinatura
  let sends = 0;
  const send = async () => { sends++; await new Promise((r) => setTimeout(r, 20)); return "SIG_A"; };
  const [x, y] = await Promise.all([once("ref-a", send), once("ref-a", send)]);
  assert.equal(sends, 1);
  assert.equal(x, "SIG_A");
  assert.equal(y, "SIG_A");
  // referências diferentes não se bloqueiam; depois de terminar, a trava solta
  await Promise.all([once("ref-b", send), once("ref-c", send)]);
  assert.equal(sends, 3);
  await once("ref-a", send);
  assert.equal(sends, 4);
  // falha libera a trava (não fica preso para sempre)
  await assert.rejects(once("ref-d", async () => { throw new Error("rpc down"); }));
  assert.equal(await once("ref-d", async () => "ok"), "ok");
}

// --- ordem do dinheiro no reducer
const run = (s: JobState, ...as: JobAction[]) => as.reduce(jobReducer, s);
const plan = initialJob(sampleJob("job_plan")!);
const accepted = run(plan, { type: "share" }, { type: "accept" });
// liberar antes da aprovação não faz nada
for (const s of [plan, accepted, run(accepted, { type: "submitDeposit" }), run(accepted, { type: "submitDeposit" }, { type: "confirmDeposit" }), run(accepted, { type: "startProduction" }, { type: "sendPreview", note: "" })])
  assert.equal(jobReducer(s, { type: "submitRelease" }), s, `liberar em ${s.status}`);
const approved = run(accepted, { type: "startProduction" }, { type: "sendPreview", note: "" }, { type: "approve" });
const paid = run(approved, { type: "submitRelease" }, { type: "confirmRelease", signature: "S1" });
assert.equal(paid.status, "paid");
// liberar de novo: nada muda, nenhum registro novo, assinatura intacta
const again = run(paid, { type: "submitRelease" }, { type: "confirmRelease", signature: "S2" }, { type: "submitRelease" });
assert.equal(again, paid);
assert.equal(again.log.filter((l) => /Release confirmed/.test(l.text)).length, 1);
assert.equal(again.sigs?.release, "S1");
// adicional recusado não entra no valor liberado (US$ 300 − taxa 6 = 294)
const withDeclined = run(accepted, { type: "startProduction" }, { type: "proposeAddOn", title: "4th", cents: 7000, deadline: "2026-12-16" }, { type: "declineAddOn" }, { type: "sendPreview", note: "" }, { type: "approve" }, { type: "submitRelease" }, { type: "confirmRelease" });
assert.ok(withDeclined.log[0].text.includes("$294.00"), withDeclined.log[0].text);

idem().then(() => console.log("valores ok"), (e) => { console.error(e); process.exit(1); });
