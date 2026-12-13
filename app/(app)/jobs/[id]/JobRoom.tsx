"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/Button";
import { ClientCard } from "@/components/ui/ClientCard";
import { Mascot, type MascotState } from "@/components/ui/Mascot";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { RiskMeter } from "@/components/ui/RiskMeter";
import { Vault } from "@/components/ui/Vault";
import { feeCents, type Role, type StageStatus } from "@/lib/contract";
import { exampleJobView } from "@/lib/contract.example";
import { homeEditor, type HomeClient, type HomeJob } from "@/lib/home.example";
import { contractedCents, initialJob, itemsTotal, jobReducer, type JobAction, type JobState } from "@/lib/job.example";
import { dur, ease, FULL } from "@/lib/motion";
import { AddOnCard, AddOnClip } from "./AddOn";
import { Review } from "./Review";
import { card, chip, day, h2, usd } from "./shared";

// shortcut: estados de dinheiro virão do servidor (LT-13/LT-16)
const WAITING = "Waiting for devnet confirmation";

/** Passo da linha do tempo; `money` = só o servidor move (nunca um botão desta tela). */
const STEPS = [
  { label: "Draft" },
  { label: "Sent" },
  { label: "Accepted" },
  { label: "Deposit", money: true },
  { label: "Editing" },
  { label: "Preview" },
  { label: "Approved" },
  { label: "Release", money: true },
] as const;
/** Índice do passo em que a etapa está agora. */
const NOW: Partial<Record<StageStatus, number>> = {
  draft: 0,
  sent: 1,
  accepted: 3,
  in_production: 4,
  revision_requested: 4,
  preview_sent: 5,
  approved: 7,
};

function Timeline({ s }: { s: JobState }) {
  const now = NOW[s.status] ?? 0;
  return (
    <ol aria-label="Stages" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {STEPS.map((st, i) => {
        const done = i < now;
        const cur = i === now;
        const money = "money" in st;
        const text = cur ? (money ? "Waiting for devnet" : s.status === "revision_requested" ? "Revision requested" : "Now") : done ? (money ? "Assumed (sample)" : "Done") : "";
        return (
          <li
            key={st.label}
            data-enter
            aria-current={cur ? "step" : undefined}
            className={`min-h-16 min-w-0 rounded-sm px-3 py-2 ${done || cur ? "bg-clip-teal text-on-clip" : "border border-dashed border-line text-muted"} ${cur ? "outline outline-2 outline-offset-2 outline-ink" : ""}`}
          >
            <span className="block truncate font-medium">{st.label}</span>
            {text && <span className={`${chip} mt-1 inline-block bg-paper text-ink`}>{text}</span>}
            {!text && <span className="sr-only">Upcoming</span>}
          </li>
        );
      })}
    </ol>
  );
}

