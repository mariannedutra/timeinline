import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Signal } from "@/components/ui/Signal";
import { dur, ease } from "@/lib/motion";
import { LineDemo, MoneyDemo } from "./Demos";

export const metadata = { title: "Design system · Timeinline" };

const colors = [
  ["paper", "bg-paper", "#F4F1EA", "#0D0E0B"],
  ["surface", "bg-surface", "#FBFAF6", "#17181A"],
  ["ink", "bg-ink", "#0E0F0C", "#EDEBE4"],
  ["muted", "bg-muted", "#5B5D55", "#9A9C92"],
  ["line", "bg-line", "#D9D4C7", "#2A2C27"],
  ["signal", "bg-signal", "#C6F432", "#C6F432"],
  ["signal-ink", "bg-signal-ink", "#2F5200", "#C6F432"],
  ["ok", "bg-ok", "#1F9D55", "#3DD68C"],
  ["ok-ink", "bg-ok-ink", "#146C3A", "#3DD68C"],
  ["warn", "bg-warn", "#E8A317", "#F5B83D"],
  ["warn-ink", "bg-warn-ink", "#8A5A00", "#F5B83D"],
  ["risk", "bg-risk", "#E5484D", "#FF6369"],
  ["risk-ink", "bg-risk-ink", "#B42318", "#FF6369"],
] as const;

function Section({ n, label, children }: { n: string; label: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-16 md:py-24">
      <p className="text-label uppercase text-muted">
        {n} — {label}
      </p>
      <h2 className="mb-8 mt-2 text-title font-semibold">{label[0] + label.slice(1).toLowerCase()}</h2>
      {children}
    </section>
  );
}

export default function DesignPage() {
  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 md:px-8">
      <header className="py-16 md:py-24">
        <p className="text-label uppercase text-muted">Timeinline</p>
        <h1 className="mt-2 text-display font-semibold">
          Design <span className="font-serif italic font-normal">system</span>
        </h1>
        <p className="mt-4 max-w-xl text-body text-muted">
          O extrato que se move. Referência viva dos tokens e componentes.
        </p>
      </header>

      <Section n="01" label="CORES">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {colors.map(([name, bg, light, dark]) => (
            <li key={name} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className={`h-16 ${bg}`} />
              <div className="p-3">
                <p className="font-mono text-label uppercase">{name}</p>
                <p className="font-mono text-label text-muted">{light}</p>
                <p className="font-mono text-label text-muted">escuro {dark}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section n="02" label="TIPOGRAFIA">
        <div className="flex flex-col gap-8">
          {[
            ["text-money", "text-money font-mono tabular-nums", "US$ 300"],
            ["text-display", "text-display font-semibold", "Proposta em três cortes"],
            ["text-title", "text-title font-semibold", "Cofre com margem de volatilidade"],
            ["text-body", "text-body", "O cliente paga no token que tem e o freelancer recebe em USDC."],
            ["text-label", "text-label uppercase font-mono", "Devnet · tx 4kQ9…z7"],
          ].map(([name, cls, sample]) => (
            <div key={name}>
              <p className="mb-1 text-label uppercase text-muted">{name}</p>
              <p className={cls}>{sample}</p>
            </div>
          ))}
          <p className="text-title">
            Pague no token que <span className="font-serif italic">tem</span>.
          </p>
        </div>
      </Section>

      <Section n="03" label="DINHEIRO">
        <div className="flex flex-col gap-6">
          <Money value={300} size="hero" />
          <Money value={294} size="lg" tone="signal" />
          <Money value={6} size="md" tone="muted" />
          <Money value={1.5} currency="SOL" size="md" />
          <MoneyDemo />
        </div>
      </Section>

      <Section n="04" label="SEMÁFORO">
        <div className="flex flex-wrap gap-3">
          <Signal level="ok" />
          <Signal level="warn" />
          <Signal level="risk" />
        </div>
      </Section>

      <Section n="05" label="REDE">
        <div className="flex flex-wrap items-center gap-3">
          <NetworkTag network="devnet" />
          <NetworkTag network="mainnet" />
          <span className="text-label uppercase text-muted">Dados de preço: CoinGecko</span>
        </div>
      </Section>

      <Section n="06" label="BOTÕES">
        <div className="flex flex-wrap gap-3">
          <Button>Primário</Button>
          <Button variant="signal">Depositar</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button disabled>Desabilitado</Button>
        </div>
      </Section>

      <Section n="07" label="LINHA DO DINHEIRO">
        <LineDemo />
      </Section>

      <Section n="08" label="MOVIMENTO">
        <div className="grid gap-2 font-mono text-body">
          {[...Object.entries(dur).map(([k, v]) => [`dur.${k}`, `${v} s`]), ...Object.entries(ease).map(([k, v]) => [`ease.${k}`, v])].map(
            ([k, v]) => (
              <div key={k} className="flex justify-between border-b border-line py-2">
                <span>{k}</span>
                <span className="text-muted">{v}</span>
              </div>
            ),
          )}
        </div>
      </Section>
    </main>
  );
}
