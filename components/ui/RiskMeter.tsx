"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Light } from "@/lib/contract";
import { RULES } from "@/lib/contract";
import { dur, ease, FULL } from "@/lib/motion";
import { Signal } from "./Signal";

const level = { green: "ok", yellow: "warn", red: "risk" } as const;
const head = {
  green: ["Steady token.", "Safe to hold for this deadline."],
  yellow: ["Watch this one.", "Bigger margin locked to cover the swings."],
  red: ["Too shaky for the vault.", "Pay in a steadier token or in USDC."],
} as const;
const stroke = { green: "stroke-ok", yellow: "stroke-warn", red: "stroke-risk" } as const;
const SCALE = 0.6; // needle full-scale: 50% limit sits at 5/6 of the arc
const pct = (d: string) => `${(Number(d) * 100).toFixed(2)}%`;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const bad = "text-risk-ink";

export function RiskMeter({
  token,
  marginDec,
  deviationDec,
  liquidityUsd,
  light,
  asOf,
  comparedWith = "jupiter",
  sample = false,
  reasons = [],
}: {
  token: string;
  marginDec: string;
  deviationDec: string;
  liquidityUsd: number;
  light: Light;
  asOf: string;
  comparedWith?: "jupiter" | "pool";
  /** true = números de exemplo, não uma cotação real. */
  sample?: boolean;
  /** Motivos da prova de preço; aparecem quando o token é recusado. */
  reasons?: string[];
}) {
  const root = useRef<HTMLDivElement>(null);
  // margem zero = histórico insuficiente (a regra nunca dá menos de 5%): ponteiro no fim da escala, sem inventar número
  const noMargin = !(Number(marginDec) > 0);
  const frac = noMargin ? 1 : Math.min(Number(marginDec) / SCALE, 1);
  const [title, line] = head[light];
  const limit = Number(RULES.marginMax) / SCALE;
  const a = (f: number) => Math.PI * (1 - f);
  const lx = (f: number, r: number) => 100 + r * Math.cos(a(f));
  const ly = (f: number, r: number) => 100 - r * Math.sin(a(f));

  // O ponteiro gira pelo atributo `rotate(graus 100 100)`: com CSS/svgOrigin o pivô saía do centro do SVG.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const needle = root.current!.querySelector("[data-needle]")!;
        const arc = root.current!.querySelector("[data-arc]")!;
        const at = { f: 0, arc: 0 };
        const draw = () => {
          needle.setAttribute("transform", `rotate(${-90 + 180 * at.f} 100 100)`);
          arc.setAttribute("stroke-dashoffset", String(1 - at.arc));
          arc.setAttribute("opacity", at.arc > 0.005 ? "1" : "0"); // ponta redonda não aparece no zero
        };
        draw();
        const tl = gsap
          .timeline({ paused: true, onUpdate: draw })
          .to(at, { f: frac, duration: dur.slow * 2, ease: ease.settle }, 0)
          .to(at, { arc: frac, duration: dur.slow * 2, ease: ease.out }, 0);
        const io = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          tl.play();
        });
        io.observe(root.current!);
        return () => {
          io.disconnect();
          at.f = at.arc = frac;
          draw();
        };
      });
      return () => mm.revert();
    },
    { dependencies: [frac], scope: root },
  );

  const when = asOf.slice(0, 16).replace("T", " ") + " UTC";
  const facts: [string, string, boolean][] = [
    ["Margin", noMargin ? "No history" : pct(marginDec), noMargin || Number(marginDec) > Number(RULES.marginMax)],
    [`Price vs ${comparedWith === "pool" ? "pool" : "Jupiter"}`, pct(deviationDec), Number(deviationDec) > Number(RULES.deviationMax)],
    ["Pool liquidity", usd.format(liquidityUsd), liquidityUsd < RULES.liquidityMinUsd],
  ];

  return (
    <div ref={root} className="grid gap-6 rounded-lg border border-line bg-surface p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:p-10">
      <div>
        <svg
          viewBox="0 0 200 118"
          role="img"
          aria-label={`${token} risk meter: margin ${noMargin ? "unknown" : pct(marginDec)} of a ${pct(RULES.marginMax)} limit. ${title}`}
          className="mx-auto w-full max-w-sm"
        >
          <path d="M20 100A80 80 0 0 1 180 100" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-line" />
          <path data-arc pathLength={1} d="M20 100A80 80 0 0 1 180 100" fill="none" strokeWidth="14" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - frac} className={stroke[light]} />
          <line x1={lx(limit, 66)} y1={ly(limit, 66)} x2={lx(limit, 94)} y2={ly(limit, 94)} strokeWidth="2.5" className="stroke-ink" />
          <text x={lx(limit, 104)} y={ly(limit, 104)} fontSize="7" className="fill-muted font-mono" textAnchor="middle">
            50%
          </text>
          <text x="20" y="116" fontSize="7" textAnchor="middle" className="fill-muted font-mono">0</text>
          <g data-needle transform={`rotate(${-90 + 180 * frac} 100 100)`}>
            <path d="M97 100L100 34L103 100Z" className="fill-ink" />
          </g>
          <circle cx="100" cy="100" r="7" className="fill-ink" />
          <circle cx="100" cy="100" r="2.5" className="fill-surface" />
        </svg>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-title uppercase">{token}</span>
          <Signal level={level[light]} />
          {sample && <span className="rounded-full border border-line px-2 py-0.5 font-mono text-label uppercase text-muted">Sample</span>}
        </div>
        <div>
          <p className="text-title font-medium">{title}</p>
          <p className="text-body text-muted">{line}</p>
          {light === "red" && reasons.length > 0 && (
            <ul className={`mt-2 list-disc pl-5 text-body font-medium ${bad}`}>{reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          )}
        </div>
        <dl className="grid gap-2">
          {facts.map(([k, v, flag]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
              <dt className="text-small text-ink">{k}</dt>
              <dd className={`font-mono text-title tabular-nums ${flag ? bad : "text-ink"}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-label text-ink">
          Prices: mainnet, read only. As of <span className="font-mono">{when}</span>.{" "}
          <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            Data by CoinGecko
          </a>
        </p>
      </div>
    </div>
  );
}
