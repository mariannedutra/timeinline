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
import { Receipt } from "@/components/ui/Receipt";
import { buildReceipt } from "@/lib/receipt.example";
import { homeEditor, type HomeClient, type HomeJob } from "@/lib/home.example";
import { contractedCents, initialJob, itemsTotal, jobReducer, type JobAction, type JobState } from "@/lib/job.example";
import { dur, ease, FULL } from "@/lib/motion";
import { AddOnCard, AddOnClip } from "./AddOn";
import { Payment } from "./Payment";
import { Review } from "./Review";
import { DEFAULT_MINT, TokenPicker } from "./TokenPicker";
import { saveJob, useStoredJob } from "./store";
import { useQuote, type Quote } from "./useQuote";
import { card, chip, day, h2, usd } from "./shared";

/** Passo da linha do tempo; `money` = só o servidor confirma (a tela só assina e espera). */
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
  awaiting_deposit: 3,
  confirming_deposit: 3,
  reserved: 4,
  in_production: 4,
  revision_requested: 4,
  preview_sent: 5,
  approved: 7,
  releasing: 7,
  confirming_release: 7,
  paid: 8,
};

function Timeline({ s }: { s: JobState }) {
  const now = NOW[s.status] ?? 0;
  return (
    <ol aria-label="Stages" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {STEPS.map((st, i) => {
        const done = i < now;
        const cur = i === now;
        const money = "money" in st;
        const checking = s.status === "confirming_deposit" || s.status === "confirming_release";
        const text = cur ? (money ? (checking ? "Waiting for devnet" : "Awaiting signature") : s.status === "revision_requested" ? "Revision requested" : "Now") : done ? (money ? (s.sigs ? "Confirmed" : "Confirmed (sample)") : "Done") : "";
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

function Actions({ s, role, send, quote }: { s: JobState; role: Role; send: (a: JobAction) => void; quote: Quote }) {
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
    case "awaiting_deposit":
    case "confirming_deposit":
      return (
        <div>
          <Waiting>{editor ? "Scope accepted. Editing starts once the client's deposit is confirmed." : "Scope accepted. Next you reserve the payment in the vault."}</Waiting>
          <Payment s={s} role={role} send={send} quote={quote} />
        </div>
      );
    case "reserved":
      return editor ? (
        <div>
          <Waiting>The king guards the bag. {s.sigs?.deposit ? "Deposit confirmed on devnet." : "Deposit confirmed (sample)."} Time to edit.</Waiting>
          <Button className="mt-4" onClick={() => send({ type: "startProduction" })}>Start editing</Button>
        </div>
      ) : (
        <Waiting>The king guards the bag. {usd(contractedCents(s))} {s.sigs?.deposit ? "locked on devnet" : "locked (sample)"} until you approve.</Waiting>
      );
    case "approved":
    case "releasing":
    case "confirming_release":
      return (
        <div>
          <Waiting>{editor ? "Approved. The client releases the payment next." : "Approved. Release the payment to the editor."}</Waiting>
          <Payment s={s} role={role} send={send} quote={quote} />
        </div>
      );
    case "paid":
      return <Waiting>{editor ? "Crown claimed. Your USDC is in your wallet. The receipt is above." : "Payment released. The receipt is above."}</Waiting>;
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

const DEPOSIT_STEP = new Set<StageStatus>(["accepted", "awaiting_deposit", "confirming_deposit"]);
/** Dias até o prazo (1-365), que a margem usa. */
const daysTo = (deadline: string) => Math.min(365, Math.max(1, Math.ceil((Date.parse(`${deadline}T00:00:00Z`) - Date.now()) / 864e5)));

export function JobRoom({ job, client }: { job: HomeJob; client: HomeClient }) {
  // Wait for the stored state before mounting, so a reload never replays the paid celebration.
  const stored = useStoredJob(job.id);
  if (stored === undefined) return <div aria-busy className="min-h-96" />;
  return <Room job={job} client={client} init={stored ?? initialJob(job)} />;
}

function Room({ job, client, init }: { job: HomeJob; client: HomeClient; init: JobState }) {
  const role: Role = useSearchParams().get("as") === "client" ? "client" : "editor";
  const [s, dispatch] = useReducer(jobReducer, init);
  const [mood, setMood] = useState<MascotState>("idle");
  const root = useRef<HTMLDivElement>(null);
  const [mint, setMint] = useState<string>(DEFAULT_MINT);
  const quote = useQuote(DEPOSIT_STEP.has(s.status), "s1", contractedCents(s), daysTo(job.deadline), mint);
  const proof = quote.proof;
  useEffect(() => saveJob(s), [s]);
  // the confirm arrives async from the server, after the click: compare with the latest status, not the one captured at click time
  const status = useRef(s.status);
  useEffect(() => { status.current = s.status; }, [s.status]);
  const send = (a: JobAction) => {
    dispatch(a);
    if (a.type === "approve") setMood("guarding");
    if (a.type === "declineAddOn") setMood("refusing");
    // the one gold celebration: only on the confirmed transition into paid, never on reload
    if (a.type === "confirmRelease" && status.current === "confirming_release") setMood("cheering");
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
          {s.status === "paid" && (
            <section data-enter aria-labelledby="receipt-h" className={card}>
              <Receipt r={buildReceipt(s, job.title, client.name, homeEditor.name)} />
              <p className="mt-4 text-center">
                <Link href={`/jobs/${s.jobId}/receipt`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                  Open the shareable receipt
                </Link>
              </p>
            </section>
          )}
          {role === "client" && DEPOSIT_STEP.has(s.status) && s.status !== "confirming_deposit" && (
            <div data-enter><TokenPicker mint={mint} onPick={setMint} /></div>
          )}
          <div data-enter>
            {quote.error ? (
              <div role="alert" className="rounded-lg border border-risk bg-surface p-6 text-risk-ink">
                <p className="font-medium">No quote for this token.</p>
                <p className="mt-1">{quote.error}</p>
              </div>
            ) : quote.loading && quote.sample ? (
              <div aria-busy role="status" className="grid min-h-64 place-items-center rounded-lg border border-line bg-surface p-6 text-muted motion-safe:animate-pulse">
                Getting a live quote…
              </div>
            ) : (
              <RiskMeter
                token={proof.symbol}
                marginDec={proof.margin}
                deviationDec={proof.deviation}
                liquidityUsd={proof.liquidityUsd}
                light={proof.light}
                asOf={proof.sourceAt}
                comparedWith={proof.comparedWith}
                sample={quote.sample}
                reasons={proof.reasons}
              />
            )}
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
              <Actions s={s} role={role} send={send} quote={quote} />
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
