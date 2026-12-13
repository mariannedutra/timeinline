"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { feeCents, type AttemptStatus, type Role } from "@/lib/contract";
import { exampleJobView } from "@/lib/contract.example";
import { contractedCents, type JobAction, type JobState } from "@/lib/job.example";
import { fmtUnits, short, when } from "@/lib/receipt.example";
import { chip, h2, usd } from "./shared";

const proof = exampleJobView.stages[0].priceProof!;
const wallet = exampleJobView.job.editorWallet;

type Kind = "deposit" | "release";
const PAY: Partial<Record<JobState["status"], Kind>> = {
  accepted: "deposit",
  awaiting_deposit: "deposit",
  confirming_deposit: "deposit",
  approved: "release",
  releasing: "release",
  confirming_release: "release",
};

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
      <dt className="text-label uppercase text-muted">{k}</dt>
      <dd className="min-w-0 break-words text-right font-mono tabular-nums">{children}</dd>
    </div>
  );
}

/** Painel do passo de dinheiro. O botão só reflete `s.attempt`; quem confirma é o servidor (LT-14/LT-15). */
export function Payment({ s, role, send }: { s: JobState; role: Role; send: (a: JobAction) => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const kind = PAY[s.status];
  if (!kind) return null;
  const dep = kind === "deposit";
  const total = contractedCents(s);
  const attempt: AttemptStatus = s.attempt ?? "awaiting_signature";
  const client = role === "client";
  const label = dep ? `Deposit ${usd(total)}` : "Release payment";
  // O servidor monta, envia e confere a transação na devnet; só com verified:true o estado avança (e a animação dispara).
  const sign = async () => {
    setProblem(null);
    send({ type: dep ? "submitDeposit" : "submitRelease" });
    const body = dep
      ? { jobId: s.jobId, stageId: "s1", totalCents: total, days: proof.days }
      : { jobId: s.jobId, stageId: "s1", amountCents: total, days: proof.days };
    try {
      const res = await fetch(`/api/devnet/${kind}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await res.json();
      if (res.ok && j.verified) return send({ type: dep ? "confirmDeposit" : "confirmRelease", signature: j.signature });
      setProblem(j.error?.reasons?.[0] ?? j.error?.message ?? j.reasons?.[0] ?? "Devnet did not confirm it.");
    } catch {
      setProblem("Could not reach the server.");
    }
    send({ type: "failAttempt" });
  };

  return (
    <section aria-labelledby="pay-h" className="mt-4 rounded-md border border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="pay-h" className={h2}>{dep ? "Deposit to the vault" : "Release to the editor"}</h3>
        <NetworkTag network="devnet" />
      </div>
      <dl className="mt-3 grid gap-1">
        <Row k="Contracted">{usd(total)}</Row>
        {dep ? (
          <Row k="Tokens to deposit">{fmtUnits(BigInt(proof.depositUnits), proof.decimals)} {proof.symbol}</Row>
        ) : (
          <>
            <Row k="Editor gets">{usd(total - feeCents(total))} in USDC</Row>
            <Row k="Fee (2%)">{usd(feeCents(total))}</Row>
          </>
        )}
        <Row k="Sent to">{dep ? "Timeinline vault (devnet)" : `Editor wallet ${short(wallet)}`}</Row>
        <Row k="Price">${proof.priceUsd} per {proof.symbol}</Row>
        <Row k="Price time">{when(proof.sourceAt)}</Row>
        <Row k="Margin">{(Number(proof.margin) * 100).toFixed(2)}%</Row>
      </dl>
      <p className="mt-2 text-label text-muted">Price: CoinGecko · mainnet read only. The deposit and the release happen on devnet.</p>

      <div className="mt-4" role="status" aria-live="polite">
        {attempt === "failed" && (
          <p className="mb-3 text-risk-ink">Devnet could not confirm it. Nothing moved: your money is where it was.{problem ? ` (${problem})` : ""}</p>
        )}
        {attempt === "expired" && <p className="mb-3 text-ink">The price quote expired. Nothing moved. Get a new one to continue.</p>}
        {attempt === "submitted" && (
          <p className="mb-3 flex items-center gap-2 text-ink">
            <span aria-hidden className="size-4 shrink-0 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin" />
            Waiting for Solana… Nothing moves until the server checks the transaction on devnet.
          </p>
        )}
        {!client && attempt !== "submitted" && <p className="text-muted">Waiting for the client to sign.</p>}
      </div>

      {client && attempt === "expired" && (
        <Button onClick={() => send({ type: "renewAttempt" })}>Get a new quote</Button>
      )}
      {client && attempt === "submitted" && (
        <Button disabled aria-disabled="true">Waiting for devnet…</Button>
      )}
      {client && dep && <p className="mb-2 text-label text-muted">Demo client wallet on devnet: a test wallet held by the server, no browser wallet needed.</p>}
      {client && (attempt === "awaiting_signature" || attempt === "failed") && (
        <Button variant="gold" onClick={sign}>{attempt === "failed" ? (dep ? "Retry deposit" : "Retry release") : label}</Button>
      )}

      {/* shortcut: só simula a cotação vencida; a confirmação nunca é simulada, vem do servidor/RPC */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-line pt-3">
        <span className={`${chip} border border-line text-muted`}>Sample only</span>
        {attempt !== "submitted" && attempt !== "expired" && <Button variant="ghost" onClick={() => send({ type: "expireAttempt" })}>Sample: expire the quote</Button>}
      </div>
    </section>
  );
}
