"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL } from "@/lib/motion";

const sizes = {
  hero: "text-money",
  lg: "text-display",
  md: "text-title",
} as const;
const tones = { default: "text-ink", signal: "text-signal-ink", muted: "text-muted" } as const;

const fmt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function Money({
  value,
  currency = "USD",
  size,
  tone = "default",
}: {
  value: number;
  currency?: "USD" | (string & {});
  size: keyof typeof sizes;
  tone?: keyof typeof tones;
}) {
  const num = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);

  useGSAP(
    () => {
      const from = prev.current;
      prev.current = value;
      if (from === value) return;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const o = { v: from };
        gsap.to(o, {
          v: value,
          duration: dur.slow,
          ease: ease.out,
          onUpdate: () => {
            if (num.current) num.current.textContent = fmt.format(o.v);
          },
          onComplete: () => {
            if (num.current) num.current.textContent = fmt.format(value);
          },
        });
      });
      return () => mm.revert();
    },
    { dependencies: [value] },
  );

  const usd = currency === "USD";
  return (
    <span
      className={`inline-flex items-baseline gap-[0.2em] font-mono tabular-nums ${sizes[size]} ${tones[tone]}`}
    >
      {usd && <span className="text-[0.4em]">US$</span>}
      <span ref={num} aria-live="polite">
        {fmt.format(value)}
      </span>
      {!usd && <span className="text-[0.4em]">{currency}</span>}
    </span>
  );
}
