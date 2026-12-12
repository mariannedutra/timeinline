"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Bubble } from "@/components/ui/Bubble";
import { Logo } from "@/components/ui/Logo";
import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Signal } from "@/components/ui/Signal";
import { gsap } from "../landing/gsap";

// LT-48 trailer v2 (Apple-card style). ONE paused master timeline drives everything; window.__trailer.seek(t) is what the recorder calls per frame.
// Every time below is from docs/trailer/cues.md, section "Imagem v2".
declare global {
  interface Window {
    __trailer?: { duration: number; seek: (t: number) => void; ready: boolean; size: { w: number; h: number } };
  }
}

const DURATION = 46;
const big = "font-sans font-semibold leading-none tracking-[-0.045em] text-ink whitespace-nowrap";
const scene = "invisible absolute inset-0";
const center = "flex items-center justify-center";
const card = "rounded-[32px] border-2 border-line bg-surface";
const WORDS = ["Cut.", "Cut.", "Cut.", "Review.", "Approve.", "Export.", "Render.", "Release."];
const TOKENS = ["SOL", "BONK", "JUP", "WIF", "SOL", "BONK", "JUP", "WIF"];
const SHUT = "inset(-20% 105% -20% -5%)";
const OPEN = "inset(-20% -5% -20% -5%)";
const SPLIT = 20.5; // same split as app/landing/Intro.tsx

// Baseline reveal: the text rises out of an overflow-hidden slot.
function Line({ id, size, children, className = "" }: { id: string; size: string; children: string; className?: string }) {
  return (
    <div>
      {children.split("\n").map((l) => (
        <div key={l} className="overflow-hidden px-8 pb-[0.14em] pt-[0.04em]">
          <span data-r={id} className={`block text-center ${big} ${size} ${className}`}>
            {l}
          </span>
        </div>
      ))}
    </div>
  );
}

// The contract card. `close` = the 13.5-16 close-up, where the total enters on beat (14.0). `sweep` = the single light band at 6.0.
function Contract({ v, close, sweep }: { v: boolean; close?: boolean; sweep?: boolean }) {
  const tot = close ? { "data-ctot": "" } : {};
  return (
    <div data-card className={`${card} relative ${v ? "w-[960px] p-12" : "w-[1200px] p-16"} overflow-hidden`}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[30px] uppercase tracking-[0.08em] text-muted">Contract · Video edit</span>
        <span className="[zoom:2]">
          <NetworkTag network="devnet" />
        </span>
      </div>
      <div className="mt-14 flex flex-col gap-8 text-[48px] tracking-[-0.02em] text-ink">
        <div className="flex items-baseline justify-between">
          <span>3 cuts × $90</span>
          <span className="[zoom:1.5]">
            <Money value={270} size="md" />
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span>Edit</span>
          <span className="[zoom:1.5]">
            <Money value={30} size="md" />
          </span>
        </div>
      </div>
      <div {...tot} className="mt-10 border-t-2 border-line pt-10">
        <div className="flex items-baseline justify-between">
          <span className="text-[48px] tracking-[-0.02em] text-ink">Total</span>
          <Money value={300} size="hero" tone="gold" />
        </div>
      </div>
      {sweep && (
        <span
          data-sweep
          aria-hidden
          className="pointer-events-none absolute -top-10 bottom-0 left-0 w-[240px] -skew-x-12 bg-[linear-gradient(90deg,transparent,var(--ink),transparent)] opacity-15"
        />
      )}
    </div>
  );
}

