"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { FULL } from "@/lib/motion";
import { gsap, ScrollTrigger } from "./gsap";

// LT-45 hand-off: one fixed chip that carries an element from the end of a chapter to the start of the next.
// Technique: while the next chapter's top travels from the bottom of the screen to 35%, the chip is glued to the live
// rects of anchor A (chapter N, `data-hop="out-N"`) and anchor B (chapter N+1, `data-hop="in-N+1"`) and blends between them
// by scroll progress. Live rects make pins, pin-spacers and parallax irrelevant. A is hidden once the chip leaves it, B is
// hidden until the chip lands on it. Colors come from the tokens (computed from the :root custom properties).
type Hop = { late?: boolean; ky?: number; kx?: number; desktop?: boolean }; // late: end the flight when the next hop starts instead of at 35%; ky: >1 makes the chip reach the target height sooner; desktop: no flight on mobile (its path would cross text)
type Look = { sel: string; bg: string; bd: string; bw: number; r: number; rot?: number; text?: string; fg?: string; fs?: number };
// r: 0 = square corners, 1 = pill (fraction of half the short side).
const HOPS: [Look, Look, Hop?][] = [
  [
    { sel: "out-1", bg: "clear", bd: "ink", bw: 3, r: 0, rot: -6, text: "DEAL", fg: "ink", fs: 28 },
    { sel: "in-2", bg: "gold", bd: "brand-dark", bw: 3, r: 1 },
  ],
  [
    { sel: "out-2", bg: "cream", bd: "cream", bw: 0, r: 0.3 },
    { sel: "in-3", bg: "clip-mango", bd: "clip-mango", bw: 0, r: 0.57 },
    { desktop: true },
  ],
  [
    { sel: "out-3", bg: "clip-teal", bd: "clip-teal", bw: 0, r: 0.14, text: "CLIP SELECTION", fg: "on-clip", fs: 12 },
    { sel: "in-4", bg: "clip-rose", bd: "clip-rose", bw: 0, r: 0.14, text: "ADD-ON", fg: "on-clip", fs: 12 },
    { late: true }, // the add-on row sits low in chapter 4: wait until it is on screen
  ],
  [
    { sel: "out-4", bg: "clip-teal", bd: "clip-teal", bw: 0, r: 0.14, text: "CUT 1", fg: "on-clip", fs: 12 },
    { sel: "in-5", bg: "clip-rose", bd: "clip-rose", bw: 0, r: 0.57 },
  ],
  [
    { sel: "out-5", bg: "clear", bd: "gold-ink", bw: 4, r: 0, rot: -8, text: "PAID", fg: "gold-ink", fs: 28 },
    { sel: "in-6", bg: "ink", bd: "ink", bw: 0, r: 0.36, text: "Send a proposal", fg: "paper", fs: 16 },
    { ky: 1.8, desktop: true },
  ],
];

