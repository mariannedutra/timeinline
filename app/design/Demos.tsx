"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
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

export function LineDemo() {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-line bg-surface p-4">
        <MoneyLine stage={stage} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="signal" disabled={stage !== 0} onClick={() => setStage(1)}>
          Depositar
        </Button>
        <Button variant="signal" disabled={stage !== 1} onClick={() => setStage(2)}>
          Liberar
        </Button>
        <Button variant="ghost" onClick={() => setStage(0)}>
          Reiniciar
        </Button>
      </div>
      <p className="text-label uppercase text-muted">
        Demo. No produto, o estado vem do servidor, nunca do clique.
      </p>
    </div>
  );
}