function Scope({ s }: { s: JobState }) {
  return (
    <section data-enter aria-labelledby="scope" className={card}>
      <h2 id="scope" className={h2}>Scope</h2>
      <ul className="mt-3 divide-y divide-line">
        {s.items.map((i) => (
          <li key={i.label} className="flex justify-between gap-3 py-2">
            <span>{i.quantity} × {i.label}</span>
            <span className="font-mono tabular-nums">{usd(i.quantity * i.unitCents)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between gap-3 font-medium">
        <span>Total</span>
        <span className="font-mono tabular-nums">{usd(itemsTotal(s.items))}</span>
      </p>
      <p className="mt-2 text-muted">
        Due {day(s.deadline)} · {s.revisionLimit} revision round{s.revisionLimit === 1 ? "" : "s"}
      </p>
    </section>
  );
}

function Waiting({ children }: { children: ReactNode }) {
  return <p className="text-muted">{children}</p>;
}

function MoneyWait({ label }: { label: string }) {
  return (
    <div className="mt-4">
      <Button disabled aria-describedby="money-wait">{label}</Button>
      <p id="money-wait" className="mt-2 text-small text-muted">{WAITING}. Only the server confirms money.</p>
    </div>
  );
}

function Share({ s, role, send }: { s: JobState; role: Role; send: (a: JobAction) => void }) {
  const [copied, setCopied] = useState(false);
  const pop = useRef<HTMLParagraphElement>(null);
  const path = `/jobs/${s.jobId}?as=client`;

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(t);
  }, [copied]);
  useGSAP(
    () => {
      if (!copied) return;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => void gsap.from(pop.current, { y: 8, opacity: 0, duration: dur.base, ease: ease.snap }));
      return () => mm.revert();
    },
    { dependencies: [copied] },
  );

  if (role !== "editor" || (s.status !== "draft" && s.status !== "sent")) return null;
  const copy = () => {
    navigator.clipboard?.writeText(`${window.location.origin}${path}`).catch(() => {});
    send({ type: "share" });
    setCopied(true);
  };
  return (
    <div className="mt-4">
      <Button onClick={copy}>{s.status === "draft" ? "Share with client" : "Copy link again"}</Button>
      {s.status === "sent" && (
        <p className="mt-3 break-all text-small text-muted">
          Client link: <Link href={path} className="underline">{path}</Link>
        </p>
      )}
      <p ref={pop} role="status" className="mt-2 min-h-6 text-small text-ink">{copied ? "Link copied. Send it to your client." : ""}</p>
    </div>
  );
}

function Actions({ s, role, send }: { s: JobState; role: Role; send: (a: JobAction) => void }) {
  const editor = role === "editor";
  switch (s.status) {
    case "draft":
      return editor ? <Waiting>Your proposal is a draft. Share it and the client can accept the scope.</Waiting> : <Waiting>The editor has not shared this proposal yet.</Waiting>;
    case "sent":
      return editor ? (
        <Waiting>Sent. Waiting for the client to accept the scope.</Waiting>
      ) : (
        <div>
          <Waiting>Check the scope above. Accepting freezes the terms: nothing moves until the deposit is confirmed.</Waiting>
          <Button className="mt-4" onClick={() => send({ type: "accept" })}>Accept scope</Button>
        </div>
      );
    case "accepted":
      return (
        <div>
          <Waiting>{editor ? "Scope accepted. Editing starts once the client's deposit is confirmed." : "Scope accepted. Next you reserve the payment in the vault."}</Waiting>
          <MoneyWait label={editor ? "Deposit pending" : "Reserve payment"} />
          {/* shortcut: simula o depósito confirmado para a demo seguir; sai quando a LT-13 chegar */}
          {editor && (
            <Button variant="ghost" className="mt-4" onClick={() => send({ type: "startProduction" })}>
              Sample: skip to editing
            </Button>
          )}
        </div>
      );
    case "approved":
      return (
        <div>
          <Waiting>Approved. The release comes next.</Waiting>
          <MoneyWait label={editor ? "Release pending" : "Release in progress"} />
        </div>
      );
    default:
      return null;
  }
}

function Log({ s }: { s: JobState }) {
  const list = useRef<HTMLOListElement>(null);
  const seen = useRef(s.log.length);
  useGSAP(
    () => {
      const fresh = s.log.length > seen.current;
      seen.current = s.log.length;
      if (!fresh) return;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => void gsap.from(list.current!.firstElementChild, { y: -10, opacity: 0, duration: dur.base, ease: ease.out, clearProps: "transform,opacity" }));
      return () => mm.revert();
    },
    { dependencies: [s.log.length], scope: list },
  );
  return (
    <section data-enter aria-labelledby="activity" className={card}>
      <h2 id="activity" className={h2}>Activity</h2>
      {s.log.length === 0 && <p className="mt-3 text-muted">Nothing yet. Every step shows up here.</p>}
      <ol ref={list} className="mt-3 divide-y divide-line">
        {s.log.map((e) => (
          <li key={e.id} className="py-2">
            <span className="font-mono text-label uppercase text-muted">{e.actor === "editor" ? "Editor" : "Client"}</span>
            <span className="block">{e.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const proof = exampleJobView.stages[0].priceProof!;

export function JobRoom({ job, client }: { job: HomeJob; client: HomeClient }) {
  const role: Role = useSearchParams().get("as") === "client" ? "client" : "editor";
  const [s, dispatch] = useReducer(jobReducer, job, initialJob);
  const [mood, setMood] = useState<MascotState>("idle");
  const root = useRef<HTMLDivElement>(null);
  const send = (a: JobAction) => {
    dispatch(a);
    if (a.type === "approve") setMood("guarding");
    if (a.type === "declineAddOn") setMood("refusing");
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => void gsap.from("[data-enter]", { y: 14, opacity: 0, duration: dur.base, ease: ease.out, stagger: 0.07, clearProps: "transform,opacity" }));
      return () => mm.revert();
    },
    { scope: root },
  );

  const seg = (r: Role, label: string) => (
    <Link
      href={r === "client" ? "?as=client" : "?"}
      replace
      scroll={false}
      aria-current={role === r ? "true" : undefined}
      className={`inline-flex min-h-11 items-center rounded-md border px-4 font-medium ${role === r ? "border-ink bg-ink text-paper" : "border-line text-ink"}`}
    >
      {label}
    </Link>
  );

  return (
    <div ref={root}>
      <header data-enter className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="flex items-center gap-3"><NetworkTag network="devnet" /><span className="text-label uppercase text-muted">Sample data</span></p>
          <h1 className="mt-3 text-title font-medium tracking-[-0.045em]">{job.title}</h1>
          <div className="mt-4 max-w-xl"><ClientCard client={client} /></div>
        </div>
        <div className="text-right">
          <p className={h2}>Contracted</p>
          <p className="font-mono text-display tabular-nums" aria-label={`Contracted ${usd(contractedCents(s))}`}>{usd(contractedCents(s))}</p>
        </div>
      </header>

      <div data-enter role="group" aria-label="View as" className="mt-6 flex flex-wrap gap-2">
        {seg("editor", "Editor view")}
        {seg("client", "Client view")}
        <Button variant="ghost" onClick={() => { send({ type: "reset", to: initialJob(job) }); setMood("idle"); }}>Restart sample</Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div data-enter>
            <Vault
              status={s.status}
              amountCents={contractedCents(s)}
              feeCents={feeCents(contractedCents(s))}
              client={client.name}
              editor={homeEditor.name}
              addOn={s.addOn ? { label: s.addOn.title, amountCents: s.addOn.cents, declined: s.addOn.status === "declined" } : undefined}
            />
          </div>
          {/* shortcut: prova de preço do exemplo (LT-03); a real vem do servidor com LT-04/LT-05 */}
          <div data-enter>
            <RiskMeter
              token={proof.symbol}
              marginDec={proof.margin}
              deviationDec={proof.deviation}
              liquidityUsd={proof.liquidityUsd}
              light={proof.light}
              asOf={proof.sourceAt}
            />
          </div>
          <div>
            <Timeline s={s} />
            <AddOnClip s={s} />
          </div>
          <Scope s={s} />
          <section data-enter aria-labelledby="next" className={card}>
            <div className="flex items-start justify-between gap-4">
              <h2 id="next" className={h2}>{role === "editor" ? "Your move" : "Client's move"}</h2>
              <Mascot state={mood} className="-mt-2 h-20 w-auto shrink-0" />
            </div>
            <div className="mt-3">
              <Actions s={s} role={role} send={send} />
              <Review s={s} role={role} send={send} />
              <Share s={s} role={role} send={send} />
            </div>
          </section>
          <AddOnCard s={s} role={role} send={send} />
        </div>
        <aside className="min-w-0"><Log s={s} /></aside>
      </div>
    </div>
  );
}
