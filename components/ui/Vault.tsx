"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { feeCents, type Cents, type StageStatus } from "@/lib/contract";
import { dur, ease, FULL } from "@/lib/motion";

type Where = { p: number; closed: number; pending: boolean; word: string; words: string };

// Money position comes ONLY from status. p: 0 client, 0.5 vault, 1 editor. closed: 1 = door shut.
function where(s: StageStatus): Where {
  switch (s) {
    case "awaiting_deposit":
    case "confirming_deposit":
      return { p: 0.25, closed: 0, pending: true, word: "Waiting for Solana…", words: "on its way to the vault, waiting for devnet to confirm" };
    case "reserved":
    case "in_production":
    case "preview_sent":
    case "revision_requested":
    case "approved":
      return { p: 0.5, closed: 1, pending: false, word: "Locked in the vault", words: "locked in the vault" };
    case "releasing":
    case "confirming_release":
      return { p: 0.75, closed: 0, pending: true, word: "Waiting for Solana…", words: "on its way to the editor, waiting for devnet to confirm" };
    case "paid":
      return { p: 1, closed: 0, pending: false, word: "Paid", words: "paid to the editor" };
    default:
      return { p: 0, closed: 0, pending: false, word: "Not in the vault yet", words: "still with the client" };
  }
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const fmt = (c: Cents) => usd.format(c / 100);
const BURST = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

export function Vault({
  status,
  amountCents,
  feeCents: fee = feeCents(amountCents),
  client,
  editor,
  addOn,
}: {
  status: StageStatus;
  amountCents: Cents;
  feeCents: Cents;
  client: string;
  editor: string;
  addOn?: { label: string; amountCents: Cents; declined: boolean };
}) {
  const root = useRef<HTMLDivElement>(null);
  const prev = useRef(status);
  const prevDeclined = useRef(addOn?.declined ?? false);
  const w = where(status);
  const declined = addOn?.declined ?? false;

  useGSAP(
    () => {
      const from = where(prev.current);
      const was = prev.current;
      const wasDeclined = prevDeclined.current;
      prev.current = status;
      prevDeclined.current = declined;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const q = (s: string) => root.current!.querySelector(s);
        if (from.p !== w.p) {
          const tl = gsap.timeline();
          tl.fromTo(q("[data-track]"), { "--p": from.p }, { "--p": w.p, duration: dur.story, ease: ease.inOut });
          tl.fromTo(q("[data-door]"), { "--closed": from.closed }, { "--closed": w.closed, duration: dur.base, ease: ease.snap }, w.closed ? ">-0.2" : 0);
          if (status === "paid" && was !== "paid") {
            tl.fromTo(
              q("[data-coin]"),
              { scale: 1 },
              { scale: 1.25, duration: dur.fast, yoyo: true, repeat: 1, ease: ease.out },
              ">-0.1",
            );
            root.current!.querySelectorAll<HTMLElement>("[data-burst]").forEach((el, i) => {
              const a = BURST[i];
              tl.fromTo(
                el,
                { x: 0, y: 0, opacity: 1, scale: 1 },
                { x: Math.cos(a) * 56, y: Math.sin(a) * 56, opacity: 0, scale: 0.4, duration: dur.slow, ease: ease.out },
                "<",
              );
            });
          }
        }
        if (w.pending) {
          gsap.fromTo(q("[data-ring]"), { scale: 1, opacity: 0.9 }, { scale: 1.7, opacity: 0, duration: dur.story, repeat: -1, ease: ease.out });
        }
        if (declined && !wasDeclined) {
          gsap.fromTo(q("[data-fall]"), { "--fall": 0 }, { "--fall": 1, duration: dur.slow, ease: ease.drop });
        }
      });
      return () => mm.revert();
    },
    { dependencies: [status, declined], scope: root },
  );

  const label = `${client} to ${editor}. ${fmt(amountCents)} ${w.words}.${
    status === "paid" ? ` Editor receives ${fmt(amountCents - fee)} after a ${fmt(fee)} fee.` : ""
  }${addOn ? ` Add-on ${addOn.label}, ${fmt(addOn.amountCents)}: ${declined ? "refused" : "pending"}.` : ""}`;

  const disc =
    "absolute grid size-16 place-items-center rounded-full border-2 border-ink bg-surface font-mono text-label uppercase md:size-20";
  const pos = "left-0 -translate-y-1/2 md:top-1/2 md:-translate-x-1/2"; // md:left-* vai escrito por extenso: o Tailwind não vê classe montada em runtime
  const tag =
    "absolute left-full top-1/2 ml-4 w-44 -translate-y-1/2 md:left-1/2 md:top-full md:ml-0 md:mt-3 md:w-48 md:-translate-x-1/2 md:translate-y-0 md:text-center";

  return (
    <figure className="rounded-lg border border-line bg-surface p-6 md:p-10" ref={root}>
      <div role="img" aria-label={label}>
        <div aria-hidden className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className="font-mono text-display tabular-nums text-gold-ink">{fmt(amountCents)}</span>
          <span className="inline-flex items-center gap-2 font-mono text-label uppercase text-ink">
            <span className={`size-2.5 rounded-full ${w.pending ? "bg-warn" : status === "paid" || w.closed ? "bg-gold" : "bg-muted"}`} />
            {w.word}
          </span>
        </div>
        <div
          aria-hidden
          data-track
          style={{ "--p": w.p } as React.CSSProperties}
          className="relative mx-0 h-96 md:mx-16 md:mb-24 md:h-24"
        >
          <div className="absolute inset-y-0 left-8 w-1.5 -translate-x-1/2 rounded-full bg-line md:inset-x-0 md:inset-y-auto md:left-0 md:top-1/2 md:h-1.5 md:w-auto md:translate-x-0 md:-translate-y-1/2" />
          {/* client */}
          <div className={`${disc} ${pos} top-0 md:left-0`}>
            <span aria-hidden>You</span>
            <span className={tag}>
              <span className="block text-body font-medium normal-case text-ink">{client}</span>
              <span className="block text-label text-muted">Client</span>
            </span>
          </div>
          {/* vault */}
          <div
            data-door
            style={{ "--closed": w.closed } as React.CSSProperties}
            className={`${disc} ${pos} top-1/2 md:left-1/2`}
          >
            <svg viewBox="0 0 40 40" className="size-10 md:size-12" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="5" y="5" width="30" height="30" rx="4" className="stroke-ink" />
              <circle cx="20" cy="20" r="8" className={w.closed ? "fill-gold stroke-ink" : "fill-surface stroke-ink"} style={{ transformOrigin: "20px 20px", transform: "scaleX(calc(0.35 + var(--closed) * 0.65))" }} />
              <circle cx="20" cy="20" r="2" className="fill-ink stroke-none" />
            </svg>
            <span className={tag}>
              <span className="block text-body font-medium normal-case text-ink">Vault</span>
              <span className="block text-label text-muted">Devnet</span>
            </span>
          </div>
          {/* editor */}
          <div className={`${disc} ${pos} top-full md:left-full`}>
            <span aria-hidden>Edit</span>
            <span className={tag}>
              <span className="block text-body font-medium normal-case text-ink">{editor}</span>
              {status === "paid" ? (
                <>
                  <span className="block font-mono text-title normal-case tabular-nums text-gold-ink">{fmt(amountCents - fee)}</span>
                  <span className="block text-label normal-case text-ink">Fee {fmt(fee)}</span>
                </>
              ) : (
                <span className="block text-label text-muted">Editor</span>
              )}
            </span>
          </div>
          {/* add-on, hangs on the line at 75% and falls off when declined */}
          {addOn && (
            <div className={`absolute left-24 top-3/4 -translate-y-1/2 md:left-3/4 md:top-1/2 md:-translate-x-1/2 md:-translate-y-[calc(100%+1.5rem)] ${status === "paid" && declined ? "md:hidden" : ""}`}>
              <div
                data-fall
                style={{ "--fall": declined ? 1 : 0 } as React.CSSProperties}
                className="w-max max-w-40 rounded-md border-2 border-ink bg-cream px-3 py-2 text-brand-dark [opacity:calc(1-var(--fall)*0.4)] [rotate:calc(var(--fall)*14deg)] [translate:calc(var(--fall)*4rem)_0] md:[translate:0_calc(var(--fall)*8rem)]"
              >
                <span className={`block font-mono text-label tabular-nums ${declined ? "line-through" : ""}`}>
                  {addOn.label} {fmt(addOn.amountCents)}
                </span>
                {declined && <span className="block font-mono text-label font-bold uppercase text-risk-ink">Refused</span>}
              </div>
            </div>
          )}
          {/* the money */}
          <div className="absolute left-8 top-[calc(var(--p)*100%)] -translate-x-1/2 -translate-y-1/2 md:left-[calc(var(--p)*100%)] md:top-1/2">
            <span data-ring className={`absolute inset-0 rounded-full border-2 border-gold ${w.pending ? "" : "hidden"}`} />
            {BURST.map((_, i) => (
              <span key={i} data-burst className="absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 size-3 rounded-full bg-gold opacity-0" />
            ))}
            <span
              data-coin
              className={`relative grid size-11 place-items-center rounded-full border-2 border-brand-dark bg-gold font-mono font-bold text-on-gold ${w.pending ? "border-dashed" : ""}`}
            >
              $
            </span>
          </div>
        </div>
      </div>
    </figure>
  );
}
