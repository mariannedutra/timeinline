"use client";

import { useState } from "react";
import { animate, stagger, utils } from "animejs";
import { Mascot } from "@/components/ui/Mascot";
import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Signal } from "@/components/ui/Signal";
import { dur, ease, ms } from "@/lib/motion";
import { Chapter, countTo, type Build } from "./Chapter";
import { Ruler } from "./Ruler";
import { card, mono } from "./styles";
import { AppWindow } from "./Window";

const row = "flex items-baseline justify-between gap-4";
const body = "text-body text-muted";
const thumbs = "bg-[repeating-linear-gradient(90deg,var(--line)_0_14px,transparent_14px_16px)]";
const track = "w-9 shrink-0 font-mono text-label text-muted";

/* 01 ------------------------------------------------------------------ */
export function ChapterAsk() {
  const build: Build = (tl, q) => {
    tl.from(q("[data-row]"), { opacity: 0, x: -16, duration: 0.12, stagger: 0.1, ease: ease.out }, 0)
      .from(q("[data-chip]"), { opacity: 0, scale: 0.9, duration: 0.1, stagger: 0.05, ease: ease.snap }, 0.5)
      .from(q("[data-deposit]"), { opacity: 0, y: 12, duration: 0.15, ease: ease.snap }, 0.8);
    countTo(tl, q("[data-total]")[0], 300, 0.4, 0.3);
  };
  return (
    <Chapter
      n={1}
      h2="Pay in the token you hold"
      text={<p className={body}>The client picks any token they hold. The deal is three cuts and a clip selection, one revision included.</p>}
      summary="Proposal window: three cuts at $90.00 each and a $30.00 clip selection, $300.00 total, due Dec 15, one revision. Token chips: SOL, KMNO, USDC."
      build={build}
    >
      <AppWindow title="Proposal · Three cuts">
        <div className="flex flex-1 flex-col justify-between gap-6 p-5 md:p-8">
          <dl className="flex flex-col gap-3">
            {[1, 2, 3].map((n) => (
              <div key={n} data-row className={row}>
                <dt className="text-body">Cut {n}</dt>
                <dd className={`${mono} text-body`}>$90.00</dd>
              </div>
            ))}
            <div data-row className={row}>
              <dt className="text-body">Clip selection</dt>
              <dd className={`${mono} text-body`}>$30.00</dd>
            </div>
            <div data-row className={`${row} items-end border-t border-line pt-4`}>
              <dt className="text-body font-medium">Total</dt>
              <dd className={`${mono} text-display`}>
                $<span data-total>300.00</span>
              </dd>
            </div>
          </dl>
          <p className="font-mono text-label uppercase text-muted">Deadline Dec 15 · 1 revision</p>
          <div className="flex flex-wrap gap-2">
            {["SOL", "KMNO", "USDC"].map((t) => (
              <span key={t} data-chip className={`rounded-full border px-4 py-1.5 font-mono text-body ${t === "KMNO" ? "border-ink text-ink" : "border-line text-muted"}`}>
                {t}
              </span>
            ))}
          </div>
          <span data-deposit className="inline-flex min-h-12 items-center justify-center rounded-md bg-gold px-5 text-body font-medium text-on-gold">
            Deposit $300
          </span>
        </div>
      </AppWindow>
    </Chapter>
  );
}

