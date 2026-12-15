"use client";

import { useState } from "react";
import Link from "next/link";
import { Bubble } from "@/components/ui/Bubble";
import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Runner } from "@/components/ui/Runner";
import { ease } from "@/lib/motion";
import { Chapter, ChapterHead, countTo, Draggable, speak, type Build } from "./Chapter";
import { gsap } from "./gsap";
import { napWhenIdle } from "./nap";
import { Ruler } from "./Ruler";
import { mono, wrap } from "./styles";
import { VaultScene, COINS } from "./VaultScene";
import { AppWindow } from "./Window";

const body = "text-body text-muted";
const linkCls = "inline-flex min-h-11 items-center text-body underline underline-offset-4";
const thumbs = "bg-[repeating-linear-gradient(90deg,var(--brand-dark)_0_2px,transparent_2px_16px)] opacity-25";
const msg = "flex max-w-sm flex-col gap-1 rounded-lg px-4 py-3";
const you = `${msg} rounded-bl-none bg-ink text-paper`;

/* 01 · split chat -------------------------------------------------------- */
export function ChapterAsk() {
  const build: Build = (c) => {
    c.tl
      .from(c.q("[data-who]"), { opacity: 0, duration: 0.1 }, 0)
      .from(c.q("[data-msg]"), { clipPath: "inset(0 100% 0 0)", duration: 0.14, stagger: 0.2, ease: ease.out }, 0.05)
      .from(c.q("[data-shade]"), { opacity: 0, duration: 0.14, ease: ease.out }, 0.25)
      .from(c.q("[data-stamp]"), { scale: 2.2, rotation: -20, opacity: 0, duration: 0.1, ease: ease.drop }, 0.68);
    return speak(c, 0.85);
  };
  return (
    <Chapter
      n={1}
      build={build}
      summary="A chat between you and the editor. You: Can you cut my video? Editor: 3 cuts, $90 each, plus $30 for the edit. $300 total. You: Sounds good. Deal. The Rat King says: Name your price. I'll hold it."
    >
      <div className={`${wrap} flex min-h-svh flex-col justify-center gap-10 py-16`}>
        <ChapterHead n={1} h2="You agree on a price" className="md:max-w-xl">
          <p data-cut className={body}>
            Pick your editor, agree on three cuts, and pay with the crypto you already have.
          </p>
        </ChapterHead>
        <div aria-hidden className="relative grid gap-4 md:grid-cols-2 md:gap-x-28 md:gap-y-6">
          <span className="absolute inset-y-0 left-1/2 hidden w-px bg-line md:block" />
          <p data-who className="hidden font-mono text-label uppercase text-muted md:col-start-1 md:row-start-1 md:block">
            You
          </p>
          <p data-who className="hidden font-mono text-label uppercase text-muted md:col-start-2 md:row-start-1 md:block">
            Editor
          </p>
          <p data-msg className={`${you} w-fit md:col-start-1 md:row-start-2`}>
            <span className="font-mono text-label uppercase text-paper/70 md:hidden">You</span>
            <span className="text-body">Can you cut my video?</span>
          </p>
          <div className="relative justify-self-end md:col-start-2 md:row-start-3 md:justify-self-start">
            <span data-shade className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-lg rounded-br-none bg-brand-dark" />
            <p data-msg className={`${msg} relative rounded-br-none border-2 border-ink bg-surface text-ink`}>
              <span className="font-mono text-label uppercase text-muted md:hidden">Editor</span>
              <span className="text-body">
                3 cuts, $90 each, plus $30 for the edit. <b className="font-mono font-bold tabular-nums text-ink">$300 total.</b>
              </span>
            </p>
          </div>
          <p data-msg className={`${you} w-fit md:col-start-1 md:row-start-4`}>
            <span className="font-mono text-label uppercase text-paper/70 md:hidden">You</span>
            <span className="text-body">Sounds good.</span>
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-6 md:col-span-2 md:row-start-5 md:mt-6">
            <span data-stamp data-hop="out-1" className="inline-flex -rotate-6 items-center gap-2 border-[3px] border-ink px-4 py-1 font-mono text-title uppercase text-ink">
              <Icon name="check" className="size-7" />
              Deal
            </span>
            <div className="flex flex-col items-center gap-5">
              <Bubble>Name your price. I&apos;ll hold it.</Bubble>
              <Mascot state="idle" className="w-24 md:w-28" />
            </div>
          </div>
        </div>
      </div>
    </Chapter>
  );
}

