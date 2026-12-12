"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Mascot, type MascotState } from "@/components/ui/Mascot";
import { Money } from "@/components/ui/Money";
import { MoneyLine } from "@/components/ui/MoneyLine";

export function MoneyDemo() {
  const [v, setV] = useState(300);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Money value={v} size="lg" />
      <Button variant="ghost" onClick={() => setV(v === 300 ? 370 : 300)}>
        Alternar 300 / 370
      </Button>
    </div>
  );
}

const STATES: MascotState[] = ["parado", "guardando", "liberando", "recusando"];

export function MascotDemo() {
  const [state, setState] = useState<MascotState>("parado");
  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="rounded-lg border border-line bg-surface p-6">
        <Mascot state={state} className="mx-auto w-48 md:w-64" />
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-label uppercase text-muted">Estado: {state}</p>
        <div className="flex flex-wrap gap-3">
          {STATES.map((s) => (
            <Button key={s} variant="ghost" aria-pressed={s === state} onClick={() => setState(s)}>
              {s}
            </Button>
          ))}
        </div>
        <p className="text-body text-muted">
          O mascote reage, não decora. Cada estado é um pulso curto, disparado só quando o estado muda.
        </p>
      </div>
    </div>
  );
}

export function LineDemo() {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [mascot, setMascot] = useState<MascotState>("parado");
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
          <Button variant="gold" disabled={stage !== 0} onClick={() => go(1, "guardando")}>
            Depositar
          </Button>
          <Button variant="gold" disabled={stage !== 1} onClick={() => go(2, "liberando")}>
            Liberar
          </Button>
          <Button variant="ghost" disabled={stage !== 1} onClick={() => setMascot("recusando")}>
            Recusar adicional
          </Button>
          <Button variant="ghost" onClick={() => go(0, "parado")}>
            Reiniciar
          </Button>
        </div>
        <p className="text-label uppercase text-muted">
          Demo. No produto, o estado vem do servidor, nunca do clique.
        </p>
      </div>
      <Mascot state={mascot} className="w-32 md:w-40" />
    </div>
  );
}