const hop = (s: string) => document.querySelector<HTMLElement | SVGElement>(`[data-hop="${s}"]`);
const smooth = (p: number) => p * p * (3 - 2 * p);
const mix = gsap.utils.interpolate;
// gsap's interpolate() treats hex strings as text, so blend colors by channel.
const blend = (a: string, b: string, t: number) => {
  // splitColor gives [r,g,b] for opaque colors, [r,g,b,a] only for rgba: default alpha to 1
  const [x, y] = [a, b].map((c) => [...gsap.utils.splitColor(c), 1].slice(0, 4) as number[]);
  const [r, g, bl, al] = x.map((v, i) => v + (y[i] - v) * t);
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(bl)},${al.toFixed(3)})`;
};
const clamp01 = gsap.utils.clamp(0, 1);

function rect(el: Element) {
  const r = el.getBoundingClientRect();
  const h = el as HTMLElement;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: h.offsetWidth || r.width, h: h.offsetHeight || r.height };
}
// Top of a chapter on the page (its pin-spacer when pinned), same measure as the scrubber.
const pageTop = (el: HTMLElement) => (el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el).getBoundingClientRect().top + scrollY;
const show = (el: Element, on: boolean) => ((el as HTMLElement).style.visibility = on ? "" : "hidden");

export function Baton() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: `${FULL} and (min-width: 768px)`, mobile: `${FULL} and (max-width: 767px)` }, (c) => {
        const wide = !!c.conditions?.desktop;
        const el = root.current!;
        const [l0, l1] = Array.from(el.children) as HTMLElement[];
        const css = getComputedStyle(document.documentElement);
        const tok = (n: string) => css.getPropertyValue(`--color-${n}`).trim();
        const clear = (c: string) => {
          const [r, g, b] = gsap.utils.splitColor(c);
          return `rgba(${r},${g},${b},0)`;
        };
        const kills: (() => void)[] = [];

        HOPS.forEach(([from, to, opt], i) => {
          const A = hop(from.sel);
          const B = hop(to.sel);
          const trigger = document.getElementById(i < 4 ? `ch-${i + 2}` : "close");
          const ky = opt?.ky ?? 1;
          const kx = opt?.kx ?? 1;
          if (!A || !B || !trigger || (opt?.desktop && !wide)) return;
          const bgA = from.bg === "clear" ? clear(tok(to.bg)) : tok(from.bg);
          const bgB = to.bg === "clear" ? clear(tok(from.bg)) : tok(to.bg);
          let state = -1; // -1 unset, 0 before, 1 flying, 2 landed

          const draw = (p: number) => {
            const s = p <= 0 ? 0 : p >= 1 ? 2 : 1;
            if (s !== state) {
              state = s;
              show(A, s === 0);
              show(B, s === 2);
              gsap.set(el, { autoAlpha: s === 1 ? 1 : 0 });
              if (s === 1) {
                Object.assign(l0.style, { color: tok(from.fg ?? "ink"), fontSize: `${from.fs ?? 12}px` });
                Object.assign(l1.style, { color: tok(to.fg ?? "ink"), fontSize: `${to.fs ?? 12}px` });
                l0.textContent = from.text ?? "";
                l1.textContent = to.text ?? "";
              }
            }
            if (s !== 1) return;
            const e = smooth(p);
            const ec = clamp01((e - 0.45) / 0.1); // colors swap in a narrow band: teal and rose blended read as gold (money)
            const ey = smooth(clamp01(p * ky));
            const a = rect(A);
            const b = rect(B);
            const w = mix(a.w, b.w, e);
            const h = mix(a.h, b.h, e);
            gsap.set(el, {
              x: mix(a.x, b.x, smooth(clamp01(p * kx))) - w / 2,
              y: mix(a.y, b.y, ey) - h / 2,
              width: w,
              height: h,
              rotation: mix(from.rot ?? 0, to.rot ?? 0, e),
              backgroundColor: blend(bgA, bgB, from.bg === "clear" || to.bg === "clear" ? e : ec),
              borderColor: blend(tok(from.bd), tok(to.bd), e),
              borderWidth: mix(from.bw, to.bw, e),
              borderRadius: (mix(from.r, to.r, e) * Math.min(w, h)) / 2,
              transformOrigin: "50% 50%",
            });
            l0.style.opacity = String(clamp01(1 - e / 0.35));
            l1.style.opacity = String(clamp01((e - 0.65) / 0.35));
          };

          const st = ScrollTrigger.create({
            trigger,
            start: "top bottom",
            end: opt?.late ? () => pageTop(document.getElementById(`ch-${i + 3}`)!) - innerHeight : "top 35%",
            refreshPriority: -1, // after the chapter pins have added their spacing
            onUpdate: (self) => draw(self.progress),
            onRefresh: (self) => draw(self.progress),
          });
          draw(st.progress);
          kills.push(() => {
            st.kill();
            show(A, true);
            show(B, true);
          });
        });
        return () => {
          kills.forEach((k) => k());
          gsap.set(el, { autoAlpha: 0 });
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="pointer-events-none invisible fixed left-0 top-0 z-30 overflow-hidden border-solid opacity-0">
      <span className="absolute inset-0 flex items-center justify-center whitespace-nowrap font-mono" />
      <span className="absolute inset-0 flex items-center justify-center whitespace-nowrap font-mono" />
    </div>
  );
}
