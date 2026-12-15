"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import type { Role } from "@/lib/contract";
import { REDUCED } from "@/lib/motion";
import { chainJobId, type JobAction, type JobState } from "@/lib/job.example";
import { chip, field } from "./shared";

/** LT-15: grava o hash da versão aprovada na devnet. Falhar não trava a liberação: o recibo só mostra a prova se ela existir. */
async function recordApproval(s: JobState, send: (a: JobAction) => void) {
  // shortcut: sem prévia real (LT-09) a URL é de exemplo; o escopo é o resumo das linhas contratadas
  const fields = {
    jobId: chainJobId(s), stageId: "s1", version: s.previewVersion,
    previewUrl: "https://github.com/mariannedutra/timeinline/tree/develop/public/demo",
    scope: s.items.map((i) => `${i.quantity} x ${i.label} @ ${i.unitCents}c`).join("; "),
    approvedAt: new Date().toISOString(),
  };
  try {
    const res = await fetch("/api/devnet/approval", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(fields) });
    const j = await res.json();
    if (res.ok && j.verified) send({ type: "recordApproval", approval: { fields, hash: j.hash, signature: j.signature } });
  } catch {}
}

const watchReduced = (cb: () => void) => {
  const m = matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

function PreviewCard({ s }: { s: JobState }) {
  const reduced = useSyncExternalStore(watchReduced, () => matchMedia(REDUCED).matches, () => false);
  return (
    <figure data-enter className="overflow-hidden rounded-lg border border-line">
      {/* shortcut: três cortes de exemplo (trecho do trailer); a prévia real é um link HTTPS enviado pela editora (LT-09) */}
      <div className="grid grid-cols-3 gap-2 bg-surface p-2">
        {[1, 2, 3].map((n) => (
          <div key={n} data-cut className="min-w-0">
            <video
              src={`/demo/cut-${n}.mp4`}
              aria-label={`Cut ${n}, sample footage`}
              className="aspect-[9/16] w-full rounded-sm bg-ink object-cover"
              muted
              loop
              playsInline
              preload="metadata"
              autoPlay={!reduced}
              controls={reduced}
            />
            <span className="mt-1 block font-mono text-label uppercase text-muted">Cut {n}</span>
          </div>
        ))}
      </div>
      <figcaption className="p-4">
        <span className={`${chip} border border-line`}>Preview v{s.previewVersion}</span>
        <span className="mt-2 block">{s.previewNote || "No note this time."}</span>
        <span className="mt-1 block text-label text-muted">Sample footage</span>
      </figcaption>
    </figure>
  );
}

function SendPreview({ s, send }: { s: JobState; send: (a: JobAction) => void }) {
  const [note, setNote] = useState("");
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        send({ type: "sendPreview", note });
        setNote("");
      }}
    >
      <p className="text-muted">
        {s.status === "revision_requested" ? "The client asked for a revision. Fix it and send the next preview." : "Editing. Send a preview when the first cut is ready."}
      </p>
      <label htmlFor="note" className="text-label uppercase text-muted">Note for the client (optional)</label>
      <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`${field} py-2`} placeholder="What changed, what to look at." />
      <Button type="submit" className="justify-self-start">Send preview</Button>
    </form>
  );
}

function ClientReview({ s, send }: { s: JobState; send: (a: JobAction) => void }) {
  const [comment, setComment] = useState("");
  const left = s.revisionLimit - s.revisionsUsed;
  const round = Math.min(s.revisionsUsed + 1, s.revisionLimit);
  return (
    <div className="grid gap-4">
      <PreviewCard s={s} />
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => { send({ type: "approve" }); void recordApproval(s, send); }}>Approve preview</Button>
        <span className="font-mono text-label uppercase text-muted">
          Revision {round} of {s.revisionLimit} {left > 0 ? "available" : "used"}
        </span>
      </div>
      {left > 0 ? (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            send({ type: "requestRevision", comment });
            setComment("");
          }}
        >
          <label htmlFor="rev" className="text-label uppercase text-muted">What should change? (optional)</label>
          <textarea id="rev" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className={`${field} py-2`} />
          <Button type="submit" variant="ghost" className="justify-self-start">Request revision</Button>
        </form>
      ) : (
        <p className="text-muted">No revisions left in this scope. Approve, or ask the editor about an add-on.</p>
      )}
    </div>
  );
}

/** LT-11: prévia da editora e aprovação ou revisão do cliente. */
export function Review({ s, role, send }: { s: JobState; role: Role; send: (a: JobAction) => void }) {
  const editor = role === "editor";
  switch (s.status) {
    case "in_production":
    case "revision_requested":
      return editor ? <SendPreview s={s} send={send} /> : <p className="text-muted">{s.status === "revision_requested" ? "Revision sent. The editor is on it." : "The editor is cutting. You will see a preview here."}</p>;
    case "preview_sent":
      return editor ? (
        <div className="grid gap-4"><PreviewCard s={s} /><p className="text-muted"><strong className="font-medium text-ink">Rats ship.</strong> Preview delivered. {s.revisionLimit - s.revisionsUsed} revision round{s.revisionLimit - s.revisionsUsed === 1 ? "" : "s"} left.</p></div>
      ) : (
        <ClientReview s={s} send={send} />
      );
    case "approved":
      return <PreviewCard s={s} />;
    default:
      return null;
  }
}
