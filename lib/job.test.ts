// Rodar: pnpm test
import assert from "node:assert/strict";
import { chainJobId, contractedCents, initialJob, jobReducer, sampleJob, type JobAction, type JobState } from "./job.example";

const run = (s: JobState, ...as: JobAction[]) => as.reduce(jobReducer, s);
const plan = initialJob(sampleJob("job_plan")!);
assert.equal(plan.status, "draft");
assert.equal(contractedCents(plan), 30000);

// escopo: draft → sent → accepted; ação fora de ordem não muda nada
assert.equal(jobReducer(plan, { type: "accept" }), plan);
const accepted = run(plan, { type: "share" }, { type: "accept" });
assert.equal(accepted.status, "accepted");
assert.equal(jobReducer(accepted, { type: "sendPreview", note: "" }), accepted);

// produção e revisão: 1 rodada contratada
const prod = run(accepted, { type: "startProduction" }, { type: "sendPreview", note: "v1" });
assert.equal(prod.status, "preview_sent");
const rev = run(prod, { type: "requestRevision" });
assert.equal(rev.status, "revision_requested");
assert.equal(rev.revisionsUsed, 1);
const second = run(rev, { type: "sendPreview", note: "v2" });
assert.equal(second.previewVersion, 2);
assert.equal(jobReducer(second, { type: "requestRevision" }), second, "limite de revisões bloqueia");
assert.equal(run(second, { type: "approve" }).status, "approved");

// adicional: recusado sai do total, que volta a US$ 300
const offered = run(prod, { type: "proposeAddOn", title: "4th cut", cents: 7000, deadline: "2026-12-16" });
assert.equal(contractedCents(offered), 37000);
const declined = run(offered, { type: "declineAddOn" });
assert.equal(declined.addOn?.status, "declined");
assert.equal(contractedCents(declined), 30000);
assert.equal(run(offered, { type: "acceptAddOn" }).addOn?.status, "accepted");
assert.equal(jobReducer(declined, { type: "acceptAddOn" }), declined, "recusado não volta");
// dinheiro (LT-16): depósito accepted → confirming_deposit → reserved, só nessa ordem
assert.equal(jobReducer(accepted, { type: "confirmDeposit" }), accepted, "confirmar sem enviar não vale");
const sent = run(accepted, { type: "submitDeposit" });
assert.equal(sent.status, "confirming_deposit");
assert.equal(sent.attempt, "submitted");
assert.equal(jobReducer(sent, { type: "submitDeposit" }), sent, "enviado não assina de novo");
const failed = run(sent, { type: "failAttempt" });
assert.equal(failed.status, "awaiting_deposit");
assert.equal(failed.attempt, "failed");
assert.equal(run(failed, { type: "submitDeposit" }).status, "confirming_deposit", "tentar de novo");
const expired = run(accepted, { type: "expireAttempt" });
assert.equal(expired.attempt, "expired");
assert.equal(jobReducer(expired, { type: "submitDeposit" }), expired, "cotação vencida não assina");
assert.equal(run(expired, { type: "renewAttempt", }).attempt, "awaiting_signature");
const reserved = run(sent, { type: "confirmDeposit" });
assert.equal(reserved.status, "reserved");
assert.equal(run(reserved, { type: "startProduction" }).status, "in_production");

// liberação: approved → confirming_release → paid
const approved = run(reserved, { type: "startProduction" }, { type: "sendPreview", note: "" }, { type: "approve" });
assert.equal(jobReducer(approved, { type: "confirmRelease" }), approved);
const rel = run(approved, { type: "submitRelease" });
assert.equal(rel.status, "confirming_release");
const paid = run(rel, { type: "confirmRelease" });
assert.equal(paid.status, "paid");
assert.equal(jobReducer(paid, { type: "submitRelease" }), paid, "pago não repete");
assert.equal(run(rel, { type: "failAttempt" }).status, "releasing");

// rodada própria na cadeia: a 1ª tentativa grava `run`, as seguintes o reusam; reset limpa
assert.equal(chainJobId(accepted), "job_plan");
const r1 = run(accepted, { type: "submitDeposit", run: "a1b2c3d4" });
assert.equal(chainJobId(r1), "job_plan-a1b2c3d4");
const r2 = run(r1, { type: "failAttempt" }, { type: "submitDeposit", run: "ffffffff" });
assert.equal(r2.run, "a1b2c3d4", "retry reusa a rodada");
assert.equal(jobReducer(r2, { type: "reset", to: plan }).run, undefined);
// números da cadeia: depósito grava, liberação completa
const chain = { symbol: "KMNO", depositUnits: "1000000", decimals: 6, priceUsd: "0.05", priceAt: "2026-12-14T12:00:00Z" };
const dep = run(r1, { type: "confirmDeposit", signature: "sig", chain });
assert.deepEqual(dep.chain, chain);
const done = run(dep, { type: "startProduction" }, { type: "sendPreview", note: "" }, { type: "approve" }, { type: "submitRelease" }, { type: "confirmRelease", refundUnits: "500", releasePriceUsd: "0.04" });
assert.equal(done.chain?.refundUnits, "500");
assert.equal(done.chain?.releasePriceUsd, "0.04");
assert.equal(run(sent, { type: "confirmDeposit" }).chain, undefined, "sem dados da cadeia segue como exemplo");
console.log("job.test ok");
