import assert from "node:assert/strict";
import { margin, marginFromCloses, sigmaDaily } from "./margin";

assert.equal(margin(0.08, 3).margin, "0.2771");
assert.equal(margin(0.08, 3).ok, true);
assert.equal(margin(0.01, 1).margin, "0.0500"); // piso de 5%
const big = margin(0.2, 4); // 0.8
assert.equal(big.ok, false);
assert.match(big.reason ?? "", /above 50%/);

// 31 fechamentos alternando +/-: σ conhecida
const closes = [100];
for (let i = 1; i < 31; i++) closes.push(closes[i - 1] * Math.exp(i % 2 ? 0.05 : -0.05));
const s = sigmaDaily(closes);
assert.ok(s > 0.05 && s < 0.055, `sigma ${s}`);
assert.equal(marginFromCloses(closes, 1).ok, true);
assert.equal(marginFromCloses(closes.slice(0, 30), 3).ok, false);
assert.throws(() => sigmaDaily(closes.slice(0, 10)));
console.log("margin: ok");
