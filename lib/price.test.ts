import assert from "node:assert/strict";
import { buildProof, depositUnits, fetchProof, MINT_RE, plainDec, type ProofInputs } from "./price";

const now = new Date("2026-12-13T12:00:00Z");
// 31 fechamentos com σ pequena e estável (±1%)
const closes: number[] = [0.002];
for (let i = 1; i < 31; i++) closes.push(closes[i - 1] * Math.exp(i % 2 ? 0.01 : -0.01));

const base: ProofInputs = {
  stageId: "s1", totalCents: 30000, days: 3, mint: "M", symbol: "KMNO", decimals: 6,
  priceUsd: "0.002", pool: "P", liquidityUsd: 500_000, poolPriceUsd: "0.002",
  jupiterImpliedUsd: "0.002", closes, sourceAt: now,
};

assert.equal(buildProof(base, now).light, "green");
const dev = buildProof({ ...base, jupiterImpliedUsd: "0.0021" }, now); // 5%
assert.equal(dev.light, "red");
assert.equal(dev.deviation, "0.0500");
assert.equal(buildProof({ ...base, liquidityUsd: 10_000 }, now).light, "red");
assert.equal(buildProof({ ...base, liquidityUsd: 70_000 }, now).light, "yellow");
const down = buildProof({ ...base, jupiterImpliedUsd: null }, now);
assert.equal(down.comparedWith, "pool");
assert.equal(down.jupiterImpliedUsd, null);
assert.ok(down.reasons.includes("Jupiter unavailable, compared with pool"));
assert.equal(buildProof({ ...base, closes: closes.slice(0, 20) }, now).light, "red");
assert.equal(buildProof({ ...base, priceUsd: "0" }, now).light, "red");
assert.equal(buildProof(base, new Date(now.getTime() + 121_000)).light, "red"); // expirada

// exemplo do contrato: US$ 300, preço 0,002, margem 0,2771
assert.equal(depositUnits(30000, "0.2771", "0.002", 6), "191565000000");
assert.equal(depositUnits(30000, "0.2771", "2e-3", 6), "191565000000");
assert.equal(plainDec("1.5e-5"), "0.000015");
// mint malformado nunca vira URL (falha antes da rede)
assert.ok(MINT_RE.test("KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS"));
assert.ok(!MINT_RE.test("../../x") && !MINT_RE.test("0OIl" + "1".repeat(30)));
assert.rejects(fetchProof({ stageId: "s1", totalCents: 30000, days: 3, mint: "../admin?x=1" }), { code: "bad_mint" }).then(() => console.log("price: ok"));
