import assert from "node:assert/strict";
import { approvalHash, approvalHashBrowser, approvalMemo, canonicalJson, type ApprovalFields } from "./approval";

const f: ApprovalFields = {
  jobId: "job_plan", stageId: "s1", version: 2, previewUrl: "https://preview.example.com/job_plan/v2",
  scope: "3 cuts x $90 + 1 cut x $30", approvedAt: "2026-12-13T15:00:00.000Z",
};
// ordem das chaves não muda o hash
const shuffled = { approvedAt: f.approvedAt, scope: f.scope, version: f.version, jobId: f.jobId, previewUrl: f.previewUrl, stageId: f.stageId };
assert.equal(approvalHash(shuffled), approvalHash(f));
// aninhado também é ordenado
assert.equal(canonicalJson({ b: { z: 1, a: [{ y: 2, x: 1 }] }, a: "q" }), '{"a":"q","b":{"a":[{"x":1,"y":2}],"z":1}}');
// qualquer campo muda o hash
assert.notEqual(approvalHash({ ...f, version: 3 }), approvalHash(f));
// vetor conhecido (fixo): se mudar, o formato canônico mudou e os recibos antigos deixam de bater
const KNOWN = "6baad1639aa03556733e41aa0c833f87ecae91d398612f73298f57036372700e";
assert.equal(approvalHash(f), KNOWN);
// formato do Memo
assert.equal(approvalMemo(KNOWN), `escopo:v1:${KNOWN}`);
assert.match(approvalHash(f), /^[0-9a-f]{64}$/);
// navegador == servidor
approvalHashBrowser(f).then((h) => {
  assert.equal(h, approvalHash(f));
  console.log("approval ok");
});
