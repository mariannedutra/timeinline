"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL } from "@/lib/motion";
import { cream, gold, ink } from "./mascotPaths";

const states = {
  idle: "idle",
  guarding: "guarding the money in the vault",
  releasing: "releasing the payment",
  refusing: "refusing the add-on",
} as const;
export type MascotState = keyof typeof states;

export function Mascot({ state = "idle", className = "" }: { state?: MascotState; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      // Only reacts to state changes; mount does not animate.
      if (first.current) {
        first.current = false;
        return;
      }
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = svg.current;
        gsap.set(el, { transformOrigin: "50% 100%" });
        if (state === "guarding") gsap.fromTo(el, { scaleY: 0.97 }, { scaleY: 1, duration: dur.base, ease: ease.snap });
        if (state === "releasing") gsap.fromTo(el, { y: -12 }, { y: 0, duration: dur.base, ease: ease.snap });
        if (state === "refusing") {
          const k = [4, -4, 4, -4, 0].map((rotate) => ({ rotate, duration: dur.fast / 2, ease: ease.out }));
          gsap.to(el, { keyframes: k });
        }
      });
      return () => mm.revert();
    },
    { dependencies: [state], scope: svg },
  );

  return (
    <svg
      ref={svg}
      viewBox="0 0 630 910"
      role="img"
      aria-label={`Vault King, ${states[state]}`}
      className={className}
    >
      <g transform="translate(0 910) scale(0.1 -0.1)">
        <path id="ink" className="fill-(--brand-dark)" d={ink} />
        <path id="gold" className="fill-gold" d={gold} />
        <path id="cream" className="fill-cream" d={cream} />
      </g>
    </svg>
  );
}
