"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { FULL, scrub } from "@/lib/motion";
import { gsap } from "./gsap";
import { wrap } from "./styles";

// Timeline positions and durations are fractions of the scroll range (0 to 1), not seconds.
export type Build = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, onProgress: (fn: (p: number) => void) => void) => void | (() => void);

const fmt = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function countTo(tl: gsap.core.Timeline, el: Element, to: number, at: number, d: number) {
  const o = { v: 0 };
  tl.to(o, { v: to, duration: d, ease: "none", onUpdate: () => (el.textContent = fmt.format(o.v)) }, at);
}

// One clip of the page-as-timeline. Desktop: pinned for one extra screen and scrubbed. Mobile: scrubbed, no pin.
// Reduced motion or no JS: nothing is hidden, content shows in its final state.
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
        let cb: ((p: number) => void) | undefined;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ref.current,
            start: desktop ? "top top" : "top 75%",
            end: desktop ? "+=100%" : "bottom 60%",
            pin: desktop,
            scrub,
            onUpdate: (s) => cb?.(s.progress),
          },
        });
        return build(tl, q, (f) => (cb = f));
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id={`ch-${n}`} className="min-h-svh">
      <div className={`${wrap} grid min-h-svh content-center gap-8 pb-12 pt-16 md:grid-cols-12 md:items-center md:gap-6`}>
        <div className="flex flex-col gap-4 md:col-span-5">
          <p className="font-mono text-label uppercase tabular-nums text-muted">
            Clip {String(n).padStart(2, "0")} · 00:00:{String(n).padStart(2, "0")}:00
          </p>
          <h2 className="text-title font-medium">{h2}</h2>
          {text}
        </div>
        <div className="md:col-span-7">
          <p className="sr-only">{summary}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
