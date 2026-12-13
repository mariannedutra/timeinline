import type { ReactNode } from "react";
import { Bubble } from "@/components/ui/Bubble";
import { Button } from "@/components/ui/Button";
import { Mascot } from "@/components/ui/Mascot";
import { Logo } from "@/components/ui/Logo";
import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Signal } from "@/components/ui/Signal";
import { dur, ease } from "@/lib/motion";
import { RiskMeter } from "@/components/ui/RiskMeter";
import { LineDemo, MascotDemo, MoneyDemo, VaultDemo } from "./Demos";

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
  ["brand-dark", "bg-brand-dark", "#0C0A08", "#0C0A08"],
  ["clip-teal", "bg-clip-teal", "#3FA7A0", "#3FA7A0"],
  ["clip-rose", "bg-clip-rose", "#E06C8C", "#E06C8C"],
  ["clip-mango", "bg-clip-mango", "#F08A3C", "#F08A3C"],
  ["ok", "bg-ok", "#1F9D55", "#3DD68C"],
  ["ok-ink", "bg-ok-ink", "#146C3A", "#3DD68C"],
  ["warn", "bg-warn", "#E8A317", "#F5B83D"],
  ["warn-ink", "bg-warn-ink", "#8A5A00", "#F5B83D"],
  ["risk", "bg-risk", "#E5484D", "#FF6369"],
  ["risk-ink", "bg-risk-ink", "#B42318", "#FF6369"],
] as const;

// [file, background]: each piece shows on the background it was made for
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

const signatures = [
  ["We are the rats.", "opening video, launch post (not the home hero)"],
  ["Be a rat. Be a king.", "create the first proposal"],
  ["Rats ship. Kings get paid.", "delivery and release"],
  ["No rug. Just rats.", "trust section, how the vault works"],
  ["The king guards the bag.", "deposit confirmed"],
  ["Ship the work. Claim the crown.", "freelancer steps"],
  ["Every rat has a long tail.", "footer, README, hackathon post"],
  ["From the sewer to the throne.", "product story, end of video"],
];

// [where, line, signature?]
const kingLines = [
  ["Hero", "Psst. Scroll down, I'll show you.", "no"],
  ["Chapter 2, vault", "Mine now. Safe till you ship.", "no"],
  ["Chapter 5, payment", "Rats ship. Kings get paid.", "signature"],
  ["Home close", "Be a rat. Be a king.", "signature"],
  ["/how-it-works#trust", "No rug. Just rats.", "signature"],
];

