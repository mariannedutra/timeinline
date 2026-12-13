"use client";

import { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { FULL, dur, ease } from "@/lib/motion";
import { gsap } from "./gsap";
import { wrap } from "./styles";

// Slogan em grafite fresco: a tinta escorre das letras com o scroll. Movimento reduzido: pingos já escorridos, parado.
const TEXT = "Every rat has a long tail.";
const LONGEST = TEXT.indexOf("g", TEXT.indexOf("long")); // este pingo vai até o fim da seção
// Pseudo-aleatório determinístico (igual no servidor e no cliente).
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const DROP: Record<number, { w: number; h: number; fall: boolean }> = {};
[...TEXT].forEach((c, i) => {
  if (c === " " || c === ".") return;
  if (i !== LONGEST && rnd(i, 1) > 0.5) return;
  DROP[i] = { w: 3 + Math.round(rnd(i, 2) * 4), h: i === LONGEST ? 140 : 20 + Math.round(rnd(i, 3) * 120), fall: rnd(i, 4) > 0.7 };
});

function Drip({ i }: { i: number }) {
  const { w, h, fall } = DROP[i];
  // `--h` em px; no celular encurta. Pingo (gota) fica colado na ponta; `data-fall` é a gota que se solta.
  return (
    <span
      aria-hidden
      data-drip
      className={`pointer-events-none absolute top-[78%] left-1/2 h-[calc(var(--h)*1px)] max-md:h-[calc(var(--h)*0.55px)] ${i % 2 && i !== LONGEST ? "max-md:hidden" : ""}`}
      style={{ "--h": h, width: w, marginLeft: -w / 2 } as React.CSSProperties}
    >
      <span data-run className="absolute inset-0 origin-top bg-ink" />
      <span data-bead className="absolute bottom-0 left-[-50%] aspect-square w-[200%] rounded-full bg-ink" />
      {fall && <span data-fall className="absolute bottom-0 left-[-30%] aspect-square w-[160%] rounded-full bg-ink opacity-0" />}
    </span>
  );
}

export function Slogan() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const r = root.current!;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const letters = r.querySelectorAll<HTMLElement>("[data-letter]");
        gsap.set(letters, { opacity: 0, y: -8 });
        gsap.to(letters, {
          opacity: 1,
          y: 0,
          duration: dur.base,
          ease: ease.out,
          stagger: 0.05,
          scrollTrigger: { trigger: r, start: "top 60%", once: true },
        });

        const drips = [...r.querySelectorAll<HTMLElement>("[data-drip]")].filter((d) => d.offsetParent);
        // O pingo mais longo vai até o fim da seção, rumo ao fechamento.
        const long = r.querySelector<HTMLElement>("[data-longest] [data-drip]");
        if (long?.offsetParent) gsap.set(long, { height: Math.max(80, r.getBoundingClientRect().bottom - long.getBoundingClientRect().top - 8) });

        const tl = gsap.timeline({
          scrollTrigger: { trigger: r, start: "top 45%", end: "bottom bottom", scrub: true },
        });
        drips.forEach((d, k) => {
          const hgt = d.clientHeight;
          const at = (k % 5) * 0.06;
          const span = 0.35 + rnd(k, 5) * 0.55 - at;
          const run = d.querySelector("[data-run]");
          const bead = d.querySelector("[data-bead]");
          const fall = d.querySelector("[data-fall]");
          const isLong = d === long;
          const len = isLong ? 1 - at : Math.min(span, 0.9 - at);
          tl.fromTo(run, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: len }, at);
          tl.fromTo(bead, { y: -hgt }, { y: 0, ease: "none", duration: len }, at);
          if (fall && !isLong) {
            tl.fromTo(fall, { y: 0, opacity: 1 }, { y: 70 + rnd(k, 6) * 60, opacity: 0, ease: ease.drop, duration: 0.12 }, at + len);
          }
        });
      });
    },
    { scope: root },
  );

  const words = TEXT.split(" ");
  const starts = words.map((_, wi) => words.slice(0, wi).join(" ").length + (wi ? 1 : 0)); // índice de cada palavra no texto
  return (
    <section ref={root} className="relative flex min-h-[90svh] flex-col items-center overflow-x-clip border-t border-line pt-20 md:pt-28">
      <div className={`${wrap} flex justify-center`}>
        <p className="text-center">
          <span className="sr-only">{TEXT}</span>
          <span aria-hidden className="block max-w-[16ch] text-balance font-comic text-display leading-[1.05] tracking-normal">
            {words.map((word, wi) => (
              <Fragment key={wi}>
              <span className="inline-block whitespace-nowrap">
                {[...word].map((c, ci) => {
                  const i = starts[wi] + ci;
                  return (
                    <span
                      key={i}
                      data-letter
                      {...(i === LONGEST ? { "data-longest": "" } : {})}
                      className="relative inline-block text-ink [paint-order:stroke_fill] [-webkit-text-stroke:3px_var(--brand-dark)] [text-shadow:3px_4px_0_var(--color-clip-rose)]"
                    >
                      {c}
                      {DROP[i] && <Drip i={i} />}
                    </span>
                  );
                })}
              </span>
              {/* the space sits between the word boxes: inside an inline-block it collapses */}
              {wi < words.length - 1 && " "}
              </Fragment>
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