/* 02 ------------------------------------------------------------------ */
export function ChapterVault() {
  const [state, setState] = useState<"idle" | "guarding">("guarding");
  const build: Build = (tl, q, on) => {
    setState("idle");
    on((p) => setState(p > 0.6 ? "guarding" : "idle"));
    tl.from(q("[data-coin]"), { y: -140, opacity: 0, duration: 0.35, ease: ease.drop }, 0)
      .from(q("[data-needle]"), { rotation: 70, svgOrigin: "60 60", duration: 0.3, ease: ease.snap }, 0.45)
      .from(q("[data-risk]"), { opacity: 0, y: 12, duration: 0.15, ease: ease.out, stagger: 0.08 }, 0.7);
    return () => setState("guarding");
  };
  return (
    <Chapter
      n={2}
      h2="The vault holds the money until the work ships"
      text={
        <>
          <p className={body}>
            Before the deposit, Timeinline reads 30 days of the token&apos;s price from mainnet and sets the margin. Red means price off by more than 3%, liquidity under $50,000 or a margin above 50%.
          </p>
          <p className="text-label uppercase text-muted">No rug. Just rats.</p>
        </>
      }
      summary="Vault window: the deposit sits with the Rat King. Risk signal reads Steady token. Margin is max(5%, 2σ√days). Deposit runs on devnet, prices come from mainnet read only."
      build={build}
    >
      <AppWindow title="Vault · Risk check">
        <div className="grid flex-1 items-center gap-6 p-5 sm:grid-cols-[auto_1fr] md:p-8">
          <div className="relative mx-auto w-40 md:w-56">
            <span data-coin className="absolute left-1/2 top-6 size-6 -translate-x-1/2 rounded-full bg-gold" />
            <Mascot state={state} className="w-full" />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <svg viewBox="0 0 120 70" className="w-full max-w-64">
              <path d="M10 60A50 50 0 0 1 35 16.7" className="stroke-ok" strokeWidth="6" fill="none" />
              <path d="M35 16.7A50 50 0 0 1 85 16.7" className="stroke-warn" strokeWidth="6" fill="none" />
              <path d="M85 16.7A50 50 0 0 1 110 60" className="stroke-risk" strokeWidth="6" fill="none" />
              <path data-needle d="M60 60V18" transform="rotate(-60 60 60)" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
              <circle cx="60" cy="60" r="4" className="fill-ink" />
            </svg>
            <div data-risk className="flex flex-wrap items-center gap-3">
              <Signal level="ok" />
              <span className="text-title font-medium">Steady token</span>
            </div>
            <p data-risk className="font-mono text-body text-muted">
              Margin = max(5%, 2σ√days)
            </p>
            <div data-risk className="flex flex-wrap items-center gap-2">
              <NetworkTag network="devnet" />
              <NetworkTag network="mainnet" />
            </div>
            <p data-risk className="text-label text-muted">
              Prices by{" "}
              <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                CoinGecko
              </a>
            </p>
          </div>
        </div>
      </AppWindow>
    </Chapter>
  );
}

/* 03 ------------------------------------------------------------------ */
const bars = Array.from({ length: 56 }, (_, i) => 20 + ((i * 37) % 70));

