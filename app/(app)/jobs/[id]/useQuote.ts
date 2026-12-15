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
  /** Mensagem da rota quando a cotação deste token falhou. */
  error: string | null;
  /** Token da cotação. */
  mint: string;
  refresh: () => void;
}

/** Cotação ao vivo (GET /api/price, mainnet só leitura) enquanto `active`. Falhou? Mostra o exemplo, marcado como sample. */
export function useQuote(active: boolean, stageId: string, totalCents: number, days: number, mint: string): Quote {
  const [n, setN] = useState(0);
  const key = `${stageId}|${totalCents}|${days}|${mint}|${n}`;
  const [res, setRes] = useState<{ key: string; mint: string; proof: PriceProof | null; error: string | null } | null>(null);

  useEffect(() => {
    if (!active) return;
    const ac = new AbortController();
    fetch(`/api/price?${new URLSearchParams({ stageId, totalCents: String(totalCents), days: String(days), mint })}`, { signal: ac.signal, cache: "no-store" })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.id) throw new Error(typeof j.error?.message === "string" ? j.error.message : "Could not get a live quote.");
        setRes({ key, mint, proof: j as PriceProof, error: null });
      })
      .catch((e) => { if (e.name !== "AbortError") setRes({ key, mint, proof: null, error: e.message }); });
    return () => ac.abort();
  }, [active, stageId, totalCents, days, mint, key]);

  const refresh = useCallback(() => setN((x) => x + 1), []);
  const live = res?.mint === mint ? res.proof : null; // never show the previous token's numbers
  const failed = res?.key === key && !res.proof;
  return { proof: live ?? SAMPLE, sample: !live, loading: active && res?.key !== key, failed, error: failed ? res.error : null, mint, refresh };
}
