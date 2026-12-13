// Rodar: pnpm test
import assert from "node:assert/strict";
import { contractedCents, initialJob, jobReducer, sampleJob, type JobAction, type JobState } from "./job.example";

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
console.log("job.test ok");
