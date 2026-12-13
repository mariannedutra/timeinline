import assert from "node:assert/strict";
import { Keypair, PublicKey, Transaction } from "@solana/web3.js";
import { createTransferCheckedInstruction, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { ACTION_HEADERS, actionGet, stageFor, usd } from "./blink";
import { depositTx, memoRef } from "./devnet";
import type { PriceProof } from "./contract";

assert.equal(usd(30000), "$300");
assert.equal(usd(7050), "$70.50");
const st = stageFor("job_plan");
assert.equal(st?.totalCents, 30000); // US$ 300 = 3 × 90 + 30
assert.equal(stageFor("nope"), null);
assert.equal(ACTION_HEADERS["x-blockchain-ids"], "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1");

const proof = { symbol: "KMNO", decimals: 6, depositUnits: "1500000000", margin: "0.05", light: "green", reasons: [] } as unknown as PriceProof;
const g = actionGet({ icon: "https://x.test/i.png", title: "Job", totalCents: 30000, proof });
assert.equal(g.label, "Deposit $300");
assert.equal(g.icon, "https://x.test/i.png");
assert.ok(!g.disabled && !g.error);
assert.match(g.description, /1,500 KMNO/);
assert.match(g.description, /5% safety margin/);
const red = actionGet({ icon: "i", title: "Job", totalCents: 30000, proof: { ...proof, light: "red", reasons: ["deviation 5% above 3%"] } as PriceProof });
assert.ok(red.disabled && red.error?.message.includes("deviation"));
assert.ok(actionGet({ icon: "i", title: "Job", totalCents: 30000, proof: null, error: "not configured" }).disabled);

// transação do Blink: o visitante é pagador e dono dos tokens; cofre só recebe
const visitor = Keypair.generate().publicKey, vault = Keypair.generate().publicKey, mint = Keypair.generate().publicKey;
const ref = memoRef("deposit", "job_plan", "s1");
const tx = depositTx({ feePayer: visitor, owner: visitor, vault, mint, decimals: 6, units: 42n, ref });
tx.feePayer = visitor;
tx.recentBlockhash = "11111111111111111111111111111111";
const back = Transaction.from(tx.serialize({ requireAllSignatures: false, verifySignatures: false }));
assert.equal(back.feePayer?.toBase58(), visitor.toBase58());
assert.equal(back.instructions.length, 3); // ATA idempotente, transferChecked, Memo
const t = back.instructions[1];
const want = createTransferCheckedInstruction(getAssociatedTokenAddressSync(mint, visitor), mint, getAssociatedTokenAddressSync(mint, vault), visitor, 42n, 6);
assert.deepEqual(t.data, want.data);
assert.deepEqual(t.keys.map((k) => k.pubkey.toBase58()), want.keys.map((k) => k.pubkey.toBase58()));
assert.ok(t.keys.some((k) => k.isSigner && k.pubkey.equals(visitor)));
assert.equal(back.instructions[2].data.toString("utf8"), ref);
assert.ok(back.instructions[2].programId.equals(new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr")));
console.log("blink ok");
