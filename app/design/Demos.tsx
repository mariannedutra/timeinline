"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Mascot, type MascotState } from "@/components/ui/Mascot";
import { Money } from "@/components/ui/Money";
import { MoneyLine } from "@/components/ui/MoneyLine";
import { Vault } from "@/components/ui/Vault";
import type { StageStatus } from "@/lib/contract";

export function MoneyDemo() {
  const [v, setV] = useState(300);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Money value={v} size="lg" />
      <Button variant="ghost" onClick={() => setV(v === 300 ? 370 : 300)}>
        Toggle 300 / 370
      </Button>
    </div>
  );
}

const STATES: MascotState[] = ["idle", "guarding", "releasing", "refusing"];

export function MascotDemo() {
  const [state, setState] = useState<MascotState>("idle");
  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="rounded-lg border border-line bg-surface p-6">
        <Mascot state={state} className="mx-auto w-48 md:w-64" />
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-label uppercase text-muted">State: {state}</p>
        <div className="flex flex-wrap gap-3">
          {STATES.map((s) => (
            <Button key={s} variant="ghost" aria-pressed={s === state} onClick={() => setState(s)}>
              {s}
            </Button>
          ))}
        </div>
        <p className="text-body text-muted">
          The mascot reacts, it does not decorate. Each state is a short pulse, fired only when the state changes.
        </p>
      </div>
    </div>
  );
}

export function LineDemo() {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [mascot, setMascot] = useState<MascotState>("idle");
  const go = (s: 0 | 1 | 2, m: MascotState) => {
    setStage(s);
    setMascot(m);
  };
  return (
    <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
      <div className="flex flex-col gap-4">
        <div className="rounded-lg border border-line bg-surface p-4">
          <MoneyLine stage={stage} />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="gold" disabled={stage !== 0} onClick={() => go(1, "guarding")}>
            Deposit $300
          </Button>
          <Button variant="gold" disabled={stage !== 1} onClick={() => go(2, "releasing")}>
            Release payment
          </Button>
          <Button variant="ghost" disabled={stage !== 1} onClick={() => setMascot("refusing")}>
            Refuse add-on
          </Button>
          <Button variant="ghost" onClick={() => go(0, "idle")}>
            Reset
          </Button>
        </div>
        <p className="text-label uppercase text-muted">
          Demo only. In the product, state comes from the server, never from the click.
        </p>
      </div>
      <Mascot state={mascot} className="w-32 md:w-40" />
    </div>
  );
}

const FLOW: StageStatus[] = ["accepted", "awaiting_deposit", "reserved", "approved", "releasing", "paid"];

export function VaultDemo() {
  const [status, setStatus] = useState<StageStatus>("accepted");
  const [declined, setDeclined] = useState(false);
  return (
    <div className="flex flex-col gap-6">
      <Vault
        status={status}
        amountCents={30000}
        feeCents={600}
        client="Client"
        editor="Editor"
        addOn={{ label: "+ cut", amountCents: 7000, declined }}
      />
      <div className="flex flex-wrap gap-3">
        {FLOW.map((s) => (
          <Button key={s} variant="ghost" aria-pressed={s === status} onClick={() => setStatus(s)}>
            {s}
          </Button>
        ))}
        <Button variant="ghost" aria-pressed={declined} onClick={() => setDeclined(!declined)}>
          {declined ? "Restore add-on" : "Refuse add-on"}
        </Button>
      </div>
    </div>
  );
}
