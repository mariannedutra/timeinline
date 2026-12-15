import assert from "node:assert/strict";
import { Keypair, PublicKey } from "@solana/web3.js";
import { checkDeltas, depositTx, memoMatches, memoRef, parseQuoteMemo, quoteMemo, releaseAmounts, tokenDeltas, type TokenBal } from "./devnet";

// taxa: US$ 90 → 2% = 180c (acima do mínimo de 100c); US$ 30 → 60c sobe para 100c
const a90 = releaseAmounts(9000, 100_000_000n, "0.002", 6);
assert.equal(a90.feeCents, 180);
assert.equal(a90.editorCents, 8820);
assert.equal(a90.editorUnits, 88_200_000n); // 88,20 USDC com 6 casas
assert.equal(a90.feeUnits, 1_800_000n);
assert.equal(releaseAmounts(3000, 0n, "0.002", 6).feeCents, 100);
// US$ 300 = 3 × 90 + 30: as etapas somam o total e a taxa soma 180×3 + 100
const stages = [9000, 9000, 9000, 3000].map((c) => releaseAmounts(c, 0n, "0.002", 6));
assert.equal(stages.reduce((s, x) => s + x.editorCents + x.feeCents, 0), 30000);

// sobra: US$ 90 a 0,002 = 45.000 tokens (45_000_000_000 un.); depositou 191.565 → volta o resto; nunca negativo
assert.equal(releaseAmounts(9000, 191_565_000_000n, "0.002", 6).refundUnits, 191_565_000_000n - 45_000_000_000n);
assert.equal(releaseAmounts(9000, 1_000n, "0.002", 6).refundUnits, 0n); // preço caiu: sem reembolso, sem negativo
assert.equal(releaseAmounts(9000, 45_000_000_000n, "0.002", 6).refundUnits, 0n);

// memo
assert.equal(memoRef("deposit", "job_plan", "s1"), "timeinline:deposit:job_plan:s1");
assert.ok(memoMatches("[31] timeinline:deposit:job_plan:s1", "timeinline:deposit:job_plan:s1"));
assert.ok(memoMatches("[3] abc; [31] timeinline:deposit:job_plan:s1", "timeinline:deposit:job_plan:s1"));
assert.ok(!memoMatches("[32] timeinline:deposit:job_plan:s10", "timeinline:deposit:job_plan:s1")); // s10 não é s1
assert.ok(!memoMatches(null, "x"));

// conferência de saldos (dados falsos)
const bal = (owner: string, mint: string, amount: string): TokenBal => ({ owner, mint, uiTokenAmount: { amount } });
const pre = [bal("cliente", "E", "1000"), bal("cofre", "E", "0")];
const post = [bal("cliente", "E", "400"), bal("cofre", "E", "600")];
const d = tokenDeltas(pre, post);
const ok = [{ owner: "cliente", mint: "E", delta: -600n }, { owner: "cofre", mint: "E", delta: 600n }];
assert.deepEqual(checkDeltas(d, ok), []);
assert.ok(checkDeltas(d, [{ owner: "cliente", mint: "E", delta: -600n }, { owner: "cofre", mint: "E", delta: 601n }]).length > 0); // valor errado
assert.ok(checkDeltas(d, [{ owner: "cliente", mint: "E", delta: -600n }, { owner: "outro", mint: "E", delta: 600n }]).length > 0); // destino errado
assert.ok(checkDeltas(d, [{ owner: "cliente", mint: "E", delta: -600n }]).length > 0); // movimento inesperado
assert.deepEqual(checkDeltas(tokenDeltas([], [bal("x", "E", "5")]), [{ owner: "x", mint: "E", delta: 5n }]), []); // conta nova
// Memo de cotação: ida e volta, e lixo vira null
const KM = "KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS";
const qm = quoteMemo(KM, "0.0123", "0.2771", "2026-12-14T15:00:00.000Z");
assert.equal(qm, `timeinline:quote:v1:${KM}:0.0123:0.2771:1797260400`);
assert.deepEqual(parseQuoteMemo(qm), { mint: KM, priceUsd: "0.0123", margin: "0.2771", at: "2026-12-14T15:00:00.000Z" });
assert.equal(parseQuoteMemo("timeinline:deposit:j:s1"), null);
assert.equal(parseQuoteMemo(`timeinline:quote:v1:../x:0.1:0.1:1`), null); // mint malformado
assert.equal(parseQuoteMemo(`timeinline:quote:v1:${KM}:1e-5:0.1:1`), null); // preço não decimal puro
// a busca por ref continua achando o memo certo com dois memos na mesma transação
assert.ok(memoMatches(`[34] timeinline:deposit:j:s1; [${qm.length}] ${qm}`, "timeinline:deposit:j:s1"));
// depósito com cotação leva dois Memos; sem cotação, um só
const k = () => Keypair.generate().publicKey;
const dep = { feePayer: k(), owner: k(), vault: k(), mint: k(), decimals: 5, units: 10n, ref: "timeinline:deposit:j:s1" };
const memos = (t: ReturnType<typeof depositTx>) => t.instructions.filter((i) => i.programId.equals(new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"))).map((i) => i.data.toString());
assert.deepEqual(memos(depositTx({ ...dep, quote: qm })), [dep.ref, qm]);
assert.deepEqual(memos(depositTx(dep)), [dep.ref]);
console.log("devnet ok");
