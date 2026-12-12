"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { FULL } from "@/lib/motion";
import { gsap, ScrollTrigger } from "./gsap";

const tones = ["bg-clip-teal", "bg-clip-rose", "bg-clip-mango"] as const;

// Clipes de tamanhos variados e determinísticos (iguais no servidor e no cliente). Posição e tamanho em % da pista (200 vh).
function clips(seed: number) {
  const out: { y: number; len: number; tone: string }[] = [];
  let i = seed;
  for (let y = seed % 6; y < 96; ) {
    i = (Math.imul(i, 1103515245) + 12345) & 0x7fffffff;
    const len = Math.min(4 + ((i >> 8) % 12), 98 - y);
    out.push({ y, len, tone: tones[(i >> 12) % 3] });
    y += len + 2 + ((i >> 4) % 5);
  }
  return out;
}

const trackCls = ["", "hidden border-l border-line md:block", "hidden border-l border-line min-[1280px]:block"];

// Pistas de timeline nas bordas da página, só decoração. Ficam nas margens, fora do conteúdo, e deslizam com o scroll.
function Lane({ side, seed }: { side: "l" | "r"; seed: number }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-y-0 z-0 w-1.5 overflow-hidden md:w-6 min-[1280px]:w-[min(120px,calc((100%-1120px)/2))] ${side === "l" ? "left-0" : "right-0"}`}
    >
      <div data-lane={side} className="flex h-[200%]">
        {trackCls.map((cls, t) => (
          <div key={t} className={`relative flex-1 ${cls}`}>
            {clips(seed + t * 7).map((c, k) => (
              <span key={k} className={`absolute inset-x-px rounded-sm ${c.tone}`} style={{ top: `${c.y}%`, height: `${c.len}%` }}>
                <span className="absolute -bottom-1 left-1/2 hidden size-2 -translate-x-1/2 rotate-45 bg-ink min-[1280px]:block" />
              </span>
            ))}
          </div>
        ))}
      </div>
      <span className="absolute inset-x-0 top-[42%] h-px bg-ink" />
      <span className={`absolute top-[42%] hidden size-2 -translate-y-1/2 rotate-45 bg-ink md:block ${side === "l" ? "right-0" : "left-0"}`} />
    </div>
  );
}

export function EdgeTracks() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(FULL, () => {
        const st = { trigger: document.body, start: "top top", end: () => `+=${ScrollTrigger.maxScroll(window)}`, scrub: 0.5, refreshPriority: -1 };
        gsap.fromTo("[data-lane=l]", { yPercent: 0 }, { yPercent: -50, ease: "none", scrollTrigger: st });
        gsap.fromTo("[data-lane=r]", { yPercent: -50 }, { yPercent: 0, ease: "none", scrollTrigger: { ...st } });
      });
    },
    { scope: root },
  );
  return (
    <div ref={root}>
      <Lane side="l" seed={3} />
      <Lane side="r" seed={11} />
    </div>
  );
}
