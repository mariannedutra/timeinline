"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { approvalHashBrowser } from "@/lib/approval";
import { short, when, type ReceiptData } from "@/lib/receipt.example";
import { dur, ease, FULL } from "@/lib/motion";

const usd = (c: number) => (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const explorer = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;

// Scalloped edge: the paper is cut by circles of the page color, like a torn receipt.
const edge =
  "h-3 bg-[radial-gradient(circle_at_50%_100%,transparent_5px,var(--surface)_5.5px)] bg-[length:14px_12px] bg-repeat-x";

function Row({ k, children, gold = false, big = false }: { k: string; children: React.ReactNode; gold?: boolean; big?: boolean }) {
  return (
    <div className="flex items-baseline gap-2 py-1">
      <dt className="shrink-0 text-label uppercase text-muted">{k}</dt>
      <span aria-hidden className="min-w-4 flex-1 border-b border-dotted border-line" />
      <dd className={`min-w-0 break-words text-right font-mono tabular-nums ${big ? "text-title" : ""} ${gold ? "text-gold-ink" : "text-ink"}`}>{children}</dd>
    </div>
  );
}

/** LT-15: a versão aprovada, com o hash do Memo. O botão recalcula o SHA-256 aqui no navegador a partir dos campos mostrados. */
function Approval({ a }: { a: NonNullable<ReceiptData["approval"]> }) {
  const [match, setMatch] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);
  const f = a.fields;

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  // The pop plays only after the check has a result.
  useGSAP(
    () => {
      if (match === null) return;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => void gsap.from(badge.current, { scale: 0.6, duration: dur.base, ease: ease.snap, clearProps: "transform" }));
      return () => mm.revert();
    },
    { dependencies: [match], scope: badge },
  );

  return (
    <div className="mt-4 border-t border-dashed border-line pt-3">
      <p className="text-label uppercase text-muted">Approved version (v{f.version})</p>
      <dl className="mt-1">
        <Row k="Approved at">{when(f.approvedAt)}</Row>
        <Row k="Scope">{f.scope}</Row>
        <Row k="Preview">{f.previewUrl}</Row>
      </dl>
      <p className="mt-2 text-label uppercase text-muted">Memo hash (SHA-256)</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="min-w-0 flex-1 break-all font-mono text-small" title={a.hash}>{short(a.hash)}</code>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(a.hash).then(() => setCopied(true), () => {})}
          className="min-h-11 cursor-pointer rounded-md border border-line px-3 font-mono text-label uppercase text-ink hover:bg-paper"
        >
          Copy
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => approvalHashBrowser(f).then((h) => setMatch(h === a.hash), () => setMatch(false))}
          className="min-h-11 cursor-pointer rounded-md border border-ink px-3 font-mono text-label uppercase text-ink hover:bg-paper"
        >
          Recompute
        </button>
        <span role="status" className="text-small text-ink">
          {copied && "Hash copied. "}
          <span ref={badge} className="inline-block">{match === null ? "" : match ? "✓ Hash matches the data above." : "✗ Hash does not match."}</span>
        </span>
      </div>
      <a href={explorer(a.signature)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-mono text-small underline underline-offset-4">
        Approval memo on Solana Explorer<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

/** Same content for both roles. Gold only on the amounts that moved. */
export function Receipt({ r, stage = "Paid" }: { r: ReceiptData; stage?: string }) {
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  // The tape unrolls on mount; the paid celebration lives in the Vault, not here.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => void gsap.from(root.current, { y: -16, opacity: 0, duration: dur.base, ease: ease.out, clearProps: "transform,opacity" }));
      return () => mm.revert();
    },
    { scope: root },
  );

  const links = (r.real ? [["Deposit", r.sigs.deposit], ["Release", r.sigs.release]] : [
    ["Deposit", r.sigs.deposit],
    ["Release", r.sigs.release],
    ["Memo", r.sigs.memo],
  ]) as readonly (readonly [string, string])[];

  return (
    <article ref={root} aria-labelledby="receipt-h" className="mx-auto w-full max-w-md text-body">
      <div className={`${edge} rotate-180`} aria-hidden />
      <div className="bg-surface px-5 pb-4 pt-2 sm:px-7">
        <header className="text-center">
          <NetworkTag network="devnet" />
          <h2 id="receipt-h" className="mt-3 text-title font-medium tracking-[-0.045em]">Receipt</h2>
          <p className="mt-1 break-words text-small text-muted">{r.title}</p>
          <p className="mt-2 inline-block rounded-sm border border-ink px-2 py-0.5 font-mono text-label uppercase text-ink">{stage}</p>
        </header>

        <dl className="mt-5 border-t border-dashed border-line pt-3">
          <Row k="Contracted">{usd(r.contractedCents)}</Row>
          <Row k="To the editor" gold big>{usd(r.editorCents)}</Row>
          <Row k="Fee (2%)" gold>{usd(r.feeCents)}</Row>
          <Row k="Back to client" gold>{r.leftoverUnits} {r.symbol}{r.leftoverUsdCents !== null && ` ≈ ${usd(r.leftoverUsdCents)}`}</Row>
        </dl>
        <p className="mt-1 text-small text-muted">Back to client is the part of the deposit above what the job needed{r.onchain ? "." : " (sample numbers)."}</p>

        <dl className="mt-4 border-t border-dashed border-line pt-3">
          <Row k="Deposited">{r.depositUnits} {r.symbol}</Row>
          <Row k="Price used">${r.priceUsd}</Row>
          <Row k="Price time">{when(r.priceAt)}</Row>
          <Row k="Client">{r.client}</Row>
          <Row k="Editor wallet">{short(r.editorWallet)}</Row>
        </dl>
        <p className="mt-1 text-label text-muted">Price: CoinGecko · mainnet read only. Money moved on devnet.</p>

        <div className="mt-4 border-t border-dashed border-line pt-3">
          <p className="text-label uppercase text-muted">{r.real ? "Memo reference" : "Memo hash"}</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="min-w-0 flex-1 break-all font-mono text-small" title={r.memo}>{r.real ? r.memo : short(r.memo)}</code>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(r.memo).then(() => setCopied(true), () => {})}
              className="min-h-11 cursor-pointer rounded-md border border-line px-3 font-mono text-label uppercase text-ink hover:bg-paper"
            >
              Copy
            </button>
          </div>
          <p role="status" className="min-h-5 text-small text-ink">{copied ? "Memo hash copied." : ""}</p>
        </div>

        {r.approval && <Approval a={r.approval} />}

        <ul className="mt-2 border-t border-dashed border-line pt-3">
          {links.map(([k, sig]) => (
            <li key={k} className="flex items-center justify-between gap-3 py-1">
              <a
                href={explorer(sig)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center font-mono text-small underline underline-offset-4"
              >
                {k} on Solana Explorer<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <span className="font-mono text-label uppercase text-muted">{r.real ? "devnet" : "sample"}</span>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-label text-muted">{r.real ? "Real devnet transactions, checked on the RPC. The demo client wallet is a devnet test wallet." : "Sample signatures: they are not on the real devnet yet."}</p>
      </div>
      <div className={edge} aria-hidden />
    </article>
  );
}
