"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL } from "@/lib/motion";
import { Draggable, gsap, InertiaPlugin } from "./gsap";

// Decorative app window. On desktop with a mouse it is draggable, skews with velocity and springs back.
export function AppWindow({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${FULL} and (min-width: 768px) and (hover: hover)`, () => {
        const el = ref.current!;
        const skew = () => gsap.set(el, { skewX: gsap.utils.clamp(-8, 8, InertiaPlugin.getVelocity(el, "x") / -250) });
        const settle = () => gsap.to(el, { skewX: 0, duration: dur.base, ease: ease.snap });
        Draggable.create(el, {
          type: "x,y",
          inertia: true,
          bounds: el.closest("section"),
          onDrag: skew,
          onThrowUpdate: skew,
          onThrowComplete: settle,
          onRelease: settle,
        });
      });
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden
      className={`relative overflow-hidden rounded-lg border border-line bg-surface md:cursor-grab md:active:cursor-grabbing ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-line px-3 py-2">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
        </span>
        <span className="font-mono text-label uppercase text-muted">{title}</span>
      </div>
      {children}
    </div>
  );
}
