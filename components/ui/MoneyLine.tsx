"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL, REDUCED } from "@/lib/motion";

export function MoneyLine({
  stage,
  labels = ["Cliente", "Cofre", "Freelancer"],
}: {
  stage: 0 | 1 | 2;
  labels?: [string, string, string];
}) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      const isFirst = first.current;
      first.current = false;
      const fill = root.current!.querySelector<HTMLElement>("[data-fill]")!;
      const dots = gsap.utils.toArray<HTMLElement>("[data-dot]", root.current);
      const reached = (i: number) => (i === 0 ? stage > 0 : i <= stage);
      const mm = gsap.matchMedia();
      mm.add({ full: FULL, reduced: REDUCED }, (ctx) => {
        const full = ctx.conditions?.full && !isFirst;
        const t = !full ? dur.fast : dur.story;
        gsap.to(fill, { scaleX: stage / 2, duration: t, ease: full ? ease.inOut : "none" });
        dots.forEach((d, i) => {
          gsap.to(d, { opacity: reached(i) ? 1 : 0, duration: full ? dur.base : dur.fast, delay: full ? (i / 2) * dur.story : 0 });
        });
        if (full && stage === 2) {
          gsap.fromTo(
            "[data-node='2']",
            { scale: 1.35 },
            { scale: 1, duration: dur.base, ease: ease.snap, delay: dur.story },
          );
        }
      });
    },
    { dependencies: [stage], scope: root },
  );

  return (
    <div ref={root} className="relative px-6 py-4">
      <div aria-hidden className="absolute left-6 right-6 top-[calc(1rem+1.25rem)] h-px bg-line" />
      <div
        aria-hidden
        data-fill
        className="absolute left-6 right-6 top-[calc(1rem+1.25rem)] h-0.5 origin-left bg-signal"
        style={{ transform: "scaleX(0)" }}
      />
      <ol className="relative flex justify-between">
        {labels.map((label, i) => (
          <li key={label} className="flex w-20 flex-col items-center gap-2 text-center">
            <span
              data-node={i}
              className="relative grid size-10 place-items-center rounded-full border border-line bg-surface"
            >
              <span
                data-dot
                aria-hidden
                className="absolute inset-0 grid place-items-center rounded-full bg-signal opacity-0"
              >
                <span className="size-2.5 rounded-full bg-on-signal" />
              </span>
            </span>
            <span className="font-mono text-label uppercase text-ink">{label}</span>
            <span className="sr-only">{(i === 0 ? stage > 0 : i <= stage) ? "concluído" : "pendente"}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
