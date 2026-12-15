// Rodar: pnpm test
import assert from "node:assert/strict";
import { proposalTotals, validateProposal, type ProposalInput } from "./proposal";

const ok: ProposalInput = {
  client: { name: "Northside Coffee", contact: "@northsidecoffee" },
  title: "Three cuts",
  quantity: 3,
  format: "Vertical 9:16",
  maxDurationMin: 1,
  unitPriceCents: 9000,
  deadline: "2026-12-15",
  revisions: 1,
  wallet: "KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS",
  selection: { enabled: true, priceCents: 3000 },
};
const now = new Date(2026, 11, 13);

const t = proposalTotals(ok);
assert.equal(t.totalCents, 30000);
assert.equal(t.feeCents, 600);
assert.equal(t.editorNetCents, 29400);
assert.equal(proposalTotals({ ...ok, selection: { enabled: false, priceCents: 3000 } }).totalCents, 27000);
assert.deepEqual(validateProposal(ok, now), {});

const bad = (k: string, p: Partial<ProposalInput>) =>
  assert.ok(k in validateProposal({ ...ok, ...p }, now), `deveria bloquear ${k}`);
bad("quantity", { quantity: 0 });
bad("quantity", { quantity: 21 });
bad("quantity", { quantity: 2.5 });
bad("deadline", { deadline: "" });
bad("deadline", { deadline: "2026-12-12" });
bad("wallet", { wallet: "abc" });
bad("wallet", { wallet: "0".repeat(40) });
bad("unitPriceCents", { unitPriceCents: -1 });
bad("unitPriceCents", { unitPriceCents: 10.5 });
bad("title", { title: "  " });
bad("clientName", { client: { name: "  ", contact: "@northsidecoffee" } });
bad("clientContact", { client: { name: "Northside Coffee", contact: "" } });
bad("clientContact", { client: { name: "Northside Coffee", contact: "northside" } });
bad("clientContact", { client: { name: "Northside Coffee", contact: "@" } });
assert.deepEqual(validateProposal({ ...ok, client: { name: "Ana", contact: "ana@studio.com" } }, now), {});
console.log("proposal: ok");