// The declined add-on: "+$70 · 4th cut" turns muted and "Declined" appears (opacity driven by the timeline).
function AddOn({ v }: { v?: boolean }) {
  return (
    <div className={`${card} absolute left-0 top-0 grid gap-4 ${v ? "px-6 py-9" : "px-14 py-9"} text-center ${v ? "-translate-y-1/2" : "-translate-x-1/2"}`}>
      <span className={`grid whitespace-nowrap font-mono leading-none tracking-[-0.03em] ${v ? "text-[72px]" : "text-[64px]"}`}>
        <span data-amt="ink" className="col-start-1 row-start-1 text-ink">
          +$70 · 4th cut
        </span>
        <span data-amt="muted" className="col-start-1 row-start-1 text-muted opacity-0">
          +$70 · 4th cut
        </span>
      </span>
      <span data-declined className={`font-mono ${v ? "text-[56px]" : "text-[48px]"} uppercase leading-none tracking-[0.08em] text-risk-ink opacity-0`}>
        Declined
      </span>
    </div>
  );
}

const noSub = () => () => {};
// null on the server and during hydration, then the real format: the stage is only built once the format is known.
const readV = () => new URLSearchParams(location.search).get("format") === "9x16";

export function Trailer() {
  const v = useSyncExternalStore(noSub, readV, () => null);
  return v === null ? null : <Stage v={v} />;
}

