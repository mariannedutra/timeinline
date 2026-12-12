"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { FULL } from "@/lib/motion";
import { gsap, ScrollTrigger } from "./gsap";

// Esgoto fofo atrás do fechamento: túnel de tijolos, canos, canal calmo, luz do bueiro e um barquinho de papel.
// Decoração pura (aria-hidden). O markup estático é a imagem final; o movimento só pulsa e desliza, e pausa fora da tela.

const CX = 600;
// [meia-largura, altura do arco, y do piso, y onde o arco começa a curvar]
const ARCHES = [
  [560, 300, 640, 330],
  [340, 190, 520, 320],
  [200, 120, 440, 310],
] as const;
const pt = ([w, ry, , sy]: readonly number[], a: number) => `${(CX - w * Math.cos(a)).toFixed(1)} ${(sy - ry * Math.sin(a)).toFixed(1)}`;
const arch = (k: number) => {
  const [w, ry, floor, sy] = ARCHES[k];
  return `M${CX - w} ${floor}V${sy}A${w} ${ry} 0 0 1 ${CX + w} ${sy}V${floor}`;
};
// Juntas dos tijolos: ligam um arco ao seguinte no mesmo ângulo.
const joints = [0, 1].map((k) =>
  Array.from({ length: 11 }, (_, j) => `M${pt(ARCHES[k], (j * Math.PI) / 10)}L${pt(ARCHES[k + 1], (j * Math.PI) / 10)}`).join(""),
);
const stroke = "fill-none [stroke-linecap:round] [stroke-linejoin:round]";
const RIPPLES = [
  [600, 600, 150],
  [470, 640, 110],
  [740, 655, 90],
  [560, 540, 60],
  [650, 500, 36],
] as const;

export function Sewer() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = root.current!;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const tweens: gsap.core.Tween[] = [];
        svg.querySelectorAll("[data-ripple]").forEach((el, i) => {
          tweens.push(gsap.to(el, { x: i % 2 ? -16 : 16, opacity: 0.25, duration: 3 + i * 0.7, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true }));
        });
        tweens.push(gsap.to(svg.querySelectorAll("[data-beam]"), { opacity: 0.55, duration: 4.5, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: 1.4, paused: true }));
        const boat = svg.querySelector("[data-boat]");
        if (boat) {
          tweens.push(gsap.fromTo(boat, { x: -110 }, { x: 110, duration: 26, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true }));
          tweens.push(gsap.to(svg.querySelector("[data-bob]"), { y: 3, rotation: 2, transformOrigin: "50% 100%", duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true }));
        }
        // onToggle fires inside create(), before a `const st` would exist: keep the flag from the callback argument
        let active = false;
        const sync = () => tweens.forEach((t) => void t.paused(document.hidden || !active));
        ScrollTrigger.create({ trigger: svg.parentElement!, start: "top bottom", end: "bottom top", onToggle: (s) => ((active = s.isActive), sync()) });
        document.addEventListener("visibilitychange", sync);
        sync();
        return () => document.removeEventListener("visibilitychange", sync);
      });
    },
    { scope: root },
  );

  return (
    <svg
      ref={root}
      aria-hidden
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="sewer-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--color-lamp)", stopOpacity: 0.16 }} />
          <stop offset="1" style={{ stopColor: "var(--color-lamp)", stopOpacity: 0.02 }} />
        </linearGradient>
      </defs>

      {/* arcos de tijolo: no celular só o do fundo */}
      <g className={`${stroke} stroke-line`} strokeWidth="2">
        {joints.map((d, k) => (
          <path key={k} d={d} strokeWidth="1" className={k === 0 ? "max-md:hidden" : ""} />
        ))}
        <path d={arch(0)} className="max-md:hidden" />
        <path d={arch(1)} className="max-md:hidden" />
        <path d={arch(2)} />
      </g>

      {/* canos ao longo das paredes */}
      <g className={`${stroke} stroke-muted max-md:hidden`} opacity=".22">
        <path d="M30 470L400 392" strokeWidth="18" />
        <path d="M1170 470L800 392" strokeWidth="18" />
        <path d="M30 470L400 392M1170 470L800 392" strokeWidth="1.5" className="stroke-ink" opacity=".5" />
        <path d="M210 420v-10M210 430v10M1000 420v-10M1000 430v10" strokeWidth="3" />
      </g>

      {/* bueiro no teto e feixes de luz */}
      <g className={`${stroke} stroke-muted`} opacity=".55" strokeWidth="2">
        <ellipse cx={CX} cy="92" rx="62" ry="13" />
        <path d="M560 92v0M580 80v24M600 79v26M620 80v24M640 92v0" strokeWidth="1.5" />
      </g>
      <path data-beam d="M545 100H655L790 600H410Z" fill="url(#sewer-beam)" />
      <path data-beam d="M575 100H625L680 560H520Z" fill="url(#sewer-beam)" className="max-md:hidden" />

      {/* canal de água calma */}
      <path d="M130 700L520 450H680L1070 700Z" className="fill-muted stroke-line" opacity=".14" strokeWidth="2" />
      <g className={`${stroke} stroke-lamp`} strokeWidth="2.5" opacity=".5">
        {RIPPLES.map(([x, y, w], i) => (
          <path key={i} data-ripple d={`M${x - w / 2} ${y}q${w / 4} -6 ${w / 2} 0t${w / 2} 0`} className={i > 2 ? "max-md:hidden" : ""} />
        ))}
      </g>

      {/* barquinho de papel */}
      {/* gsap's x/y replace an SVG transform attribute: the placement lives on its own group */}
      <g transform="translate(600 598)">
      <g data-boat>
        <g data-bob>
          <path d="M-22 -4H22L14 8H-14Z" className="fill-cream stroke-muted" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M-2 -4V-22L14 -4Z" className="fill-cream stroke-muted" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </g>
      </g>
    </svg>
  );
}
