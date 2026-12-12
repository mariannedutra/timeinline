"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { ease, FULL, scrub, scrubDrag } from "@/lib/motion";
import { hideBubble, popBubble, showBubble } from "./bubble";
import { Cursor } from "./Cursor";
import { gsap } from "./gsap";
import { Street, streetMotion } from "./Street";

// Timeline positions and durations are fractions of the scroll range (the master timeline has length 1), not seconds.
export type Ctx = {
  tl: gsap.core.Timeline;
  q: gsap.utils.SelectorFunc;
  desktop: boolean;
  section: HTMLElement;
  on: (fn: (p: number) => void) => void; // any number of listeners, called with the master progress, 0 to 1
};
export type Build = (c: Ctx) => void | (() => void);

export function countTo(tl: gsap.core.Timeline, el: Element, to: number, at: number, d: number) {
  const o = { v: 0 };
  tl.to(o, { v: to, duration: d, ease: "none", onUpdate: () => (el.textContent = String(Math.round(o.v))) }, at);
}

// The king's bubble pops once the story reaches `at`. Returns the cleanup that leaves it visible again.
export function speak(c: Ctx, at: number) {
  const b = c.q("[data-bubble]")[0] as HTMLElement;
  hideBubble(b);
  c.on((p) => popBubble(b, p > at));
  return () => {
    showBubble(b);
  };
}

// Jelly: skew and squash follow the horizontal speed of the drag, so the window trails the cursor and wobbles when it settles.
function jelly(win: Element, wrapEl: Element) {
  const rest = () => void gsap.set(win, { skewX: 0, scaleX: 1, scaleY: 1 });
  let last: number | undefined;
  let j = 0;
  const step = () => {
    const x = gsap.getProperty(wrapEl, "x") as number;
    j = j * 0.5 + (x - (last ?? x)) * 0.5;
    last = x;
    if (Math.abs(j) < 0.15) j = 0;
    const v = gsap.utils.clamp(-60, 60, j);
    gsap.set(win, { skewX: -v * 0.25, scaleX: 1 + Math.abs(v) * 0.006, scaleY: 1 - Math.abs(v) * 0.004, transformOrigin: "15% 0%" });
  };
  return { onUpdate: step, onComplete: rest, onReverseComplete: rest };
}

// Clip label, title and copy. Each chapter places it in its own layout.
// The clip chip takes the chapter's color (same as its scrubber mark); with `hop` it is where the previous chapter's baton lands.
const CHIPS = ["bg-clip-teal", "bg-clip-rose", "bg-clip-mango", "bg-clip-teal", "bg-clip-rose"];
export function ChapterHead({ n, h2, hop = false, children, className = "" }: { n: number; h2: string; hop?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <p data-cut className="flex items-center gap-2 font-mono text-label uppercase tabular-nums text-muted">
        <span aria-hidden data-hop={hop ? `in-${n}` : undefined} className={`h-3.5 w-6 rounded-sm ${CHIPS[n - 1]}`} />
        Clip {String(n).padStart(2, "0")} · 00:00:{String(n).padStart(2, "0")}:00
      </p>
      <h2 className="text-title font-medium">
        <span className="sr-only">{h2}</span>
        <span aria-hidden>
          {h2.split(" ").map((w, i) => (
            <span key={i} data-word>
              {i ? " " : ""}
              {w}
            </span>
          ))}
        </span>
      </h2>
      {children}
    </div>
  );
}

// A window the scripted cursor drags in (desktop only). Needs `drag` on its Chapter.
export function Draggable({ n, children, className = "" }: { n: number; children: ReactNode; className?: string }) {
  return (
    <div data-win-wrap className={`relative will-change-transform ${className}`}>
      {children}
      <Cursor n={n} />
    </div>
  );
}

