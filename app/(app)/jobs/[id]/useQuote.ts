"use client";

import { useCallback, useEffect, useState } from "react";
import type { PriceProof } from "@/lib/contract";
import { exampleJobView } from "@/lib/contract.example";

const SAMPLE = exampleJobView.stages[0].priceProof!;

export interface Quote {
  proof: PriceProof;
  /** true = prova de exemplo (ainda não buscou, ou a busca falhou). Nunca vale para depositar de verdade. */
  sample: boolean;
  loading: boolean;
  failed: boolean;
  refresh: () => void;
}

/** Cotação ao vivo (GET /api/price, mainnet só leitura) enquanto `active`. Falhou? Mostra o exemplo, marcado como sample. */
export function useQuote(active: boolean, stageId: string, totalCents: number, days: number): Quote {
  const [n, setN] = useState(0);
  const key = `${stageId}|${totalCents}|${days}|${n}`;
  const [res, setRes] = useState<{ key: string; proof: PriceProof | null } | null>(null);

  useEffect(() => {
    if (!active) return;
    const ac = new AbortController();
    fetch(`/api/price?${new URLSearchParams({ stageId, totalCents: String(totalCents), days: String(days) })}`, { signal: ac.signal, cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok || !j.id) throw new Error("price");
        setRes({ key, proof: j as PriceProof });
      })
      .catch((e) => { if (e.name !== "AbortError") setRes({ key, proof: null }); });
    return () => ac.abort();
  }, [active, stageId, totalCents, days, key]);

  const refresh = useCallback(() => setN((x) => x + 1), []);
  const live = res?.proof ?? null;
  return { proof: live ?? SAMPLE, sample: !live, loading: active && res?.key !== key, failed: res?.key === key && !res.proof, refresh };
}
