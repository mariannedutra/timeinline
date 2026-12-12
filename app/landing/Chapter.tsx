"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { ease, FULL, scrub } from "@/lib/motion";
import { Cursor } from "./Cursor";
import { gsap } from "./gsap";
import { wrap } from "./styles";

// Timeline positions and durations are fractions of the scroll range, not seconds.
// `build` receives a timeline that starts after the window has been dragged into place; its progress callback runs 0 to 1 on that part.
export type Build = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, onProgress: (fn: (p: number) => void) => void) => void | (() => void);

const fmt = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function countTo(tl: gsap.core.Timeline, el: Element, to: number, at: number, d: number) {
  const o = { v: 0 };
  tl.to(o, { v: to, duration: d, ease: "none", onUpdate: () => (el.textContent = fmt.format(o.v)) }, at);
}

// Jelly: skew and squash follow the horizontal speed of the drag, so the window trails the cursor and wobbles when it settles.
function jelly(win: Element, wrapEl: Element, k: number) {
  const rest = () => void gsap.set(win, { skewX: 0, scaleX: 1, scaleY: 1 });
  let last: number | undefined;
  let j = 0;
  const step = () => {
    const x = gsap.getProperty(wrapEl, "x") as number;
    j = j * 0.5 + (x - (last ?? x)) * 0.5;
    last = x;
    if (Math.abs(j) < 0.15) j = 0;
    const v = gsap.utils.clamp(-60, 60, j);
    gsap.set(win, { skewX: -v * 0.25 * k, scaleX: 1 + Math.abs(v) * 0.006 * k, scaleY: 1 - Math.abs(v) * 0.004 * k, transformOrigin: "15% 0%" });
  };
  return { onUpdate: step, onComplete: rest, onReverseComplete: rest };
}

// One clip of the page-as-timeline. Desktop: pinned and scrubbed; a scripted cursor drags the window in from the right edge.
// Mobile: scrubbed, no pin, the window slides in with a smaller jelly. Reduced motion or no JS: everything in its final place.
export function Chapter({
  n,
  h2,
  text,
  summary,
  build,
  children,
}: {
  n: number;
  h2: string;
  text: ReactNode;
  summary: string;
  build: Build;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();
      mm.add({ desktop: `${FULL} and (min-width: 768px)`, mobile: `${FULL} and (max-width: 767px)` }, (c) => {
        const desktop = !!c.conditions?.desktop;
        const box = q("[data-win-wrap]")[0] as HTMLElement;
        const win = q("[data-window]")[0];
        const col = box.parentElement!;
        const lead = desktop ? 0.45 : 0.22; // where the window part of the timeline ends
        let cb: ((p: number) => void) | undefined;
        const tl: gsap.core.Timeline = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: () => cb?.((tl.time() - lead) / 1),
          scrollTrigger: {
            trigger: ref.current,
            start: desktop ? "top top" : "top 75%",
            end: desktop ? "+=110%" : "bottom 60%",
            pin: desktop,
            scrub,
            invalidateOnRefresh: true,
          },
        });

        if (desktop) {
          const cursor = q("[data-cursor]")[0];
          const w = () => col.getBoundingClientRect().width;
          // window starts mostly past the right edge, with its title bar's grab point still on screen
          const from = () => window.innerWidth - col.getBoundingClientRect().left - 0.3 * w();
          const away = () => 0.15 * w() + 48;
          tl.fromTo(cursor, { x: away, y: 150, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.08, ease: ease.out }, 0)
            .set(q("[data-arrow]"), { opacity: 0 }, 0.08)
            .set(q("[data-hand]"), { opacity: 1 }, 0.08)
            .fromTo(box, { x: from }, { x: 0, duration: 0.24, ease: ease.settle, ...jelly(win, box, 1) }, 0.1)
            .set(q("[data-arrow]"), { opacity: 1 }, 0.36)
            .set(q("[data-hand]"), { opacity: 0 }, 0.36)
            .to(cursor, { x: 70, y: 130, opacity: 0, duration: 0.09, ease: ease.out }, 0.36);
        } else {
          tl.fromTo(box, { x: () => window.innerWidth - col.getBoundingClientRect().left }, { x: 0, duration: 0.2, ease: ease.settle, ...jelly(win, box, 0.4) }, 0);
        }

        const inner: gsap.core.Timeline = gsap.timeline({ defaults: { ease: "none" } });
        const cleanup = build(inner, q, (f) => (cb = f));
        inner.set({}, {}, 1); // every chapter build is written for a length of 1
        tl.add(inner, lead);
        return cleanup;
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id={`ch-${n}`} className="min-h-svh overflow-x-clip">
      <div className={`${wrap} grid min-h-svh content-center gap-8 pb-12 pt-16 md:grid-cols-12 md:items-start md:gap-6`}>
        <div className="flex flex-col gap-4 md:col-span-5">
          <p data-cut className="font-mono text-label uppercase tabular-nums text-muted">
            Clip {String(n).padStart(2, "0")} · 00:00:{String(n).padStart(2, "0")}:00
          </p>
          <h2 data-cut className="text-title font-medium">
            {h2}
          </h2>
          {text}
        </div>
        <div className="md:col-span-7">
          <p className="sr-only">{summary}</p>
          <div data-win-wrap className="relative will-change-transform">
            {children}
            <Cursor n={n} />
          </div>
        </div>
      </div>
    </section>
  );
}