// One clip of the page-as-timeline. `pin` is the pin length in screens (desktop and mobile; 0 = no pin).
// Start is "top 80%" (when the text starts entering), end is the pin length. With `drag`, a second trigger runs the cursor and the window:
// it starts at the same place, ends before the pin does, and the drag finishes at 85% of it, leaving the rest as a reading pause.
// Reduced motion or no JS: nothing runs, everything sits in its final place.
export function Chapter({
  n,
  summary,
  build,
  pin = { d: 0, m: 0 },
  drag = false,
  className = "",
  children,
}: {
  n: number;
  summary: string;
  build: Build;
  pin?: { d: number; m: number };
  drag?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const section = ref.current!;
      const mm = gsap.matchMedia();
      mm.add({ desktop: `${FULL} and (min-width: 768px)`, mobile: `${FULL} and (max-width: 767px)` }, (c) => {
        const desktop = !!c.conditions?.desktop;
        const len = desktop ? pin.d : pin.m;
        const vh = () => window.innerHeight;
        const cbs: ((p: number) => void)[] = [];
        const tl: gsap.core.Timeline = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: () => cbs.forEach((f) => f(tl.progress())),
          scrollTrigger: len
            ? { trigger: section, start: "top top", end: () => `+=${len * vh()}`, pin: true, anticipatePin: 1, scrub, invalidateOnRefresh: true }
            : { trigger: section, start: "top 80%", end: "bottom 55%", scrub, invalidateOnRefresh: true },
        });
        const cleanup = build({ tl, q, desktop, section, on: (fn) => void cbs.push(fn) });
        tl.set({}, {}, 1);

        // LT-45 edit point: the cut line between chapters draws itself while the chapter enters, and the page tone
        // (main's --tone, paper <-> surface) shifts over the same stretch. Even chapters sit on surface in the static layout.
        const tone = n % 2 === 0 ? 1 : 0;
        if (tone) gsap.set(section, { backgroundColor: "transparent" });
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: section, start: "top bottom", end: "top 55%", scrub: true } })
          .fromTo(q("[data-edit]"), { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1 }, 0)
          .fromTo(q("[data-edit-dot]"), { scale: 0 }, { scale: 1, duration: 0.3 }, 0);
        if (n > 1)
          gsap.fromTo(
            section.parentElement,
            { "--tone": 1 - tone },
            { "--tone": tone, ease: "none", immediateRender: false, scrollTrigger: { trigger: section, start: "top bottom", end: "top 35%", scrub: true } },
          );

        if (drag && desktop) {
          const box = q("[data-win-wrap]")[0] as HTMLElement;
          const win = q("[data-window]")[0];
          const cursor = q("[data-cursor]")[0];
          const col = box.parentElement!;
          const w = () => col.getBoundingClientRect().width;
          // window starts mostly past the right edge, with its title bar's grab point still on screen
          const from = () => window.innerWidth - col.getBoundingClientRect().left - 0.3 * w();
          const away = () => 0.15 * w() + 48;
          const dt = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: section, start: "top 80%", end: () => `+=${0.8 * vh() + 0.4 * len * vh()}`, scrub: scrubDrag, invalidateOnRefresh: true },
          });
          dt.fromTo(cursor, { x: away, y: 150, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.1, ease: ease.out }, 0)
            .set(q("[data-arrow]"), { opacity: 0 }, 0.1)
            .set(q("[data-hand]"), { opacity: 1 }, 0.1)
            .fromTo(box, { x: from }, { x: 0, duration: 0.75, ease: ease.settle, ...jelly(win, box) }, 0.1)
            .set(q("[data-arrow]"), { opacity: 1 }, 0.85)
            .set(q("[data-hand]"), { opacity: 0 }, 0.85)
            .to(cursor, { x: 70, y: 130, opacity: 0, duration: 0.1, ease: ease.out }, 0.85)
            .set({}, {}, 1);
        }

        // Title words light up in sequence while the heading enters.
        const words = q("[data-word]");
        if (words.length)
          gsap.fromTo(words, { opacity: 0.22 }, { opacity: 1, ease: "none", duration: 1, stagger: 0.5, scrollTrigger: { trigger: words[0].parentElement, start: "top 85%", end: "top 45%", scrub: true } });

        // Pinned chapters move inside their pin-spacer, so scroll math uses it instead of the section.
        const box = len ? section.parentElement! : section;
        const off = streetMotion(section, box);
        // Overlap hand-off (desktop): the content shrinks and dims as the chapter leaves; the section itself is never transformed (pins).
        if (desktop)
          gsap
            .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: box, start: "bottom bottom", end: "bottom top", scrub: true } })
            .to(q("[data-content]"), { scale: 0.94, opacity: 0.55 }, 0)
            .to(q("[data-shade]"), { opacity: matchMedia("(prefers-color-scheme: light)").matches ? 0.08 : 0.35 } /* dark shade on a light page reads as grey smog */, 0);
        return () => (off(), cleanup?.());
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id={`ch-${n}`} className={`relative min-h-svh overflow-x-clip ${n % 2 === 0 ? "bg-surface" : ""} ${className}`}>
      <Street n={n} />
      <span aria-hidden data-edit className="pointer-events-none absolute inset-x-0 top-0 h-px bg-line" />
      <span aria-hidden data-edit-dot className="pointer-events-none absolute -top-1.5 left-5 size-3 bg-ink [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)] md:left-8" />
      <p className="sr-only">{summary}</p>
      <div data-content className="relative">
        {children}
      </div>
      {n > 1 && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full hidden h-20 bg-gradient-to-t from-brand-dark/10 dark:from-brand-dark/40 to-transparent md:block" />}
    </section>
  );
}
