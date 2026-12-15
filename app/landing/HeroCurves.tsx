"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { FULL } from "@/lib/motion";
import { gsap } from "./gsap";
import { Cursor } from "./Cursor";

// Animation-curve motif (a video editor's graph editor): a few eased bezier curves with diamond keyframes.
// Decoration only. Lives in the empty zone behind the mascot, never under text. Static markup is the reduced-motion state.
const W = 720;
const H = 460;
const curves = [
  { tone: "teal", xs: [60, 150, 300, 470, 700], ys: [330, 190, 300, 140, 230] },
  { tone: "rose", xs: [90, 190, 310, 500, 650], ys: [130, 250, 100, 240, 160] },
  {
    tone: "mango",
    xs: [30, 120, 330, 440, 560],
    ys: [400, 340, 400, 310, 360],
  },
] as const;
const stroke = {
  teal: "stroke-clip-teal",
  rose: "stroke-clip-rose",
  mango: "stroke-clip-mango",
} as const;

type Pt = { x: number; base: number; w: number };
const mk = (): Pt[][] =>
  curves.map((c) => c.xs.map((x, i) => ({ x, base: c.ys[i], w: 0 })));
// Flat-tangent beziers between keyframes: the "ease wave" look of a graph editor.
const pathOf = (p: Pt[]) =>
  p.reduce((d, q, i) => {
    if (!i) return `M${q.x} ${q.base + q.w}`;
    const a = p[i - 1];
    const dx = (q.x - a.x) * 0.45;
    return `${d}C${a.x + dx} ${a.base + a.w} ${q.x - dx} ${q.base + q.w} ${q.x} ${q.base + q.w}`;
  }, "");

export function HeroCurves() {
  const root = useRef<HTMLDivElement>(null);
  const init = mk();

  useGSAP(
    () => {
      const el = root.current!;
      const svg = el.querySelector<SVGSVGElement>("svg")!;
      const cur = el.querySelector<HTMLElement>("[data-cursor]")!;
      const arrow = cur.querySelector<SVGPathElement>("[data-arrow]")!;
      const hand = cur.querySelector<SVGPathElement>("[data-hand]")!;
      const paths = [...el.querySelectorAll<SVGPathElement>("[data-curve]")];
      const keys = curves.map((_, c) => [
        ...el.querySelectorAll<SVGGElement>(`[data-key="${c}"]`),
      ]);
      gsap.matchMedia().add(FULL, () => {
        const pts = mk();
        const st = { a: 0, fx: 0, fy: 0, c: 0, k: 0 };
        const at = (c: number, k: number) => ({
          x: pts[c][k].x,
          y: pts[c][k].base + pts[c][k].w,
        });

        const render = () => {
          pts.forEach((p, c) => {
            paths[c].setAttribute("d", pathOf(p));
            p.forEach((q, k) =>
              keys[c][k].setAttribute(
                "transform",
                `translate(${q.x} ${q.base + q.w})`,
              ),
            );
          });
          // Cursor follows the grabbed keyframe: svg units to px inside the zone.
          const h = at(st.c, st.k);
          const m = svg.getScreenCTM();
          if (!m) return;
          const z = el.getBoundingClientRect();
          const sx = (x: number, y: number) => ({
            x: m.a * x + m.e - z.left,
            y: m.d * y + m.f - z.top,
          });
          const p = sx(
            st.fx + (h.x - st.fx) * st.a,
            st.fy + (h.y - st.fy) * st.a,
          );
          gsap.set(cur, { x: p.x - 4, y: p.y - 3 });
        };

        // Idle: each keyframe breathes on its own, slowly. Offsets sit apart from the drag base so the two never fight.
        const tweens: gsap.core.Animation[] = [];
        pts.flat().forEach((q, i) =>
          tweens.push(
            gsap.to(q, {
              w: (i % 2 ? 1 : -1) * (10 + (i % 4) * 4),
              duration: 3.5 + (i % 5) * 0.9,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              delay: -i * 0.7,
            }),
          ),
        );

        // The scripted cursor grabs one keyframe, drags it, lets go, rests, picks the next.
        const targets: [number, number, number][] = [
          [0, 3, 70],
          [2, 1, -60],
          [1, 3, 60],
          [0, 1, 50],
          [2, 3, -70],
        ]; // keyframes on the visible sides of the mascot
        const master = gsap.timeline({ repeat: -1 });
        targets.forEach(([c, k, d]) => {
          const q = pts[c][k];
          const home = q.base;
          master
            .call(() => {
              Object.assign(st, {
                c,
                k,
                a: 0,
                fx: q.x + 150,
                fy: q.base + q.w - 100,
              });
              gsap.set(arrow, { opacity: 1 });
              gsap.set(hand, { opacity: 0 });
            })
            .to(cur, { opacity: 1, duration: 0.3 })
            .to(st, { a: 1, duration: 1.4, ease: "power2.inOut" }, "<")
            .call(
              () => (
                gsap.set(arrow, { opacity: 0 }),
                gsap.set(hand, { opacity: 1 })
              ),
            )
            .to(
              q,
              { base: home + d, duration: 1.3, ease: "power2.inOut" },
              "+=0.15",
            )
            .call(
              () => (
                gsap.set(arrow, { opacity: 1 }),
                gsap.set(hand, { opacity: 0 })
              ),
              [],
              "+=0.3",
            )
            .to(cur, { opacity: 0, duration: 0.4 })
            .to(q, { base: home, duration: 2.5, ease: "sine.inOut" }, "+=1.2")
            .set({}, {}, "+=1.5");
        });

        gsap.ticker.add(render);
        render();

        // Pause when off-screen or the tab is hidden, like the rest of the hero.
        const all = [...tweens, master];
        let inView = true;
        const sync = () => {
          const on = inView && !document.hidden;
          all.forEach((a) => a.paused(!on));
          if (on) gsap.ticker.add(render);
          else gsap.ticker.remove(render);
        };
        const io = new IntersectionObserver(
          ([e]) => ((inView = e.isIntersecting), sync()),
        );
        io.observe(el);
        document.addEventListener("visibilitychange", sync);
        return () => {
          io.disconnect();
          document.removeEventListener("visibilitychange", sync);
          gsap.ticker.remove(render);
          gsap.set(cur, { opacity: 0 });
        };
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none absolute bottom-[-2.5rem] left-1/2 top-[7.5rem] z-0 w-screen -translate-x-1/2 md:left-0 md:w-[50vw] md:translate-x-0"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="size-full [mask-image:linear-gradient(to_right,transparent,black_12%)] md:[mask-image:linear-gradient(to_right,transparent,black_12%)]"
      >
        {curves.map((c, i) => (
          <g
            key={c.tone}
            className={`${stroke[c.tone]} opacity-60`}
            fill="none"
            strokeWidth="1.5"
          >
            <path
              data-curve
              d={pathOf(init[i])}
              vectorEffect="non-scaling-stroke"
            />
            {init[i].map((q, k) => (
              <g key={k} data-key={i} transform={`translate(${q.x} ${q.base})`}>
                <rect
                  x="-5"
                  y="-5"
                  width="10"
                  height="10"
                  transform="rotate(45)"
                  className="fill-paper"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            ))}
          </g>
        ))}
      </svg>
      <Cursor n={2} className="left-0 top-0" />
    </div>
  );
}
