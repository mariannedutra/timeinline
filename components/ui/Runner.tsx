"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FULL, REDUCED } from "@/lib/motion";
import { frames, RUNNER_VIEWBOX } from "./runnerPaths";

const CYCLE = 0.55; // seconds per full gallop

export function Runner({ className = "", running = true }: { className?: string; running?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const els = svg.current ? Array.from(svg.current.querySelectorAll<SVGGElement>("[data-frame]")) : [];
      const show = (i: number) => els.forEach((el, k) => (el.style.display = k === i ? "" : "none"));
      const mm = gsap.matchMedia();
      mm.add(REDUCED, () => show(0));
      mm.add(FULL, () => {
        show(0);
        if (!running) return;
        const pos = { f: 0 };
        const tween = gsap.to(pos, {
          f: frames.length,
          duration: CYCLE,
          ease: `steps(${frames.length})`,
          repeat: -1,
          onUpdate: () => show(Math.min(frames.length - 1, Math.floor(pos.f))),
        });
        const onVis = () => (document.hidden ? tween.pause() : tween.resume());
        document.addEventListener("visibilitychange", onVis);
        return () => document.removeEventListener("visibilitychange", onVis);
      });
      return () => mm.revert();
    },
    { dependencies: [running], scope: svg },
  );

  return (
    <svg ref={svg} viewBox={RUNNER_VIEWBOX} role="img" aria-label="Vault King running with the key" className={className}>
      {frames.map((f, i) => (
        <g key={i} data-frame style={i === 0 ? undefined : { display: "none" }}>
          <path className="fill-(--brand-dark)" d={f.ink} />
          <path className="fill-gold" d={f.gold} />
          <path className="fill-cream" d={f.cream} />
        </g>
      ))}
    </svg>
  );
}
