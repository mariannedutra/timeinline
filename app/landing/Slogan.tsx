"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Bubble } from "@/components/ui/Bubble";
import { FULL } from "@/lib/motion";
import { hideBubble, popBubble } from "./bubble";
import { gsap, ScrollTrigger } from "./gsap";
import { wrap } from "./styles";

// Slogan em grafite e o rabo do rato que se desenha com o scroll até o fechamento.
// Sem movimento (reduzido): tudo já aparece e o rabo fica inteiro.
export function Slogan() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const r = root.current!;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const bubble = r.querySelector<HTMLElement>("[data-bubble]")!;
        const tail = r.querySelector<SVGPathElement>("[data-tail]")!;
        const len = tail.getTotalLength();
        hideBubble(bubble);
        gsap.set(tail, { strokeDasharray: len, strokeDashoffset: len });
        ScrollTrigger.create({ trigger: r, start: "top 60%", onEnter: () => popBubble(bubble, true) });
        gsap.to(tail, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: r, start: "top 40%", end: "bottom bottom", scrub: true },
        });
        return () => {
          bubble.dataset.on = "1";
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-[90svh] flex-col items-center overflow-x-clip border-t border-line pt-20 md:pt-28">
      <div className={`${wrap} flex justify-center`}>
        <Bubble size="display">Every rat has a long tail.</Bubble>
      </div>
      <svg aria-hidden viewBox="0 0 200 400" preserveAspectRatio="none" className="mt-6 min-h-0 w-40 flex-1 md:w-56">
        <path
          data-tail
          d="M100 0C100 60 30 70 50 140S170 200 130 270S60 330 100 400"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-muted"
        />
      </svg>
    </section>
  );
}