function Stage({ v }: { v: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const W = v ? 1080 : 1920;
  const H = v ? 1920 : 1080;

  useEffect(() => {
    let dead = false;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const $ = (s: string) => q(s)[0] as HTMLElement;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      const cut = (el: Element | Element[], a: number, b?: number) => {
        tl.set(el, { visibility: "visible" }, a);
        if (b) tl.set(el, { visibility: "hidden" }, b);
      };
      const rise = (id: string, t: number, d = 0.8) => tl.fromTo(q(`[data-r=${id}]`), { yPercent: 118 }, { yPercent: 0, duration: d }, t);
      const wipe = (el: Element | Element[], t: number, d = 0.6) => tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: d }, t);
      const push = (el: Element, a: number, b: number, from = 1) => tl.fromTo(el, { scale: from }, { scale: from * 1.03, duration: b - a, ease: "none" }, a);
      const spray = (el: Element, t: number) => {
        const text = el.querySelector("[data-spray=text]");
        const drips = el.querySelectorAll("[data-spray=drip]");
        const jitter = (p: number) => Math.min(1, p + Math.sin(p * 38) * 0.03 * (1 - p)); // the spray never moves at constant speed
        tl.fromTo(text, { clipPath: SHUT }, { clipPath: OPEN, duration: 0.65, ease: jitter }, t)
          .fromTo(drips, { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: "power2.in", stagger: 0.18 }, t + 0.6);
      };

      // ---- black beats ----
      const black = $("[data-s=black]");
      cut(black, 5.6, 6);
      cut(black, 35.6, 36);

      // ---- 0.0-5.6 cold open: two lines of type, one thin playhead across the base ----
      const s0 = $("[data-s=s0]");
      cut(s0, 0, 5.6);
      push(s0, 0, 5.6);
      tl.fromTo($("[data-ph]"), { x: 0 }, { x: W, duration: 5.6, ease: "none" }, 0);
      cut($("[data-p=a]"), 0.8, 2.8);
      cut($("[data-p=b]"), 3, 5);
      rise("a", 0.8);
      rise("b", 3);

      // ---- 6.0-9.0 the contract card tilts into the plane, one light band sweeps ----
      const s1 = $("[data-s=s1]");
      cut(s1, 6, 9);
      push($("[data-push=s1]"), 6, 9);
      tl.fromTo($("[data-s=s1] [data-card]"), { rotateX: 28 }, { rotateX: 0, duration: 2.5, ease: "power3.out" }, 6)
        .fromTo($("[data-sweep]"), { x: -300 }, { x: v ? 1200 : 1500, duration: 1.6, ease: "power2.inOut" }, 6.3);

      // ---- 9.0-12.0 type only ----
      const s2 = $("[data-s=s2]");
      cut(s2, 9, 12);
      push(s2, 9, 12);
      rise("intro", 9);
      rise("sub", 9.35, 0.9);

      // ---- 12.0-13.5 type only ----
      const s3 = $("[data-s=s3]");
      cut(s3, 12, 13.5);
      push(s3, 12, 13.5);
      rise("price", 12);

      // ---- 13.5-16.0 close of the card, total enters on 14.0 ----
      const s4 = $("[data-s=s4]");
      cut(s4, 13.5, 16);
      push($("[data-push=s4]"), 13.5, 16, v ? 1.15 : 1.55);
      wipe($("[data-ctot]"), 14, 0.7);

      // ---- 16.0-20.0 payment row: one token pill per beat ----
      const s5 = $("[data-s=s5]");
      cut(s5, 16, 20);
      push(s5, 16, 20);
      q("[data-pill]").forEach((p, i) => {
        cut(p, 16 + i * 0.5, 16.5 + i * 0.5);
        tl.fromTo(p, { yPercent: 30 }, { yPercent: 0, duration: 0.3 }, 16 + i * 0.5);
      });
      wipe($("[data-usdc]"), 18, 0.7);

      // ---- 20.0-28.0 the timeline: money travels to the vault, the add-on is declined and falls ----
      const s6 = $("[data-s=s6]");
      cut(s6, 20, 28);
      push(s6, 20, 28);
      const dot = $("[data-money]");
      tl.fromTo(dot, { scale: 0, x: 0, y: 0 }, { scale: 1, duration: 0.4 }, 20)
        .to(dot, { ...(v ? { y: 480 } : { x: 672 }), duration: 1.6, ease: "power2.inOut" }, 20.4)
        .to(dot, { scale: 1.35, duration: 0.12, ease: "power2.out" }, 22)
        .to(dot, { scale: 1, duration: 0.3, ease: "power2.out" }, 22.12)
        .fromTo($("[data-vnode]"), { scale: 1 }, { scale: 1.12, duration: 0.12, ease: "power2.out" }, 22)
        .to($("[data-vnode]"), { scale: 1, duration: 0.3, ease: "power2.out" }, 22.12);
      wipe($("[data-margin]"), 23, 0.7);
      const addon = $("[data-addon]");
      tl.fromTo($("[data-link]"), v ? { scaleX: 0 } : { scaleY: 0 }, { ...(v ? { scaleX: 1 } : { scaleY: 1 }), duration: 0.5 }, 24)
        .fromTo(addon, { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 24.1)
        .to($("[data-amt=ink]"), { opacity: 0, duration: 0.2, ease: "none" }, 26)
        .to($("[data-amt=muted]"), { opacity: 1, duration: 0.2, ease: "none" }, 26)
        .to($("[data-declined]"), { opacity: 1, duration: 0.15, ease: "none" }, 26)
        .to($("[data-link]"), { opacity: 0, duration: 0.15, ease: "none" }, 26.15)
        .to(addon, { ...(v ? {} : { y: 600 }), rotation: v ? 18 : 16, opacity: 0, duration: 1, ease: "power2.in" }, 26.3);
      // portrait: slide right first (clears the FREELANCER label), then drop
      if (v) tl.to(addon, { x: 700, duration: 0.7, ease: "power2.out" }, 26.3).to(addon, { y: 640, duration: 1, ease: "power2.in" }, 26.5);

      // ---- 28.0-32.0 montage: one word per beat ----
      const s7 = $("[data-s=s7]");
      cut(s7, 28, 32);
      q("[data-word]").forEach((w, i) => {
        cut(w, 28 + i * 0.5, 28.5 + i * 0.5);
        tl.fromTo(w, { scale: 1.03 }, { scale: 1, duration: 0.5, ease: "power2.out" }, 28 + i * 0.5);
      });

      // ---- 32.0-35.6 releasing (bar and % are painted from tl.time()) ----
      const s8 = $("[data-s=s8]");
      cut(s8, 32, 35.6);
      push(s8, 32, 35.6);
      rise("rel", 32);

      // ---- 36.0-41.0 climax: $294 ----
      const s9 = $("[data-s=s9]");
      cut(s9, 36, 41);
      push(s9, 36, 41);
      tl.fromTo($("[data-paid-box]"), { yPercent: 12, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8 }, 36);
      wipe($("[data-fee]"), 36.9, 0.7);

      // ---- 41.0-46.0 end card: brand intro (symbol pops, name slides out from behind it, lockup recentres) ----
      const s10 = $("[data-s=s10]");
      cut(s10, 41);
      tl.fromTo($("[data-sym]"), { scale: 0, rotation: -25, transformOrigin: "10% 55%" }, { scale: 1, rotation: 0, duration: 0.55, ease: "back.out(1.6)" }, 41.5)
        .fromTo($("[data-lockup]"), { xPercent: 50 - SPLIT / 2 }, { xPercent: 0, duration: 0.75, ease: "expo.inOut" }, 42.15)
        .fromTo($("[data-word-logo]"), { xPercent: -(100 - SPLIT) }, { xPercent: 0, duration: 0.75, ease: "expo.inOut" }, 42.15);
      cut($("[data-b=tail]"), 43);
      spray($("[data-b=tail] [data-bubble]"), 43);
      wipe($("[data-fine]"), 44, 0.8);

      // ---- numbers computed from timeline time, never the wall clock ----
      const ramp = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
      const out2 = gsap.parseEase("power2.out");
      const in1 = gsap.parseEase("power1.in");
      const [pct, fill, paid] = ["[data-pct]", "[data-fill]", "[data-paid-n]"].map($);
      const paint = () => {
        const t = tl.time();
        const p = in1(ramp(t, 32, 35.6));
        fill.style.transform = `scaleX(${p})`;
        pct.textContent = `${Math.round(p * 100)}%`;
        paid.textContent = String(Math.round(out2(ramp(t, 36, 36.8)) * 294));
      };
      tl.eventCallback("onUpdate", paint);
      tl.duration(DURATION);
      paint();

      // ---- recorder hook: ready only once fonts and images are in ----
      const seek = (t: number) => {
        tl.seek(t, false);
        paint();
      };
      Promise.all([document.fonts.ready, ...Array.from(document.images).map((i) => i.decode().catch(() => undefined))]).then(() => {
        if (dead) return;
        const at = Number(new URLSearchParams(location.search).get("t"));
        if (at > 0) seek(at);
        window.__trailer = { duration: DURATION, seek, ready: true, size: { w: W, h: H } };
      });
    }, root);

    return () => {
      dead = true;
      delete window.__trailer;
      ctx.revert();
    };
  }, [v, W, H]);

  return (
    <div ref={root} className="relative overflow-hidden bg-paper" style={{ width: W, height: H }}>
      {/* 0-5.6 cold open */}
      <div data-s="s0" className={scene}>
        <div className={`${center} absolute inset-0`}>
          <div data-p="a" className="invisible absolute">
            <Line id="a" size={v ? "text-[170px]" : "text-[190px]"}>
              {v ? "You did\nthe work." : "You did the work."}
            </Line>
          </div>
          <div data-p="b" className="invisible absolute">
            <Line id="b" size={v ? "text-[200px]" : "text-[190px]"}>
              {v ? "They\nghosted." : "They ghosted."}
            </Line>
          </div>
        </div>
        <div className={`absolute inset-x-0 h-px bg-line ${v ? "bottom-[420px]" : "bottom-[110px]"}`} />
        <div data-ph className={`absolute left-0 ${v ? "bottom-[400px]" : "bottom-[90px]"} h-[41px] w-[2px] bg-ink`} />
      </div>

      {/* 6-9 contract card, tilted into the plane */}
      <div data-s="s1" className={`${scene} ${center}`}>
        <div data-push="s1" style={{ perspective: 1800 }}>
          <Contract v={v} sweep />
        </div>
      </div>

      {/* 9-12 */}
      <div data-s="s2" className={`${scene} flex flex-col items-center justify-center gap-10`}>
        <Line id="intro" size={v ? "text-[150px]" : "text-[170px]"}>
          {v ? "Introducing\nTimeinline." : "Introducing Timeinline."}
        </Line>
        <Line id="sub" size={`${v ? "text-[76px]" : "text-[64px]"} font-medium! tracking-[-0.03em]! text-muted!`}>
          {v ? "Crypto escrow\nfor freelancers." : "Crypto escrow for freelancers."}
        </Line>
      </div>

      {/* 12-13.5 */}
      <div data-s="s3" className={`${scene} ${center}`}>
        <Line id="price" size={v ? "text-[270px]" : "text-[210px]"}>
          {v ? "Name\nyour\nprice." : "Name your price."}
        </Line>
      </div>

      {/* 13.5-16 close of the card */}
      <div data-s="s4" className={`${scene} ${center}`}>
        <div data-push="s4" className={v ? "scale-[1.15]" : "scale-[1.55]"}>
          <Contract v={v} close />
        </div>
      </div>

      {/* 16-20 payment row */}
      <div data-s="s5" className={`${scene} ${center}`}>
        <div className={`${card} flex flex-col ${v ? "w-[960px] gap-12 p-12" : "w-[1640px] gap-14 p-16"}`}>
          <span className="font-mono text-[36px] uppercase tracking-[0.08em] text-muted">Pay with any token</span>
          <div className={v ? "flex flex-col items-center gap-10" : "flex items-center justify-between"}>
            <div className={`relative ${v ? "h-[300px] w-full shrink-0" : "h-[280px] w-[860px]"}`}>
              {TOKENS.map((t, i) => (
                <span
                  key={i}
                  data-pill
                  className="invisible absolute inset-0 flex items-center justify-center rounded-full border-2 border-line bg-paper font-mono text-[170px] leading-none tracking-[-0.03em] text-ink"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className={`flex flex-col gap-8 ${v ? "items-center" : "items-end"}`}>
              <span className={`[zoom:3.2] ${v ? "mt-10 shrink-0 origin-center" : "origin-right"}`}>
                <Signal level="ok" />
              </span>
              <span className="font-mono text-[36px] uppercase tracking-[0.08em] text-muted">Prices by CoinGecko</span>
            </div>
          </div>
          <p data-usdc className={`mt-8 font-mono ${v ? "text-[60px]" : "text-[72px]"} leading-none tracking-[-0.03em] text-ink`}>
            <span className="text-gold-ink">$300</span> → USDC, locked
          </p>
        </div>
      </div>

      {/* 20-28 timeline */}
      <div data-s="s6" className={scene}>
        {v ? (
          <>
            <div aria-hidden className="absolute left-[378px] top-1/4 h-1/2 w-1 bg-line" />
            <ol>
              {["Client", "Vault", "Freelancer"].map((l, i) => (
                <li key={l} className="absolute left-[320px] flex -translate-y-1/2 items-center gap-8" style={{ top: `${25 + 25 * i}%` }}>
                  <span {...(i === 1 ? { "data-vnode": "" } : {})} className="size-[120px] rounded-full border-4 border-line bg-surface" />
                  <span className="font-mono text-[56px] uppercase tracking-[0.08em] text-ink">{l}</span>
                </li>
              ))}
            </ol>
            <span data-money aria-hidden className="absolute size-[72px] rounded-full bg-gold" style={{ left: 344, top: 444 }} />
            <p data-margin className="absolute left-[410px] top-[720px] -translate-y-1/2 font-mono text-[56px] tracking-[-0.02em] text-ink">
              + safety margin 5%
            </p>
            <span data-link aria-hidden className="absolute left-[380px] top-[1200px] h-1 w-[50px] origin-left bg-line" />
            <div data-addon className="absolute left-[430px] top-[1200px] w-0 opacity-0">
              <AddOn v />
            </div>
          </>
        ) : (
          <div className="absolute inset-x-0 top-[400px]">
            <div aria-hidden className="absolute left-[288px] right-[288px] top-[48px] h-1 bg-line" />
            <ol className="relative flex justify-between px-[168px]">
              {["Client", "Vault", "Freelancer"].map((l, i) => (
                <li key={l} className="flex w-[240px] flex-col items-center gap-6">
                  <span {...(i === 1 ? { "data-vnode": "" } : {})} className="size-24 rounded-full border-4 border-line bg-surface" />
                  <span className="font-mono text-[56px] uppercase tracking-[0.08em] text-ink">{l}</span>
                </li>
              ))}
            </ol>
            <span data-money aria-hidden className="absolute left-[260px] top-5 size-14 rounded-full bg-gold" />
            <p data-margin className="absolute left-[460px] top-[-150px] w-[1000px] text-center font-mono text-[56px] tracking-[-0.02em] text-ink">
              + safety margin 5%
            </p>
            <span data-link aria-hidden className="absolute left-[1295px] top-24 h-[170px] w-1 origin-top bg-line" />
            <div data-addon className="absolute left-[1296px] top-[266px] w-0 opacity-0">
              <AddOn />
            </div>
          </div>
        )}
      </div>

      {/* 28-32 */}
      <div data-s="s7" className={`${scene} ${center}`}>
        {WORDS.map((w, i) => (
          <p key={i} data-word className={`${big} invisible absolute ${v ? "text-[200px]" : "text-[360px]"}`}>
            {w}
          </p>
        ))}
      </div>

      {/* 32-35.6 */}
      <div data-s="s8" className={`${scene} flex flex-col items-center justify-center gap-16`}>
        <Line id="rel" size={`${v ? "text-[84px]" : "text-[72px]"} font-medium! tracking-[-0.03em]! text-muted!`}>
          Releasing
        </Line>
        <div className={`h-4 overflow-hidden rounded-full bg-line ${v ? "w-[864px]" : "w-[1100px]"}`}>
          <div data-fill className="h-full origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
        </div>
        <p data-pct className="font-mono text-[120px] leading-none tabular-nums text-ink">
          0%
        </p>
      </div>

      {/* 36-41 */}
      <div data-s="s9" className={`${scene} flex flex-col items-center justify-center gap-12`}>
        <p data-paid-box className={`font-mono ${v ? "text-[420px]" : "text-[460px]"} font-semibold leading-none tracking-[-0.06em] tabular-nums text-gold-ink`}>
          $<span data-paid-n>0</span>
        </p>
        <p data-fee className="text-center font-mono text-[52px] text-muted">
          Fee $6 (2%) · paid in USDC
        </p>
      </div>

      {/* 41-46 end card */}
      <div data-s="s10" className={scene}>
        <div className={`absolute inset-x-0 flex justify-center ${v ? "top-[480px]" : "top-[170px]"}`}>
          <div data-lockup className={`relative ${v ? "h-[196px]" : "h-[280px]"}`} style={{ aspectRatio: "477 / 100" }}>
            <div className="absolute inset-0" style={{ clipPath: `inset(-10% -10% -10% ${SPLIT}%)` }}>
              <div data-word-logo className="h-full">
                <Logo variant="horizontal" className="h-full w-auto" />
              </div>
            </div>
            <div data-sym className="absolute inset-0" style={{ clipPath: `inset(-10% ${100 - SPLIT}% -10% -10%)` }}>
              <Logo variant="horizontal" className="h-full w-auto" />
            </div>
          </div>
        </div>
        <div data-b="tail" className={`invisible absolute inset-x-0 flex justify-center ${v ? "top-[780px]" : "top-[540px]"}`}>
          <Bubble size="display" className={`${v ? "[&_[data-spray=text]]:text-[156px]!" : "[&_[data-spray=text]]:text-[120px]!"} [&_[data-spray=text]]:max-w-[16ch]! [&_[data-spray=mist]]:hidden`}>
            Every rat has a long tail.
          </Bubble>
        </div>
        <p data-fine className={`absolute text-center font-mono ${v ? "text-[34px]" : "text-[30px]"} tracking-[0.08em] text-muted ${v ? "inset-x-[50px] top-[1230px]" : "inset-x-0 top-[900px]"}`}>
          Demo on Solana devnet · Prices by CoinGecko · Long Tail hackathon
        </p>
      </div>

      <div data-s="black" className="invisible absolute inset-0 bg-brand-dark" />
    </div>
  );
}
