// LT-03 · Renderiza o exemplo do contrato. Página de conferência, sem acabamento visual.
import { exampleJobView as v } from "@/lib/contract.example";

const usd = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const brl = (cents: number) =>
  v.usdBrl
    ? ((cents / 100) * Number(v.usdBrl.rate)).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : "—";

export default function ContratoPage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4 font-sans">
      <h1 className="text-2xl font-semibold">{v.job.title}</h1>
      <p className="text-sm">
        Visão: {v.role} · rede: {v.network} · exemplo fictício do contrato (LT-03)
      </p>

      <p className="mt-4 text-lg">
        Contratado: <strong>{usd(v.contractedCents)}</strong> ({brl(v.contractedCents)})
      </p>

      {v.stages.map((s) => (
        <section key={s.id} className="mt-4 rounded border p-3">
          <h2 className="font-semibold">
            {s.title} · {s.kind} · {s.status}
          </h2>
          <ul className="text-sm">
            {s.items.map((i) => (
              <li key={i.label}>
                {i.quantity} × {i.label}: {usd(i.unitCents)}
              </li>
            ))}
          </ul>
          <p>
            Total: {usd(s.totalCents)} · taxa prevista (2%): {usd(s.feeCents)} · editora recebe:{" "}
            {usd(s.totalCents - s.feeCents)}
          </p>
          <p className="text-sm">
            Próximo a agir: {s.nextActor ?? "sistema"} · ações: {s.actions.join(", ")}
          </p>
          {s.priceProof && (
            <p className="text-sm">
              {s.priceProof.symbol} a US$ {s.priceProof.priceUsd} · liquidez US${" "}
              {s.priceProof.liquidityUsd.toLocaleString("en-US")} · desvio {s.priceProof.deviation} · margem{" "}
              {s.priceProof.margin} · semáforo {s.priceProof.light} · depósito {s.priceProof.depositUnits} unidades ·
              Data from CoinGecko
            </p>
          )}
        </section>
      ))}

      <details className="mt-4">
        <summary>JSON do exemplo</summary>
        <pre className="overflow-x-auto text-xs">{JSON.stringify(v, null, 2)}</pre>
      </details>
    </main>
  );
}
