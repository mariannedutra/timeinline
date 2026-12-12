"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL } from "@/lib/motion";
import { cream, gold, ink } from "./mascotPaths";

const states = {
  parado: "parado",
  guardando: "guardando o dinheiro no cofre",
  liberando: "liberando o pagamento",
  recusando: "recusando o adicional",
} as const;
export type MascotState = keyof typeof states;

export function Mascot({ state = "parado", className = "" }: { state?: MascotState; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      // Só reage a mudança de estado; a montagem não anima.
      if (first.current) {
        first.current = false;
        return;
      }
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = svg.current;
        gsap.set(el, { transformOrigin: "50% 100%" });
        if (state === "guardando") gsap.fromTo(el, { scaleY: 0.97 }, { scaleY: 1, duration: dur.base, ease: ease.snap });
        if (state === "liberando") gsap.fromTo(el, { y: -12 }, { y: 0, duration: dur.base, ease: ease.snap });
        if (state === "recusando") {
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
      aria-label={`Rei do Cofre, ${states[state]}`}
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
