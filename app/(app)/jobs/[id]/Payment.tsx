"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/Button";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { feeCents, type AttemptStatus, type Role } from "@/lib/contract";
import { exampleJobView } from "@/lib/contract.example";
import { dur, ease, FULL } from "@/lib/motion";
import { chainJobId, contractedCents, type JobAction, type JobState } from "@/lib/job.example";
import { fmtUnits, short, when } from "@/lib/receipt.example";
import { chip, h2, usd } from "./shared";
import type { Quote } from "./useQuote";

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
export function Payment({ s, role, send, quote }: { s: JobState; role: Role; send: (a: JobAction) => void; quote: Quote }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [note, setNote] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const btn = useRef<HTMLDivElement>(null);
  const kind = PAY[s.status];
  const proof = quote.proof;
  const dep = kind === "deposit";
  const live = dep && !quote.sample;
  const left = Math.max(0, Math.round((Date.parse(proof.expiresAt) - now) / 1000));
  const lapsed = live && left === 0;
  const red = dep && proof.light === "red";
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [live, proof.id]);
  // cotação vencida: o servidor só aceitaria uma nova prova, então volta a pedir cotação
  const attemptNow = s.attempt ?? "awaiting_signature";
  useEffect(() => {
    if (lapsed && attemptNow === "awaiting_signature") send({ type: "expireAttempt" });
  }, [lapsed, attemptNow, send]);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => void gsap.from(btn.current, { scale: 0.96, opacity: 0.4, duration: dur.base, ease: ease.snap, clearProps: "transform,opacity" }));
      return () => mm.revert();
    },
    { dependencies: [proof.id] },
  );
  if (!kind) return null;
  const total = contractedCents(s);
  const attempt: AttemptStatus = s.attempt ?? "awaiting_signature";
  const client = role === "client";
  const label = dep ? `Deposit ${usd(total)}` : "Release payment";
  // O servidor monta, envia e confere a transação na devnet; só com verified:true o estado avança (e a animação dispara).
  const sign = async () => {
    setProblem(null);
    // each sample run gets its own id on chain: made on the first deposit click, reused on retries
    const run = s.run ?? crypto.randomUUID().slice(0, 8);
    send(dep ? { type: "submitDeposit", run } : { type: "submitRelease" });
    const jobId = chainJobId({ jobId: s.jobId, run });
    const body = dep
      ? { jobId, stageId: "s1", totalCents: total, days: proof.days, mint: quote.mint }
      : { jobId, stageId: "s1", amountCents: total, days: proof.days };
    try {
      const res = await fetch(`/api/devnet/${kind}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await res.json();
      if (res.ok && j.verified) {
        const a = j.amounts ?? {};
        if (!dep) return send({ type: "confirmRelease", signature: j.signature, refundUnits: a.refundUnits != null ? String(a.refundUnits) : undefined, releasePriceUsd: a.priceUsd != null ? String(a.priceUsd) : undefined });
        const chain = a.depositUnits != null && a.decimals != null
          ? { symbol: proof.symbol, depositUnits: String(a.depositUnits), decimals: Number(a.decimals), priceUsd: String(a.priceUsd ?? proof.priceUsd), priceAt: String(a.priceAt ?? proof.sourceAt), editorWallet: a.editorWallet }
          : undefined;
        return send({ type: "confirmDeposit", signature: j.signature, chain });
      }
      // só este código segue em modo de exemplo; sem assinatura, o app mostra "(sample)". Outro erro é erro de verdade.
      if (res.status === 503 && j.error?.code === "devnet_not_configured") {
        setNote(true);
        return send({ type: dep ? "confirmDeposit" : "confirmRelease" });
      }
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
          !red && !quote.failed && <Row k="Tokens to deposit">{fmtUnits(BigInt(proof.depositUnits), proof.decimals)} {proof.symbol}</Row>
        ) : (
          <>
            <Row k="Editor gets">{usd(total - feeCents(total))} in USDC</Row>
            <Row k="Fee (2%)">{usd(feeCents(total))}</Row>
          </>
        )}
        <Row k="Sent to">{dep ? "Timeinline vault (devnet)" : `Editor wallet ${short(s.chain?.editorWallet ?? wallet)}`}</Row>
        {dep && !quote.failed && (
          <>
            <Row k="Price">
              ${proof.priceUsd} per {proof.symbol}{quote.sample && <span className={`${chip} ml-2 border border-line text-muted`}>Sample</span>}
            </Row>
            <Row k="Price time">{when(proof.sourceAt)}</Row>
            {Number(proof.margin) > 0 && <Row k="Margin">{(Number(proof.margin) * 100).toFixed(2)}%</Row>}
            {live && <Row k="Quote expires in"><span aria-live="off">{lapsed ? "expired" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</span></Row>}
          </>
        )}
      </dl>
      <p className="mt-2 text-label text-muted">
        Price: <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">CoinGecko</a> onchain · mainnet, read-only. The deposit and the release happen on devnet.
      </p>
      {dep && quote.failed && <p role="alert" className="mt-2 text-small text-risk-ink">{quote.error ?? "Could not get a live quote."} You cannot deposit with this token.</p>}
      {red && !quote.sample && (
        <div role="alert" className="mt-3 rounded-sm border border-risk p-3 text-risk-ink">
          <p className="font-medium">Too risky to deposit in {proof.symbol}.</p>
          <ul className="mt-1 list-disc pl-5">{proof.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      )}
      {dep && !red && !quote.sample && proof.reasons.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-small text-muted">{proof.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
      )}
      {dep && (
        <div ref={btn} className="mt-3">
          <Button variant="ghost" onClick={quote.refresh} disabled={quote.loading || attempt === "submitted"}>{quote.loading ? "Getting quote…" : "Refresh quote"}</Button>
        </div>
      )}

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
        <Button onClick={() => { quote.refresh(); send({ type: "renewAttempt" }); }}>Get a new quote</Button>
      )}
      {client && attempt === "submitted" && (
        <Button disabled aria-disabled="true">Waiting for devnet…</Button>
      )}
      {client && dep && <p className="mb-2 text-label text-muted">Demo client wallet on devnet: a test wallet held by the server, no browser wallet needed.</p>}
      {client && (attempt === "awaiting_signature" || attempt === "failed") && (
        <Button variant="gold" onClick={sign} disabled={dep && (red || lapsed || quote.loading || quote.failed)}>{attempt === "failed" ? (dep ? "Retry deposit" : "Retry release") : label}</Button>
      )}

      {note && (
        <p role="status" className="mt-4 border-t border-dashed border-line pt-3 text-small text-ink">
          <span className={`${chip} mr-2 border border-line text-muted`}>Sample</span>Devnet wallet not funded yet — showing sample signatures.
        </p>
      )}
    </section>
  );
}
