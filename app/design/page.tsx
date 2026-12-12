import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Mascot } from "@/components/ui/Mascot";
import { Logo } from "@/components/ui/Logo";
import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Signal } from "@/components/ui/Signal";
import { dur, ease } from "@/lib/motion";
import { LineDemo, MascotDemo, MoneyDemo } from "./Demos";

export const metadata = { title: "Design system · Timeinline" };

const colors = [
  ["paper", "bg-paper", "#F6F1E7", "#0C0A08"],
  ["surface", "bg-surface", "#FFFDF8", "#181512"],
  ["ink", "bg-ink", "#0C0A08", "#F5EFE2"],
  ["muted", "bg-muted", "#6B6253", "#A39A88"],
  ["line", "bg-line", "#E2D9C6", "#2B2620"],
  ["gold", "bg-gold", "#C9A45A", "#C9A45A"],
  ["gold-ink", "bg-gold-ink", "#7A5A12", "#D9B66C"],
  ["cream", "bg-cream", "#F3E6C4", "#F3E6C4"],
  ["ok", "bg-ok", "#1F9D55", "#3DD68C"],
  ["ok-ink", "bg-ok-ink", "#146C3A", "#3DD68C"],
  ["warn", "bg-warn", "#E8A317", "#F5B83D"],
  ["warn-ink", "bg-warn-ink", "#8A5A00", "#F5B83D"],
  ["risk", "bg-risk", "#E5484D", "#FF6369"],
  ["risk-ink", "bg-risk-ink", "#B42318", "#FF6369"],
] as const;

// [arquivo, fundo]: cada peça aparece sobre o fundo para o qual foi feita
const brand: [string, "light" | "dark"][] = [
  ["simbolo.svg", "dark"],
  ["simbolo.svg", "light"],
  ["simbolo-preto.svg", "light"],
  ["simbolo-branco.svg", "dark"],
  ["logo-horizontal-escuro.svg", "dark"],
  ["logo-horizontal-claro.svg", "light"],
  ["logo-horizontal-preto.svg", "light"],
  ["logo-horizontal-branco.svg", "dark"],
  ["logo-vertical-escuro.svg", "dark"],
  ["logo-vertical-claro.svg", "light"],
  ["mascote.svg", "dark"],
  ["mascote-preto.svg", "light"],
  ["mascote-branco.svg", "dark"],
  ["avatar.png", "dark"],
];

function Section({ n, label, children }: { n: string; label: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-16 md:py-24">
      <p className="text-label uppercase text-muted">
        {n} — {label}
      </p>
      <h2 className="mb-8 mt-2 text-title font-medium">{label[0] + label.slice(1).toLowerCase()}</h2>
      {children}
    </section>
  );
}

export default function DesignPage() {
  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 md:px-8">
      <header className="grid items-center gap-8 py-16 md:grid-cols-[1fr_auto] md:py-24">
        <div>
          <Logo variant="horizontal" className="mb-8 h-8 w-auto" />
          <h1 className="text-display font-medium">Design system do Timeinline</h1>
          <p className="mt-6 max-w-xl text-body text-muted">
            O rei do cofre guarda o dinheiro e só abre na hora da entrega. Preto quente, ouro só onde o dinheiro se move.
          </p>
        </div>
        <Mascot state="parado" className="w-40 md:w-64" />
      </header>

      <Section n="01" label="MARCA">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {brand.map(([file, bg]) => (
            <li key={`${file}-${bg}`} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className={`h-40 p-6 ${bg === "light" ? "brand-bg-light" : "brand-bg-dark"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- amostra estática */}
                <img src={`/brand/${file}`} alt={file} className="h-full w-full object-contain" />
              </div>
              <p className="p-3 text-label uppercase">{file}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section n="02" label="MASCOTE">
        <MascotDemo />
      </Section>

      <Section n="03" label="CORES">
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

      <Section n="04" label="TIPOGRAFIA">
        <div className="flex flex-col gap-8">
          {[
            ["text-money", "text-money font-mono tabular-nums", "US$ 300"],
            ["text-display", "text-display font-medium", "Proposta em três cortes"],
            ["text-title", "text-title font-medium", "Cofre com margem de volatilidade"],
            ["text-body", "text-body", "O cliente paga no token que tem e o freelancer recebe em USDC."],
            ["text-label", "text-label uppercase font-mono", "Devnet · tx 4kQ9…z7"],
          ].map(([name, cls, sample]) => (
            <div key={name}>
              <p className="mb-1 text-label uppercase text-muted">{name}</p>
              <p className={cls}>{sample}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section n="05" label="DINHEIRO">
        <div className="flex flex-col gap-6">
          <Money value={300} size="hero" />
          <Money value={294} size="lg" tone="gold" />
          <Money value={6} size="md" tone="muted" />
          <Money value={1.5} currency="SOL" size="md" />
          <MoneyDemo />
        </div>
      </Section>

      <Section n="06" label="SEMÁFORO">
        <div className="flex flex-wrap gap-3">
          <Signal level="ok" />
          <Signal level="warn" />
          <Signal level="risk" />
        </div>
      </Section>

      <Section n="07" label="REDE">
        <div className="flex flex-wrap items-center gap-3">
          <NetworkTag network="devnet" />
          <NetworkTag network="mainnet" />
          <span className="text-label uppercase text-muted">Dados de preço: CoinGecko</span>
        </div>
      </Section>

      <Section n="08" label="BOTÕES">
        <div className="flex flex-wrap gap-3">
          <Button>Primário</Button>
          <Button variant="gold">Depositar</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button disabled>Desabilitado</Button>
        </div>
      </Section>

      <Section n="09" label="LINHA DO DINHEIRO">
        <LineDemo />
      </Section>

      <Section n="10" label="MOVIMENTO">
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
