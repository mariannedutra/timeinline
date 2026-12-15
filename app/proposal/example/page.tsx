"use client";

import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { exampleJobView as v } from "@/lib/contract.example";

const usd = (c: number) => (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Araguaina" });
// o exemplo do contrato (LT-03) está em português; a tela fala inglês sem mexer no arquivo de contrato
const EN: Record<string, string> = { "Montagem de corte": "Cut edit", "Seleção de trechos": "Clip selection" };
const TITLE = "Three vertical cuts for the launch";
const SCOPE = "Vertical 9:16, subtitled, up to 60 s each. One revision round.";
const tokens = ["KMNO", "USDC", "SOL"]; // lista estática; escolha real vem depois (LT-18)

export default function ProposalExamplePage() {
  const s = v.stages[0];
  const rate = v.usdBrl;
  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 py-16 md:px-8 md:py-24">
      <p className="text-label uppercase text-muted">Example proposal · fictional values</p>
      <h1 className="mt-2 text-title font-medium tracking-[-0.045em]">{TITLE}</h1>
      <p className="mt-2 max-w-prose text-muted">{SCOPE}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="scope" className="rounded-lg border border-line bg-surface p-5">
            <h2 id="scope" className="text-label uppercase text-muted">Scope</h2>
            <ul className="mt-3 divide-y divide-line">
              {s.items.map((i) => (
                <li key={i.label} className="flex justify-between gap-3 py-2">
                  <span>{i.quantity} × {EN[i.label] ?? i.label}</span>
                  <span className="font-mono tabular-nums">{usd(i.quantity * i.unitCents)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-muted">
              Due {date(s.deadline)} · {s.revisionLimit} revision round{s.revisionLimit === 1 ? "" : "s"}
            </p>
          </section>

          <section aria-labelledby="token" className="rounded-lg border border-line bg-surface p-5">
            <h2 id="token" className="text-label uppercase text-muted">Pay with</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {tokens.map((t) => (
                <li key={t} className="rounded-sm border border-line px-3 py-2 font-mono text-label uppercase">
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-label text-muted">Preview only. Token choice arrives with the risk check.</p>
          </section>

          <section
            aria-labelledby="risk"
            className="rounded-lg border border-dashed border-line p-5"
          >
            <h2 id="risk" className="text-label uppercase text-muted">Risk meter</h2>
            <p className="mt-2 text-muted">The risk check for your token shows up here before you pay.</p>
          </section>
        </div>

        <aside aria-label="Totals" className="flex min-w-0 flex-col gap-3 self-start rounded-lg border border-line bg-surface p-5">
          <span className="text-label uppercase text-muted">Total</span>
          <Money value={s.totalCents / 100} size="lg" tone="gold" />
          {rate && (
            <p className="text-label text-muted">
              ≈ R$ {((s.totalCents / 100) * Number(rate.rate)).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} · estimate · source: CoinGecko
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <NetworkTag network="mainnet" />
            <span className="text-label text-muted">prices, read only</span>
            <NetworkTag network="devnet" />
            <span className="text-label text-muted">deposit and release</span>
          </div>
          <p className="text-label text-muted">Swap simulated. Nothing here moves real money.</p>
        </aside>
      </div>
    </main>
  );
}