/* 02 · giant vault, three steps ------------------------------------------ */
export function ChapterVault() {
  const build: Build = (c) => {
    const { tl, q } = c;
    const [total, rig, king, door, key] = ["[data-total]", "[data-rig]", "[data-king]", "[data-door]", "[data-key]"].map((s) => q(s)[0]);
    const coins = q("[data-coin]");
    gsap.set(coins, { transformOrigin: "50% 100%" });
    tl.fromTo(king, { y: 300 }, { y: 300, duration: 0.01 }, 0); // the king starts hidden behind the vault, only peeking
    // step 1: coins drop, squash on impact, the vault sinks
    coins.forEach((coin, i) => {
      const t = 0.02 + i * 0.1;
      if (i) tl.fromTo(coin, { opacity: 0 }, { opacity: 1, duration: 0.005 }, t - 0.005);
      tl.fromTo(coin, { y: -(COINS[i].land + 90) }, { y: 0, duration: 0.09, ease: ease.drop }, t)
        .fromTo(coin, { scaleY: 1 }, { scaleY: 1.3, duration: 0.09 }, t)
        .to(coin, { scaleY: 0.7, duration: 0.015 }, t + 0.09)
        .to(coin, { scaleY: 1, duration: 0.03 }, t + 0.105)
        .to(rig, { y: 4, duration: 0.015 }, t + 0.09)
        .to(rig, { y: 0, duration: 0.03 }, t + 0.105);
    });
    countTo(tl, total, 300, 0.02, 0.3);
    tl.from(q("[data-margin]"), { opacity: 0, duration: 0.05 }, 0.3);
    // step 2: the door swings shut
    tl.fromTo(door, { scaleX: 0.2, svgOrigin: "143 720" }, { scaleX: 1, svgOrigin: "143 720", duration: 0.22, ease: ease.settle }, 0.36).to(coins, { opacity: 0, duration: 0.01 }, 0.4);
    // step 3: the key turns, the king stands up
    tl.fromTo(key, { x: -70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.1, ease: ease.out }, 0.68)
      .fromTo(key, { rotation: 0, svgOrigin: "263 727" }, { rotation: 90, svgOrigin: "263 727", duration: 0.1 }, 0.8)
      .to(king, { y: 0, duration: 0.15, ease: ease.snap }, 0.84);
    const stop = napWhenIdle(c);
    const back = speak(c, 0.92);
    return () => (stop(), back());
  };
  return (
    <Chapter
      n={2}
      build={build}
      pin={{ d: 3, m: 1.6 }}
      summary="The Rat King sits on a vault. Three coins fall in, the door shuts and a key turns. The vault holds $300 plus a small safety margin. He says: Mine now. Safe till you ship. Demo on devnet. Prices by CoinGecko."
    >
      <div className={`${wrap} grid min-h-svh content-center items-center gap-4 py-16 md:grid-cols-12 md:gap-6`}>
        <div className="order-2 flex flex-col gap-5 md:order-1 md:col-span-5">
          <ChapterHead n={2} h2="The money waits in the vault">
            <p data-cut className={body}>
              Nobody can touch it until the work is delivered. If your crypto&apos;s price swings, a small safety margin keeps the deal whole.
            </p>
          </ChapterHead>
          <div>
            <p className={`${mono} text-money text-gold-ink`}>
              $<span data-total>300</span>
            </p>
            <p data-margin className="flex flex-wrap items-baseline gap-x-3 text-body text-ink md:text-lg">
              <span className="font-mono text-label uppercase">Margin</span>
              <span>+ a safety margin</span>
            </p>
          </div>
          <div data-cut className="flex flex-wrap items-center gap-x-6">
            <NetworkTag network="devnet" />
            <Link href="/how-it-works#margin" className={linkCls}>
              See the math
            </Link>
            <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className={`${linkCls} text-muted`}>
              Prices by CoinGecko
            </a>
          </div>
        </div>
        <div className="relative order-1 flex flex-col items-center md:order-2 md:col-span-7">
          <div className="mb-4 md:absolute md:-right-6 md:top-[14%] md:z-10 md:mb-0">
            <Bubble>Mine now. Safe till you ship.</Bubble>
          </div>
          <VaultScene className="h-[30svh] w-auto md:h-[72svh]" />
        </div>
      </div>
    </Chapter>
  );
}

