"use client";

import { useId, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL } from "@/lib/motion";
import { cream, gold, ink } from "./mascotPaths";

const states = {
  idle: "idle",
  guarding: "guarding the money in the vault",
  releasing: "releasing the payment",
  refusing: "refusing the add-on",
  cheering: "cheering the payment",
} as const;
export type MascotState = keyof typeof states;

// The art is three flat layers, so the king cannot move limb by limb. Instead the
// body moves above the line where the paws meet the vault (y = 592) and the vault
// stays put: points on that line never move, so there is no seam.
const PAWS = 592;

export function Mascot({ state = "idle", className = "" }: { state?: MascotState; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const body = useRef<SVGGElement>(null);
  const lid = useRef<SVGGElement>(null);
  const glint = useRef<SVGCircleElement>(null);
  const first = useRef(true);
  const id = useId();

  const blink = (times = 1) =>
    gsap
      .timeline({ repeat: times - 1, repeatDelay: dur.fast })
      .set(lid.current, { opacity: 1, scaleY: 0, transformOrigin: "50% 0%" })
      .to(lid.current, { scaleY: 1, duration: dur.fast / 2, ease: "power2.in" })
      .to(lid.current, { scaleY: 0, duration: dur.fast / 2, ease: "power2.out" }, `+=${dur.fast / 4}`)
      .set(lid.current, { opacity: 0 });

  // Anticipation squash, then spring back past rest: reads as a happy hop without leaving the vault.
  // scaleX stays within 1.5%: it shifts the paw line sideways, about 1px at the vault corners.
  const hop = (stretch: number) =>
    gsap
      .timeline()
      .to(body.current, { scaleY: 0.92, scaleX: 1.015, duration: dur.fast, ease: "power2.in" })
      .to(body.current, { scaleY: stretch, scaleX: 1 - (stretch - 1) / 4, duration: dur.fast, ease: ease.out })
      .to(body.current, { scaleY: 1, scaleX: 1, duration: dur.slow, ease: "elastic.out(1, 0.45)" });

  useGSAP(
    () => {
      gsap.set(body.current, { svgOrigin: `315 ${PAWS}` });
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        // Eye follow: the highlight slides up to 5 viewBox units toward the pointer.
        const gx = gsap.quickTo(glint.current, "x", { duration: dur.base, ease: ease.out });
        const gy = gsap.quickTo(glint.current, "y", { duration: dur.base, ease: ease.out });
        const look = (e: PointerEvent) => {
          const r = svg.current?.getBoundingClientRect();
          if (!r) return;
          const dx = e.clientX - (r.left + (296 / 630) * r.width);
          const dy = e.clientY - (r.top + (202 / 910) * r.height);
          const d = Math.hypot(dx, dy) || 1;
          const k = (5 * Math.min(d / 200, 1)) / d;
          gx(dx * k);
          gy(dy * k);
        };
        window.addEventListener("pointermove", look);
        window.addEventListener("pointerdown", look);
        // Mount does not animate the state reactions.
        if (!first.current) {
          if (state === "guarding") hop(1.03).add(blink(), "<");
          if (state === "releasing") hop(1.07).add(blink(2), "<");
          if (state === "cheering") hop(1.12).add(blink(2), "<").add(hop(1.08), ">-0.1");
          if (state === "refusing") {
            // Lean side to side from the paws: a skew keeps the paw line still.
            const k = [-4, 3.5, -2, 1, 0].map((skewX) => ({ skewX, duration: dur.fast / 2, ease: ease.out }));
            gsap.to(body.current, { keyframes: k });
          }
        }
        first.current = false;
        return () => {
          window.removeEventListener("pointermove", look);
          window.removeEventListener("pointerdown", look);
        };
      });
      return () => mm.revert();
    },
    { dependencies: [state], scope: svg },
  );

  const boing = () => {
    if (!matchMedia(FULL).matches || gsap.isTweening(body.current)) return;
    gsap.fromTo(body.current, { scaleY: 0.96, scaleX: 1.01 }, { scaleY: 1, scaleX: 1, duration: dur.base, ease: ease.snap });
  };

  return (
    <svg
      ref={svg}
      viewBox="0 0 630 910"
      overflow="visible"
      role="img"
      aria-label={`Vault King, ${states[state]}`}
      className={className}
      onPointerEnter={boing}
      onPointerDown={boing}
    >
      <defs>
        <g id={`${id}art`} transform="translate(0 910) scale(0.1 -0.1)">
          <path className="fill-(--brand-dark)" d={ink} />
          <path className="fill-gold" d={gold} />
          <path className="fill-cream" d={cream} />
        </g>
        {/* 1px overlap at the paw line so antialiasing leaves no hairline. */}
        <clipPath id={`${id}top`}>
          <rect x="-100" y="-200" width="830" height={PAWS + 200} />
        </clipPath>
        <clipPath id={`${id}low`}>
          <rect x="-100" y={PAWS - 1} width="830" height="400" />
        </clipPath>
      </defs>
      <use href={`#${id}art`} clipPath={`url(#${id}low)`} />
      <g clipPath={`url(#${id}top)`}>
        <g ref={body}>
          <use href={`#${id}art`} />
          {/* The art bakes the highlight into the cream path: cover it, then draw a movable one. */}
          <circle fill="var(--brand-dark)" cx="296" cy="202" r="6" />
          <circle ref={glint} className="fill-cream" cx="296" cy="202" r="4" />
          <g ref={lid} opacity="0">
            <ellipse className="fill-gold" cx="295" cy="207" rx="22" ry="19" />
            <path d="M274 213 Q295 224 316 211" fill="none" stroke="var(--brand-dark)" strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