// [moment, title, support line]
const microcopy = [
  ["Proposal sent", "Proposal sent.", "The client sees three cuts and one price each."],
  ["Deposit waiting for RPC", "Waiting for Solana…", "Nothing moves until the network confirms."],
  ["Deposit confirmed", "The king guards the bag.", "$300.00 locked on devnet, plus a safety margin set by the token's 30-day volatility."],
  ["Delivery made", "Rats ship.", "Preview delivered. One revision round left."],
  ["Payment released", "Crown claimed.", "$294.00 USDC is yours. Fee: $6.00 (2%)."],
  ["Add-on refused", "Add-on cut loose.", "The original scope stays untouched."],
  ["Signal green", "Steady token.", "Safe to hold for this deadline."],
  ["Signal yellow", "Watch this one.", "Bigger margin locked to cover the swings."],
  ["Signal red", "Too shaky for the vault.", "Pay in a steadier token or in USDC."],
  ["Empty state", "No deals yet.", "Be a rat. Be a king. Send your first proposal."],
  ["404", "Wrong sewer.", "This page doesn't exist. Head back home."],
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
          <h1 className="text-display font-medium">Get paid like a king.</h1>
          <p className="mt-6 max-w-xl text-body text-muted">
            Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.
          </p>
          <p className="mt-4 max-w-xl text-label uppercase text-muted">
            Timeinline design system. Warm black, gold only where money moves.
          </p>
        </div>
        <Mascot state="idle" className="w-40 md:w-64" />
      </header>

      <Section n="01" label="BRAND">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {brand.map(([file, bg]) => (
            <li key={`${file}-${bg}`} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className={`h-40 p-6 ${bg === "light" ? "brand-bg-light" : "brand-bg-dark"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static sample */}
                <img src={`/brand/${file}`} alt={file} className="h-full w-full object-contain" />
              </div>
              <p className="p-3 text-label uppercase">{file}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section n="02" label="MASCOT">
        <MascotDemo />
      </Section>

      <Section n="03" label="VOICE">
        <div className="flex flex-col gap-10">
          <div>
            <p className="text-display font-medium">Get paid like a king.</p>
            <p className="mt-4 max-w-xl text-body text-muted">
              Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.
            </p>
            <p className="mt-2 text-label uppercase text-muted">Footer: Every rat has a long tail.</p>
          </div>
          <ul className="grid gap-2 md:grid-cols-2">
            {signatures.map(([phrase, where]) => (
              <li key={phrase} className="rounded-lg border border-line bg-surface p-4">
                <p className="font-medium">{phrase}</p>
                <p className="text-label uppercase text-muted">{where}</p>
              </li>
            ))}
          </ul>
          <div className="grid gap-2">
            <p className="text-label uppercase text-muted">King&apos;s lines (font-comic, one signature per screen)</p>
            {kingLines.map(([where, line, sig]) => (
              <div key={line} className="grid gap-1 border-b border-line py-3 md:grid-cols-[12rem_1fr_6rem]">
                <p className="text-label uppercase text-muted">{where}</p>
                <p className="font-comic text-title">{line}</p>
                <p className="text-label uppercase text-muted">{sig}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-2">
            {microcopy.map(([moment, title, line]) => (
              <div key={moment} className="grid gap-1 border-b border-line py-3 md:grid-cols-[12rem_1fr]">
                <p className="text-label uppercase text-muted">{moment}</p>
                <p>
                  <span className="font-medium">{title}</span> <span className="text-muted">{line}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section n="04" label="COLORS">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {colors.map(([name, bg, light, dark]) => (
            <li key={name} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className={`h-16 ${bg}`} />
              <div className="p-3">
                <p className="font-mono text-label uppercase">{name}</p>
                <p className="font-mono text-label text-muted">{light}</p>
                <p className="font-mono text-label text-muted">dark {dark}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section n="05" label="TYPOGRAPHY">
        <div className="flex flex-col gap-8">
          {[
            ["text-money", "text-money font-mono tabular-nums", "$300"],
            ["text-display", "text-display font-medium", "Proposal in three cuts"],
            ["text-title", "text-title font-medium", "Vault with a volatility margin"],
            ["text-body", "text-body", "The client pays in the token they hold. The freelancer gets USDC."],
            ["text-label", "text-label uppercase font-mono", "Devnet · tx 4kQ9…z7"],
            ["font-comic (king's lines only)", "font-comic text-title", "Rats ship. Kings get paid."],
          ].map(([name, cls, sample]) => (
            <div key={name}>
              <p className="mb-1 text-label uppercase text-muted">{name}</p>
              <p className={cls}>{sample}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section n="06" label="MONEY">
        <div className="flex flex-col gap-6">
          <Money value={300} size="hero" />
          <Money value={294} size="lg" tone="gold" />
          <Money value={6} size="md" tone="muted" />
          <Money value={1.5} currency="SOL" size="md" />
          <MoneyDemo />
        </div>
      </Section>

      <Section n="07" label="SIGNAL">
        <div className="flex flex-wrap gap-3">
          <Signal level="ok" />
          <Signal level="warn" />
          <Signal level="risk" />
        </div>
      </Section>

      <Section n="08" label="NETWORK">
        <div className="flex flex-wrap items-center gap-3">
          <NetworkTag network="devnet" />
          <NetworkTag network="mainnet" />
          <span className="text-label uppercase text-muted">Prices by CoinGecko</span>
        </div>
      </Section>

      <Section n="09" label="BUTTONS">
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="gold">Deposit $300</Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section n="10" label="MONEY LINE">
        <LineDemo />
      </Section>

      <Section n="11" label="SPEECH BUBBLE">
        <div className="flex flex-wrap items-end gap-10 pb-3">
          <Bubble>Mine now. Safe till you ship.</Bubble>
          <Mascot state="guarding" className="w-32" />
        </div>
        <p className="mt-6 max-w-xl text-body text-muted">
          Cream fill, 3px ink outline, tail toward the mascot. It never tilts; it pops in with a spring. Only the king speaks in Luckiest Guy.
        </p>
      </Section>

      <Section n="12" label="CLIP COLORS">
        <div className="flex flex-col gap-3">
          {(
            [
              ["bg-clip-teal", "Cut 1"],
              ["bg-clip-rose", "Cut 2"],
              ["bg-clip-mango", "Cut 3"],
            ] as const
          ).map(([bg, label], i) => (
            <div key={label} className={`h-10 rounded-sm px-2 pt-1 font-mono text-label uppercase text-on-clip ${bg}`} style={{ width: `${90 - i * 20}%` }}>
              <span className={`absolute`} hidden />
              {label}
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-xl text-body text-muted">Timeline decoration only: edge tracks, clip blocks, chapter markers, the scripted cursor. Icons are MingCute only (Icon.tsx), never Lucide, Heroicons or Font Awesome. Never money, never a signal, never body text.</p>
      </Section>

      <Section n="13" label="MOTION">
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

      <Section n="14" label="VAULT">
        <VaultDemo />
      </Section>

      <Section n="15" label="RISK METER">
        <div className="grid gap-6">
          <RiskMeter token="KMNO" marginDec="0.1240" deviationDec="0.0042" liquidityUsd={2_400_000} light="green" asOf="2026-12-13T14:02:00Z" />
          <RiskMeter token="WIF" marginDec="0.2771" deviationDec="0.0180" liquidityUsd={74_000} light="yellow" asOf="2026-12-13T14:02:00Z" />
          <RiskMeter token="MOON" marginDec="0.5400" deviationDec="0.0410" liquidityUsd={18_000} light="red" asOf="2026-12-13T14:02:00Z" />
        </div>
      </Section>
    </main>
  );
}