/* 03 · film strip -------------------------------------------------------- */
const clips = [
  ["Cut 1", "bg-clip-teal"],
  ["Cut 2", "bg-clip-rose"],
  ["Cut 3", "bg-clip-mango"],
  ["Clip selection", "bg-clip-teal"],
] as const;

export function ChapterCut() {
  const build: Build = (c) => {
    const strip = c.q("[data-strip]")[0] as HTMLElement;
    const vp = c.q("[data-vp]")[0] as HTMLElement;
    c.tl.fromTo(strip, { x: 0 }, { x: () => -(strip.scrollWidth - vp.clientWidth), duration: 0.62 }, 0.3);
    return speak(c, 0.88);
  };
  return (
    <Chapter
      n={3}
      build={build}
      drag
      pin={{ d: 2.5, m: 1.5 }}
      summary="Editor window: a film strip of clips (Cut 1, Cut 2, Cut 3 and a clip selection) slides under a fixed playhead while the Rat King's runner trails it. The king says: Snip, snip. Your money's still safe."
    >
      <div className={`${wrap} flex min-h-svh flex-col justify-center gap-6 py-16`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <ChapterHead n={3} hop h2="The editor makes the cuts" className="md:max-w-md">
            <p data-cut className={body}>
              You watch the preview and ask for one round of changes. Everything stays in one place.
            </p>
          </ChapterHead>
          <div className="flex items-end gap-4 md:flex-col md:items-center md:gap-5">
            <Bubble>Snip, snip. Your money&apos;s still safe.</Bubble>
            <Mascot state="guarding" className="hidden w-24 md:block" />
          </div>
        </div>
        <Draggable n={3}>
          <AppWindow title="Timeline · Three cuts">
            <div data-vp className="relative h-[36svh] overflow-hidden md:h-[46svh]">
              <div data-strip className="relative flex w-max flex-col gap-3 px-[50%] pt-6">
                <Ruler id="tk-cut" className="absolute inset-x-0 top-0" />
                <div className="mt-3 flex gap-2">
                  {clips.map(([label, tone], i) => (
                    <div key={label} data-hop={i === 3 ? "out-3" : undefined} className={`relative h-32 w-[62vw] shrink-0 overflow-hidden rounded-sm md:w-[26vw] md:max-w-[22rem] ${tone}`}>
                      <span className={`absolute inset-x-0 bottom-0 h-8 ${thumbs}`} />
                      <span className="absolute left-2 top-1.5 font-mono text-label uppercase text-on-clip">{label}</span>
                      {i > 0 && <Icon name="scissors" className="absolute -left-0.5 top-8 size-5 text-on-clip" />}
                    </div>
                  ))}
                  <div className="flex h-32 w-[40vw] shrink-0 items-center justify-center rounded-sm border border-dashed border-muted font-mono text-label uppercase text-muted md:w-[18vw]">
                    Ready to review
                  </div>
                </div>
                <div className="h-20 w-full bg-[repeating-linear-gradient(90deg,var(--muted)_0_3px,transparent_3px_9px)] opacity-40" />
              </div>
              <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px bg-ink">
                <span className="absolute -left-[5px] top-0 h-2.5 w-[11px] bg-ink [clip-path:polygon(0_0,100%_0,50%_100%)]" />
              </div>
              <Runner className="pointer-events-none absolute bottom-2 left-1/2 z-10 h-14 w-auto -translate-x-full md:h-20" />
            </div>
          </AppWindow>
        </Draggable>
      </div>
    </Chapter>
  );
}

/* 04 · giant add-on, no pin ---------------------------------------------- */
export function ChapterAddon() {
  const [state, setState] = useState<"idle" | "refusing">("idle");
  const build: Build = (c) => {
    const { tl, q } = c;
    c.on((p) => setState(p > 0.55 ? "refusing" : "idle"));
    tl.from(q("[data-big]"), { xPercent: -14, opacity: 0, duration: 0.25, ease: ease.out }, 0)
      .from(q("[data-clip]"), { xPercent: -30, opacity: 0, duration: 0.15, stagger: 0.06, ease: ease.out }, 0.1)
      .to(q("[data-peel]"), { rotation: 16, duration: 0.1, ease: ease.out }, 0.45)
      .fromTo(q("[data-refused]"), { scale: 2.2, rotation: -20, opacity: 0 }, { scale: 1, rotation: -8, opacity: 1, duration: 0.1, ease: ease.drop }, 0.5)
      .to(q("[data-peel]"), { x: 50, y: 360, rotation: 54, duration: 0.3, ease: ease.drop }, 0.56)
      .to(q("[data-peel]"), { opacity: 0, duration: 0.08 }, 0.8)
      .from(q("[data-micro]"), { clipPath: "inset(0 100% 0 0)", duration: 0.1, ease: ease.out }, 0.86);
    const back = speak(c, 0.7);
    return () => (setState("idle"), back());
  };
  return (
    <Chapter
      n={4}
      build={build}
      summary="A huge +$70 add-on. A rose clip peels off the timeline and falls, refused. The $300 deal stays exactly the same. The Rat King says: Extra cut? Extra price."
    >
      <div className={`${wrap} flex min-h-svh flex-col justify-center gap-6 py-16`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <ChapterHead n={4} h2="Extra requests get their own price" className="md:max-w-sm">
            <p data-cut className={body}>
              Want a fourth cut? It becomes a separate <strong className="font-mono font-medium tabular-nums text-ink">$70 add-on</strong>. Say no, and your original deal stays <strong className="font-medium text-ink">exactly the same</strong>.
            </p>
          </ChapterHead>
          <div className="flex items-end gap-4 md:mb-6">
            <Bubble>Extra cut? Extra price.</Bubble>
            <Mascot state={state} className="w-20 shrink-0 md:w-28" />
          </div>
        </div>
        <p aria-hidden data-big className="relative z-[31] w-fit text-[26vw] font-medium leading-[0.85] tracking-[-0.06em] text-muted md:text-[24vw]">
          +$70
          <span data-refused className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap border-[3px] border-risk-ink bg-paper/70 px-4 py-1 font-mono text-title uppercase md:border-[6px] md:px-7 md:py-2 md:text-[5vw] md:leading-none tracking-normal text-risk-ink">
            Refused
          </span>
        </p>
        <div aria-hidden className="relative flex flex-col gap-2">
          <Ruler id="tk-addon" />
          <div className="grid grid-cols-[1fr_1fr_1fr_1.4fr] gap-1.5">
            {clips.slice(0, 3).map(([label, tone]) => (
              <span key={label} data-clip data-hop={label === "Cut 1" ? "out-4" : undefined} className={`flex h-14 items-start rounded-sm px-2 pt-1.5 font-mono text-label uppercase text-on-clip ${tone}`}>
                {label}
              </span>
            ))}
            <span className="relative h-14 rounded-sm border border-dashed border-line">
              <span data-peel data-hop="in-4" className="absolute inset-0 origin-top-left rounded-sm bg-clip-rose px-2 pt-1.5 font-mono text-label uppercase text-on-clip">
                Add-on
              </span>
            </span>
          </div>
        </div>
        <p data-micro className="flex items-center gap-2 font-mono text-body uppercase tabular-nums text-ink md:text-lg">
          <Icon name="close" className="size-5 shrink-0 text-risk-ink" />
          <span className="text-risk-ink">Refused.</span> Your $300 deal stays untouched.
        </p>
      </div>
    </Chapter>
  );
}

/* 05 · render, PAID stamp, crown rain ------------------------------------ */
const CROWNS = Array.from({ length: 20 }, (_, i) => `${((i * 53) % 94) + 2}%`);

export function ChapterCrown() {
  const [paid, setPaid] = useState(true);
  const build: Build = (c) => {
    const { tl, q, section } = c;
    const [bar, pct, pay, stamp, stage] = ["[data-bar]", "[data-pct]", "[data-pay]", "[data-stamp]", "[data-stage]"].map((s) => q(s)[0]);
    const crowns = q("[data-crown]");
    const fall = section.clientHeight + 80;
    setPaid(false);
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, 0.4);
    countTo(tl, pct, 100, 0.4, 0.5);

    // The "paid" moment plays on its own once the bar hits 100%; scrolling back rewinds it.
    const num = { v: 0 };
    const moment = gsap.timeline({ paused: true });
    moment
      .set(crowns, { opacity: 0 }, 0)
      .fromTo(stamp, { scale: 2.2, rotation: -20, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.22, ease: "power4.in" }, 0)
      .to(stage, { keyframes: [{ x: -10, duration: 0.05 }, { x: 9, duration: 0.05 }, { x: -6, duration: 0.05 }, { x: 4, duration: 0.05 }, { x: 0, duration: 0.05 }] }, 0.22)
      .from(q("[data-line]"), { clipPath: "inset(0 100% 0 0)", duration: 0.3, stagger: 0.12, ease: ease.out }, 0.25)
      .to(num, { v: 294, duration: 0.8, ease: "power2.out", onUpdate: () => (pay.textContent = String(Math.round(num.v))) }, 0.3);
    crowns.forEach((crown, i) => {
      const t = 0.25 + i * 0.05;
      const d = 1.1 + Math.random() * 0.7;
      moment
        .set(crown, { opacity: 1, y: -50, rotation: Math.random() * 360 }, t)
        .to(crown, { y: fall, rotation: `+=${Math.random() * 540 - 270}`, duration: d, ease: "power1.in" }, t)
        .to(crown, { opacity: 0, duration: d * 0.3 }, t + d * 0.7);
    });
    let fired = false;
    c.on((p) => {
      if (p >= 0.97 && !fired) {
        fired = true;
        setPaid(true);
        moment.restart();
      } else if (p < 0.9 && fired) {
        fired = false;
        setPaid(false);
        moment.pause(0);
        pay.textContent = "0";
      }
    });
    const back = speak(c, 0.96);
    return () => (setPaid(true), back());
  };
  return (
    <Chapter
      n={5}
      build={build}
      drag
      pin={{ d: 2.5, m: 1.5 }}
      className="relative"
      summary="Export window: a rendering bar fills to 100%, a PAID stamp lands and crowns rain down. The editor gets $294 and the fee is $6 (2%) on the $300 deal. The Rat King says: Rats ship. Kings get paid."
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {CROWNS.map((left, i) => (
          <svg key={i} data-crown viewBox="0 0 24 16" className="absolute top-0 size-6 fill-gold opacity-0" style={{ left }}>
            <path d="M2 15L0 4l6 4 6-8 6 8 6-4-2 11z" />
          </svg>
        ))}
      </div>
      <div data-stage className={`${wrap} grid min-h-svh content-center gap-8 py-16 md:grid-cols-12 md:items-center md:gap-6`}>
        <div className="flex flex-col gap-6 md:col-span-4">
          <ChapterHead n={5} hop h2="Approve, and the editor gets paid">
            <p data-cut className={body}>
              The editor receives <strong className="font-mono font-medium tabular-nums text-ink">$294</strong> in USDC. Timeinline keeps a <strong className="font-mono font-medium tabular-nums text-ink">2% fee ($6)</strong>. Nothing is charged up front.
            </p>
          </ChapterHead>
          <div className="flex items-end gap-4">
            <Bubble>Rats ship. Kings get paid.</Bubble>
            <Mascot state={paid ? "releasing" : "idle"} className="w-20 shrink-0 md:w-24" />
          </div>
        </div>
        <Draggable n={5} className="md:col-span-8">
          <AppWindow title="Export · Final cut" className="md:min-h-[56vh]">
            <div className="relative flex flex-1 flex-col justify-center gap-8 p-5 md:p-10">
              <div className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between font-mono text-label uppercase text-muted">
                  <span className="inline-flex items-center gap-2">
                    <Icon name="download" className="size-4" />
                    Rendering
                  </span>
                  <span className="tabular-nums">
                    <span data-pct>100</span>%
                  </span>
                </div>
                <div className="h-4 overflow-hidden rounded-sm border border-line">
                  <div data-bar className="h-full origin-left bg-ink" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p data-line className="text-label uppercase text-muted">
                  Editor gets
                </p>
                <p data-line className={`${mono} text-display text-gold-ink`}>
                  $<span data-pay>294</span>
                </p>
                <p data-line className={`${mono} text-lg text-ink md:text-title`}>
                  Fee: $6 (2%)
                </p>
              </div>
              <span
                data-stamp
                className="absolute right-5 top-5 inline-block -rotate-[8deg] border-4 border-gold-ink px-4 py-1 font-mono text-title uppercase text-gold-ink md:right-10 md:top-8"
              >
                Paid
              </span>
            </div>
          </AppWindow>
        </Draggable>
      </div>
    </Chapter>
  );
}
