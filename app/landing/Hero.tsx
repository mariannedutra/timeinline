"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { animate, createTimer, splitText, stagger, svg, utils } from "animejs";
import { useGSAP } from "@gsap/react";
import { Bubble } from "@/components/ui/Bubble";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Runner } from "@/components/ui/Runner";
import { dur, ease, FULL, ms } from "@/lib/motion";
import { INTRO_S } from "./Intro";
import { hideBubble, popBubble, showBubble } from "./bubble";
import { gsap } from "./gsap";
import { Ruler } from "./Ruler";
import { HeroCurves } from "./HeroCurves";
import { ghost, PROPOSAL_HREF, primary } from "./styles";

const NODES = [53, 160, 267]; // x of Client, Vault, Freelancer in the 320-wide mini line
const smooth = (x: number) => x * x * (3 - 2 * x);
// Coin rests at each node: 0 -> vault -> freelancer, holding between moves.
const hold = (t: number) =>
  t < 0.1
    ? 0
    : t < 0.4
      ? 0.5 * smooth((t - 0.1) / 0.3)
      : t < 0.6
        ? 0.5
        : t < 0.9
          ? 0.5 + 0.5 * smooth((t - 0.6) / 0.3)
          : 1;
const pad = (n: number) => String(n).padStart(2, "0");

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [running, setRunning] = useState(true);

  useGSAP(
    () => {
      const r = root.current!;
      const q = <T extends Element>(s: string) => r.querySelector<T>(s)!;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const late = document.documentElement.dataset.intro === "play" ? INTRO_S : 0; // wait for the brand intro curtain
        gsap.from("[data-reveal]", {
          delay: late,
          opacity: 0,
          y: 12,
          duration: dur.base,
          ease: ease.out,
          stagger: 0.06,
        });

        const h1 = q<HTMLElement>("h1");
        const split = splitText(h1, { words: true, chars: true });
        utils.set(split.chars, { opacity: 0 });
        animate(split.chars, {
          opacity: 1,
          translateY: [16, 0],
          delay: stagger(24, { start: late * 1000 }),
          duration: ms(dur.base),
          ease: "outCubic",
        });

        const bubble = q<HTMLElement>("[data-bubble]");
        hideBubble(bubble);
        popBubble(bubble, true, 1400 + late * 1000);

        const slot = q<HTMLElement>("[data-runner-slot]");
        const tc = q<HTMLElement>("[data-tc]");
        let frame = 12;
        const loops = [
          animate(q("[data-coin]"), {
            ...svg.createMotionPath(q<SVGPathElement>("[data-path]")),
            ease: hold,
            duration: ms(dur.idle * 2),
            loop: true,
          }),
          createTimer({
            duration: ms(dur.idle),
            loop: true,
            onLoop: () => {
              frame = (frame + 1) % 24;
              tc.textContent = `00:00:04:${pad(frame)}`;
            },
          }),
          animate(slot, {
            translateX: [-220, r.clientWidth],
            duration: ms(dur.run),
            ease: "linear",
            loop: true,
          }),
        ];

        // Pause when the hero is off-screen or the tab is hidden.
        let inView = true;
        const sync = () => {
          const on = inView && !document.hidden;
          loops.forEach((l) => (on ? l.resume() : l.pause()));
          setRunning(on);
        };
        const io = new IntersectionObserver(
          ([e]) => ((inView = e.isIntersecting), sync()),
        );
        io.observe(r);
        document.addEventListener("visibilitychange", sync);
        return () => {
          io.disconnect();
          document.removeEventListener("visibilitychange", sync);
          loops.forEach((l) => l.revert());
          split.revert();
          showBubble(bubble);
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative flex min-h-svh w-full flex-col overflow-x-clip pt-7"
    >
      <div className="mx-auto flex w-full max-w-[1760px] flex-1 flex-col px-5 md:px-10 xl:px-16">
        <header className="relative z-10 flex items-center justify-between py-4">
          <Logo variant="horizontal" className="h-7 w-auto" />
        </header>
        <div className="relative z-10 grid flex-1 content-center gap-8 pb-36 md:grid-cols-12 md:items-start md:gap-6">
          <div className="flex flex-col gap-5 md:col-span-7">
            <p
              data-reveal
              className="font-mono text-label text-muted"
              aria-hidden
            >
              TC <span data-tc>00:00:04:12</span>
            </p>
            <h1 className="text-display font-medium tracking-[-0.045em]">
              Get paid like a king.
            </h1>
            <p data-reveal className="max-w-xl text-body">
              Hire a video editor and pay safely. Your money waits in a vault
              until the work is done.
            </p>
            <p data-reveal className="max-w-xl text-label uppercase text-muted">
              Crypto escrow for freelancers. Paid in USDC, a digital dollar.
            </p>
            <div data-reveal aria-hidden>
              <div className="max-w-md">
                {/* generic subway-map line: route bullet, track, three stops; the gold coin is the train */}
                <svg viewBox="0 0 320 28" className="w-full">
                  <path d="M25 14H300" className="stroke-line" strokeWidth="6" strokeLinecap="round" fill="none" />
                  <path data-path d={`M${NODES[0]} 14H${NODES[2]}`} fill="none" stroke="none" />
                  <circle cx="13" cy="14" r="12" className="fill-ink" />
                  <text x="13" y="14.5" textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" className="fill-paper">
                    T
                  </text>
                  {NODES.map((x) => (
                    <circle key={x} cx={x} cy="14" r="8" strokeWidth="3" className="fill-paper stroke-ink" />
                  ))}
                  <circle
                    data-coin
                    cx="0"
                    cy="0"
                    r="6"
                    className="fill-gold"
                    style={{ transform: `translate(${NODES[0]}px, 14px)` }}
                  />
                </svg>
                <div className="grid grid-cols-3 text-center font-mono text-label uppercase text-muted">
                  <span>You</span>
                  <span>Vault</span>
                  <span>Editor</span>
                </div>
              </div>
            </div>
            <div data-reveal className="flex flex-wrap gap-3">
              <Link href={PROPOSAL_HREF} className={primary}>
                Send a proposal
              </Link>
              <a href="#ch-1" className={ghost}>
                See how it works
              </a>
            </div>
            <div data-reveal className="flex flex-wrap items-center gap-3">
              <NetworkTag network="devnet" />
              <span className="text-label text-muted">
                Demo on Solana&apos;s test network. No real money moves.
              </span>
              <Link
                href="/how-it-works"
                className="inline-flex min-h-11 items-center text-body underline underline-offset-4"
              >
                How it works
              </Link>
            </div>
          </div>
          <div
            data-reveal
            className="relative flex flex-col items-center gap-6 md:col-span-5"
          >
            <HeroCurves />
            <Bubble>Psst. Scroll down, I&apos;ll show you.</Bubble>
            <div className="relative mx-auto w-48 md:w-full md:max-w-80">
              {/* the only glow on the page: a low gold halo behind the vault, plus a soft shadow under it */}
              <span
                aria-hidden
                className="absolute -inset-x-[25%] inset-y-[10%] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--gold)_26%,transparent),transparent)]"
              />
              <span
                aria-hidden
                className="absolute inset-x-[6%] -bottom-2 h-6 rounded-[50%] bg-brand-dark/50 blur-md"
              />
              <Mascot state="idle" className="relative w-full" />
            </div>
          </div>
        </div>
      </div>
      <div
        aria-hidden
        data-runner-slot
        className="pointer-events-none absolute bottom-6 left-0 h-24 w-52"
      >
        <Runner className="h-24 w-auto" running={running} />
      </div>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 border-t border-line"
      >
        <Ruler id="tk-hero" className="block" />
      </div>
    </section>
  );
}