export function ChapterCut() {
  const build: Build = (tl, q, on) => {
    const wave = q("[data-bar]");
    const keys = q("[data-key]");
    utils.set(wave, { scaleY: 0 });
    utils.set(keys, { scale: 0 });
    const anims: { revert: () => void }[] = [];
    on((p) => {
      if (p < 0.3 || anims.length) return;
      anims.push(
        animate(wave, { scaleY: 1, delay: stagger(20), duration: ms(dur.slow), ease: "outQuad" }),
        animate(keys, { scale: [0, 1.3, 1], delay: stagger(120), duration: ms(dur.base), ease: "outBack" }),
      );
    });
    tl.from(q("[data-clip]"), { xPercent: -40, opacity: 0, duration: 0.2, stagger: 0.12, ease: ease.out }, 0)
      .fromTo(q("[data-playhead]"), { xPercent: 0 }, { xPercent: 100, duration: 0.8 }, 0.1)
      .from(q("[data-curve]"), { strokeDashoffset: 1, duration: 0.2 }, 0.5)
      .from(q("[data-bubble]"), { opacity: 0, y: 10, duration: 0.12, ease: ease.snap }, 0.75);
    return () => {
      anims.forEach((a) => a.revert());
      utils.set(wave, { scaleY: 1 });
      utils.set(keys, { scale: 1 });
    };
  };
  return (
    <Chapter
      n={3}
      h2="The editor ships cuts, not excuses"
      text={<p className={body}>Three cuts and a clip selection, built on a real timeline. Client feedback uses the revision that was already priced in.</p>}
      summary="Editor window: a 9:16 preview, two video tracks with three cuts and a clip selection, an audio waveform, a revision comment 'Hook faster in cut 2' and one revision left."
      build={build}
    >
      <AppWindow title="Timeline · Three cuts">
        <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
          <div className="flex gap-4">
            <div className="relative aspect-[9/16] h-52 shrink-0 overflow-hidden rounded-sm border border-ink bg-paper md:h-64">
              <span className="absolute inset-[5%] border border-line" />
              <span className="absolute inset-[12%] border border-dashed border-muted" />
              <span className="absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 bg-muted" />
              <span className="absolute left-1/2 top-1/2 h-4 w-px -translate-y-1/2 bg-muted" />
              <span className="absolute left-2 top-2 font-mono text-label uppercase text-ink">Cut 2</span>
              <span className="absolute inset-x-0 bottom-2 text-center font-mono text-label tabular-nums text-ink">00:00:07:12</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-label uppercase text-muted">
                <dt>Format</dt>
                <dd className="text-ink">9:16</dd>
                <dt>Rate</dt>
                <dd className="whitespace-nowrap text-ink">24 fps</dd>
                <dt>Cuts</dt>
                <dd className="text-ink">3 + 1</dd>
              </dl>
              <svg viewBox="0 0 44 44" className="size-16 shrink-0 md:size-20">
                <path d="M4 40H40M4 4V40" className="stroke-line" fill="none" />
                <path data-curve d="M4 40C20 40 22 6 40 6" pathLength="1" strokeDasharray="1" className="stroke-ink" strokeWidth="2" fill="none" />
              </svg>
              <div data-bubble className="flex flex-col items-start gap-2">
                <span className="rounded-md border border-ink bg-paper px-3 py-1.5 text-body">Hook faster in cut 2</span>
                <span className="rounded-full border border-line px-3 py-1 font-mono text-label uppercase text-muted">1 revision left</span>
              </div>
            </div>
          </div>
          <div className="relative mt-auto flex flex-col gap-1.5">
            <div className="flex items-center gap-1">
              <span className={track} />
              <Ruler id="tk-cut" className="flex-1" />
            </div>
            <div className="flex items-center gap-1">
              <span className={track}>V1</span>
              <div className="grid flex-1 grid-cols-3 gap-1">
                {["Cut 1", "Cut 2", "Cut 3"].map((c) => (
                  <div key={c} data-clip className="relative h-12 overflow-hidden rounded-sm border border-line bg-paper">
                    <span className={`absolute inset-x-0 bottom-0 h-5 ${thumbs}`} />
                    <span className="absolute left-1.5 top-1 font-mono text-label uppercase text-ink">{c}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className={track}>KF</span>
              <div className="relative h-4 flex-1">
                {[8, 38, 70].map((x) => (
                  <span key={x} data-key className="absolute top-0.5 size-2.5 -translate-x-1/2 rotate-45 bg-ink" style={{ left: `${x}%` }} />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className={track}>V2</span>
              <div className="flex flex-1 justify-end">
                <div data-clip className="relative h-9 w-2/3 overflow-hidden rounded-sm border border-line bg-paper">
                  <span className={`absolute inset-x-0 bottom-0 h-3 ${thumbs}`} />
                  <span className="absolute left-1.5 top-1 font-mono text-label uppercase text-muted">Clip selection</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className={track}>A1</span>
              <div className="flex h-16 flex-1 items-center justify-between rounded-sm border border-line px-1">
                {bars.map((h, i) => (
                  <span key={i} data-bar className="w-[3px] rounded-full bg-muted" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <div data-playhead className="pointer-events-none absolute inset-y-0 left-10 right-0">
              <span className="absolute inset-y-0 left-0 w-px bg-ink" />
              <span className="absolute -left-[5px] top-0 h-2.5 w-[11px] bg-ink [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            </div>
          </div>
        </div>
      </AppWindow>
    </Chapter>
  );
}

/* 04 ------------------------------------------------------------------ */
export function ChapterAddon() {
  const build: Build = (tl, q) => {
    tl.from(q("[data-clip]"), { xPercent: -30, opacity: 0, duration: 0.15, stagger: 0.08, ease: ease.out }, 0)
      .from(q("[data-addon]"), { xPercent: 60, opacity: 0, duration: 0.2, ease: ease.out }, 0.35)
      .to(q("[data-addon]"), { borderColor: "var(--risk)", color: "var(--risk-ink)", duration: 0.1 }, 0.6)
      .to(q("[data-addon]"), { y: 260, rotation: 24, xPercent: 20, duration: 0.3, ease: ease.drop }, 0.68)
      .from(q("[data-micro]"), { opacity: 0, y: 8, duration: 0.1, ease: ease.out }, 0.88);
  };
  return (
    <Chapter
      n={4}
      h2="Extra asks get their own price"
      text={<p className={body}>A new ask never inflates the deal. It becomes an add-on with its own price and deadline, and the client can refuse it.</p>}
      summary="Timeline window: a fourth clip, a $70.00 add-on, joins the track, is refused and falls off the line. Scope stays at $300.00."
      build={build}
    >
      <AppWindow title="Timeline · Add-on">
        <div className="flex min-h-[22rem] flex-1 flex-col gap-4 overflow-hidden p-5 md:p-8">
          <Ruler id="tk-addon" />
          <div className="grid grid-cols-[1fr_1fr_1fr_1.6fr] gap-1.5">
            {["Cut 1", "Cut 2", "Cut 3"].map((c) => (
              <span key={c} data-clip className="flex h-16 items-start rounded-sm border border-line bg-paper px-2 pt-1.5 font-mono text-label uppercase text-ink">
                {c}
              </span>
            ))}
            <span data-addon className="z-10 flex h-16 flex-col justify-between rounded-sm border border-dashed border-ink bg-paper px-2 py-1.5 font-mono text-label uppercase text-ink">
              Add-on
              <span className="text-body">+ $70.00</span>
            </span>
          </div>
          <div className="w-[62%] border-x border-b border-ink px-3 py-2 font-mono text-body uppercase text-ink">Scope: $300.00</div>
          <p data-micro className="mt-auto font-mono text-body uppercase text-risk-ink">
            Add-on cut loose. The original scope stays untouched.
          </p>
        </div>
      </AppWindow>
    </Chapter>
  );
}

/* 05 ------------------------------------------------------------------ */
export function ChapterCrown() {
  const [paid, setPaid] = useState(true);
  const build: Build = (tl, q, on) => {
    setPaid(false);
    on((p) => setPaid(p > 0.5));
    tl.from(q("[data-line]"), { opacity: 0, y: 12, duration: 0.15, stagger: 0.1, ease: ease.out }, 0.5);
    return () => setPaid(true);
  };
  return (
    <Chapter
      n={5}
      h2="Paid in USDC, minus 2%"
      text={
        <>
          <p className={body}>
            The fee is 2% on release, $1.00 minimum, nothing up front. Every number is set and checked on the server. The browser never confirms a payment.
          </p>
          <p className="text-label uppercase text-muted">Rats ship. Kings get paid.</p>
        </>
      }
      summary="Release window: the freelancer receives $294.00 USDC from a $300.00 deal. Fee: $6.00 (2%). The Rat King hands over the payment."
      build={build}
    >
      <AppWindow title="Release · Receipt">
        <div className="grid flex-1 items-center gap-6 p-5 sm:grid-cols-[1fr_auto] md:p-8">
          <div className="flex min-w-0 flex-col gap-4">
            <p className="text-label uppercase text-muted">Freelancer receives</p>
            <Money value={paid ? 294 : 0} size="lg" tone="gold" />
            <p className="font-mono text-label uppercase text-muted">USDC · Solana devnet</p>
            <dl className={`${card} flex flex-col gap-3 p-5`}>
              <div data-line className={row}>
                <dt className="text-body">Deal total</dt>
                <dd className={`${mono} text-body`}>$300.00</dd>
              </div>
              <div data-line className={row}>
                <dt className="text-body">Fee: $6.00 (2%)</dt>
                <dd className={`${mono} text-body`}>−$6.00</dd>
              </div>
            </dl>
          </div>
          <Mascot state={paid ? "releasing" : "idle"} className="mx-auto w-36 md:w-40" />
        </div>
      </AppWindow>
    </Chapter>
  );
}
