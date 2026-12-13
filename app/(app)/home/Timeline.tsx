"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL } from "@/lib/motion";
import {
  homeClients,
  homeJobs,
  HOME_TODAY,
  HOME_WINDOW,
  STATE_LABEL,
  type ClipColor,
  type HomeJob,
} from "@/lib/home.example";

const DAY = 864e5;
const { days } = HOME_WINDOW;
const dayIdx = (iso: string) => Math.round((Date.parse(iso) - Date.parse(HOME_WINDOW.start)) / DAY);
const pct = (n: number) => `${((n / days) * 100).toFixed(3)}%`;
const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const usd = (c: number) => (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

const fill: Record<ClipColor, string> = { teal: "bg-clip-teal", rose: "bg-clip-rose", mango: "bg-clip-mango" };
const edge: Record<ClipColor, string> = {
  teal: "border-clip-teal",
  rose: "border-clip-rose",
  mango: "border-clip-mango",
};

const chip = "whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-label uppercase";
const pos = (start: string, end: string, lane: number) =>
  ({ "--l": pct(dayIdx(start)), "--w": pct(dayIdx(end) - dayIdx(start) + 1), "--lane": lane }) as CSSProperties;

function Clip({ job, clientName, lane }: { job: HomeJob; clientName: string; lane: number }) {
  // barra de render: só mostra dinheiro guardado ou pago
  const moneyPct = job.state === "paid" ? 100 : Math.min(100, Math.round((job.reservedCents / job.totalCents) * 100));
  return (
    <li
      data-clip
      style={pos(job.start, job.deadline, lane)}
      className="@container w-full md:absolute md:left-[var(--l)] md:top-[calc(var(--lane)*4.5rem+0.5rem)] md:w-[var(--w)] md:min-w-[8.5rem]"
    >
      <Link
        href={`/jobs/${job.id}`}
        className={`relative block min-h-14 overflow-hidden rounded-sm px-3 pb-3 pt-2 text-on-clip transition duration-150 hover:-translate-y-0.5 md:h-16 ${fill[job.color]}`}
      >
        <span className="sr-only">{clientName}: </span>
        <span className="block truncate font-medium">{job.title}</span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className={`${chip} bg-paper text-ink`}>{STATE_LABEL[job.state]}</span>
          <span className="hidden font-mono text-label tabular-nums @[11rem]:inline">{usd(job.totalCents)}</span>
          <span className="truncate font-mono text-label tabular-nums md:hidden">
            {shortDate(job.start)} to {shortDate(job.deadline)}
          </span>
        </span>
        <span className="sr-only">
          . Due {shortDate(job.deadline)}, {usd(job.totalCents)}.
          {moneyPct > 0 && (job.state === "paid" ? " Paid." : " Money reserved.")}
        </span>
        {moneyPct > 0 && (
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-on-clip/40">
            <span className="block h-full bg-gold" style={{ width: `${moneyPct}%` }} />
          </span>
        )}
      </Link>
    </li>
  );
}

function Declined({ job, lane }: { job: HomeJob; lane: number }) {
  const a = job.declinedAddOn!;
  return (
    <li
      data-clip
      data-addon
      style={pos(a.start, a.deadline, lane)}
      className="md:absolute md:left-[var(--l)] md:top-[calc(var(--lane)*4.5rem+1rem)] md:w-[var(--w)] md:min-w-[8.5rem]"
    >
      {/* fio solto: o adicional se descolou do clipe de cima */}
      <span aria-hidden className="absolute -top-2 left-4 hidden h-2 border-l border-dashed border-muted md:block" />
      <Link
        href={`/jobs/${job.id}`}
        className={`block min-h-14 -rotate-1 rounded-sm border border-dashed bg-transparent px-3 py-2 text-ink transition duration-150 hover:-translate-y-0.5 md:h-14 ${edge[job.color]}`}
      >
        <span className="sr-only">Add-on on {job.title}: </span>
        <span className="block truncate font-medium text-muted line-through">{a.title}</span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className={`${chip} border border-risk bg-paper text-risk-ink`}>Refused</span>
          <span className="font-mono text-label tabular-nums text-muted line-through">+{usd(a.cents)}</span>
        </span>
      </Link>
    </li>
  );
}

export function Timeline({ clientId }: { clientId?: string } = {}) {
  const root = useRef<HTMLDivElement>(null);
  const todayIdx = dayIdx(HOME_TODAY);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // só na carga: os clipes entram na pista. Não sugere dinheiro se movendo.
      // No celular a lista é empilhada: nada de `x`, que a empurrava para fora da tela.
      mm.add(`${FULL} and (min-width: 768px)`, () => {
        gsap.from("[data-clip]", { x: -48, opacity: 0, duration: dur.base, ease: ease.out, stagger: 0.08, clearProps: "transform,opacity" });
        gsap.from("[data-addon]", { y: -14, duration: dur.base, ease: ease.out, delay: 0.5, clearProps: "transform" });
      });
      mm.add(`${FULL} and (max-width: 767px)`, () => {
        gsap.from("[data-clip]", { y: 12, opacity: 0, duration: dur.base, ease: ease.out, stagger: 0.06, clearProps: "transform,opacity" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative min-w-0 overflow-x-clip"
      style={{ "--today": (todayIdx + 0.5) / days } as CSSProperties}
    >
      <p className="mb-3 font-mono text-label uppercase text-muted md:hidden">
        Today · {shortDate(HOME_TODAY)}
      </p>

      {/* régua de dias (só no desktop) */}
      <div aria-hidden className="hidden md:grid md:grid-cols-[10rem_1fr]">
        <span />
        <div className="grid" style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}>
          {Array.from({ length: days }, (_, i) => {
            const d = new Date(Date.parse(HOME_WINDOW.start) + i * DAY);
            const today = i === todayIdx;
            return (
              <span
                key={i}
                className={`border-l border-line px-1 py-1 font-mono text-label tabular-nums ${today ? "bg-ink text-paper" : "text-muted"}`}
              >
                {i === 0 ? shortDate(HOME_WINDOW.start) : d.getUTCDate()}
              </span>
            );
          })}
        </div>
      </div>

      {/* playhead: hoje */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 top-8 z-10 hidden w-px bg-ink md:block md:left-[calc(10rem+(100%-10rem)*var(--today))]"
      />

      <ul aria-label="Clients and their jobs">
        {homeClients.filter((c) => !clientId || c.id === clientId).map((c) => {
          const jobs = homeJobs.filter((j) => j.clientId === c.id);
          const addOns = jobs.filter((j) => j.declinedAddOn);
          const lanes = jobs.length + (addOns.length ? 1 : 0);
          return (
            <li key={c.id} className="min-w-0 border-t border-line py-4 md:grid md:grid-cols-[10rem_1fr] md:py-0">
              <h3 className="mb-3 pr-4 md:mb-0 md:py-3">
                <span className="block font-medium">{c.name}</span>
                <span className="block font-mono text-label text-muted">{c.handle}</span>
              </h3>
              <ul
                aria-label={`Jobs for ${c.name}`}
                style={{ "--lanes": lanes } as CSSProperties}
                className="flex min-w-0 flex-col gap-2 md:relative md:block md:h-[calc(var(--lanes)*4.5rem+1rem)] md:border-l md:border-line md:[background-image:linear-gradient(to_right,var(--color-line)_1px,transparent_1px)] md:[background-size:calc(100%/12)_100%]"
              >
                {jobs.map((j, i) => (
                  <Clip key={j.id} job={j} clientName={c.name} lane={i} />
                ))}
                {addOns.map((j) => (
                  <Declined key={`${j.id}-add`} job={j} lane={jobs.length} />
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
