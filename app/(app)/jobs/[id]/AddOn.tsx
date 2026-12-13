"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import type { Role } from "@/lib/contract";
import type { JobAction, JobState } from "@/lib/job.example";
import { dur, ease, FULL } from "@/lib/motion";
import { card, chip, day, field, h2, usd } from "./shared";

// valores do plano: 4º corte, US$ 70, prazo 16/12
const PLAN = { title: "4th cut", price: "70", due: "2026-12-16" };

function ProposeSheet({ onClose, send }: { onClose: () => void; send: (a: JobAction) => void }) {
  const [title, setTitle] = useState(PLAN.title);
  const [price, setPrice] = useState(PLAN.price);
  const [due, setDue] = useState(PLAN.due);
  const cents = Math.round(Number(price) * 100);
  const err = !title.trim() ? "Give the add-on a name." : !(cents >= 100) ? "Price must be at least $1.00." : !due ? "Pick a due date." : "";
  const [tried, setTried] = useState(false);
  return (
    <Sheet title="Propose an add-on" onClose={onClose}>
      <form
        noValidate
        className="mt-6 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (err) return;
          send({ type: "proposeAddOn", title: title.trim(), cents, deadline: due });
          onClose();
        }}
      >
        <label className="grid gap-1 sm:col-span-2">
          <span className={h2}>What is it</span>
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span className={h2}>Price (USD)</span>
          <input className={field} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span className={h2}>Due</span>
          <input className={field} type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <p className="text-muted sm:col-span-2">Own price, own date. The accepted $300.00 stays exactly as it is.</p>
        {tried && err && <p role="alert" className="text-risk-ink sm:col-span-2">{err}</p>}
        <Button type="submit" className="justify-self-start sm:col-span-2">Send add-on</Button>
      </form>
    </Sheet>
  );
}

/** Clipe do adicional na linha do tempo: recusado, se solta do clipe de cima. */
export function AddOnClip({ s }: { s: JobState }) {
  const a = s.addOn;
  const ref = useRef<HTMLLIElement>(null);
  const was = useRef(a?.status);
  const declined = a?.status === "declined";
  useGSAP(
    () => {
      const fell = declined && was.current === "sent";
      was.current = a?.status;
      if (!fell) return;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => void gsap.from(ref.current, { rotate: 0, y: -12, duration: dur.base, ease: ease.snap, clearProps: "transform" }));
      return () => mm.revert();
    },
    { dependencies: [a?.status] },
  );
  if (!a) return null;
  return (
    <ul aria-label="Add-ons" className="mt-2">
      <li
        ref={ref}
        className={`relative rounded-sm px-3 py-2 ${declined ? "-rotate-1 border border-dashed border-clip-teal text-ink" : "bg-clip-mango text-on-clip"}`}
      >
        {declined && <span aria-hidden className="absolute -top-2 left-4 h-2 border-l border-dashed border-muted" />}
        <span className={`block truncate font-medium ${declined ? "text-muted line-through" : ""}`}>{a.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-2">
          <span className={`${chip} ${declined ? "border border-risk bg-paper text-risk-ink" : "bg-paper text-ink"}`}>
            {declined ? "Refused" : a.status === "sent" ? "Proposed" : "Accepted"}
          </span>
          <span className={`font-mono text-label tabular-nums ${declined ? "text-muted line-through" : ""}`}>+{usd(a.cents)} · due {day(a.deadline)}</span>
        </span>
      </li>
    </ul>
  );
}

/** LT-12: adicional como cartão próprio, com preço e prazo próprios. */
export function AddOnCard({ s, role, send }: { s: JobState; role: Role; send: (a: JobAction) => void }) {
  const [open, setOpen] = useState(false);
  const a = s.addOn;
  const editor = role === "editor";
  const ready = s.status !== "draft" && s.status !== "sent";
  return (
    <section data-enter aria-labelledby="addon" className={card}>
      <h2 id="addon" className={h2}>Add-on</h2>
      {!a && (
        <div className="mt-3">
          {editor ? (
            <>
              <p className="text-muted">Client asked for more? Price it on its own. The accepted scope never changes.</p>
              <Button className="mt-4" disabled={!ready} onClick={() => setOpen(true)}>Propose add-on</Button>
              {!ready && <p className="mt-2 text-small text-muted">Available once the client accepts the scope.</p>}
            </>
          ) : (
            <p className="text-muted">No add-ons. If you need more, ask the editor: it comes with its own price and date.</p>
          )}
        </div>
      )}
      {a && (
        <div className="mt-3">
          <p className={`text-title font-medium tracking-[-0.03em] ${a.status === "declined" ? "text-muted line-through" : ""}`}>{a.title}</p>
          <p className={`mt-1 font-mono tabular-nums ${a.status === "declined" ? "text-muted line-through" : ""}`}>+{usd(a.cents)} · due {day(a.deadline)}</p>
          {a.status === "sent" &&
            (editor ? (
              <p className="mt-3 text-muted">Waiting for the client to answer.</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                <Button onClick={() => send({ type: "acceptAddOn" })}>Accept add-on</Button>
                <Button variant="ghost" onClick={() => send({ type: "declineAddOn" })}>Refuse add-on</Button>
              </div>
            ))}
          {a.status === "accepted" && <p className="mt-3 text-muted">Accepted. Its own deposit comes next, and nothing moves until devnet confirms it.</p>}
          {a.status === "declined" && (
            <p className="mt-3 text-muted">
              <span className={`${chip} mr-2 border border-risk text-risk-ink`}>Refused</span>
              Add-on cut loose. The original scope stays untouched, and the contracted total stays {usd(s.items.reduce((t, i) => t + i.quantity * i.unitCents, 0))}.
            </p>
          )}
        </div>
      )}
      {open && <ProposeSheet onClose={() => setOpen(false)} send={send} />}
    </section>
  );
}
