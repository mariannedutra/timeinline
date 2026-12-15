import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Signal } from "@/components/ui/Signal";
import { wrap } from "../landing/styles";

export const metadata: Metadata = {
  title: "How it works · Timeinline",
  description: "Every detail behind the vault: networks, safety margin, fees and who confirms what.",
};

const link = "underline underline-offset-4";
const mono = "font-mono tabular-nums";

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-8 gap-6 border-t border-line py-12 md:grid-cols-12 md:gap-10 md:py-16">
      <h2 className="text-title font-medium md:col-span-4">{title}</h2>
      <div className="flex flex-col gap-5 text-body md:col-span-8">{children}</div>
    </section>
  );
}

const devnet = [
  ["Deposit", "Your money goes into the vault."],
  ["Release", "The vault pays the editor."],
  ["Fee", "Timeinline's 2% is taken here."],
  ["Memo", "A note on the transaction that links it to the deal."],
];
const mainnet = [
  ["Price", "Current price of the token."],
  ["Liquidity", "How easily the token can be traded."],
  ["30-day history", "Used to measure how much the price swings."],
  ["Jupiter quote", "What a swap would cost. The swap itself is simulated."],
];

function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className="flex flex-col border-t border-line">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-1 border-b border-line py-3 sm:grid-cols-[10rem_1fr]">
          <dt className="font-medium">{k}</dt>
          <dd className="text-muted">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function HowItWorks() {
  return (
    <main className={`${wrap} pb-16`}>
      <header className="flex items-center justify-between py-6">
        <Link href="/" aria-label="Timeinline, back to home">
          <Logo variant="horizontal" className="h-7 w-auto" />
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">
          Back home
        </Link>
      </header>

      <div className="py-12 md:py-16">
        <h1 className="mb-4 text-display font-medium">How it works</h1>
        <p className="max-w-xl text-body text-muted">The home page keeps it simple. Here is every detail behind the vault.</p>
      </div>

      <Block id="network" title="Two networks, on purpose">
        <div className="flex flex-col items-start gap-3">
          <NetworkTag network="devnet" />
          <p className="text-muted">Real transactions on Solana&apos;s test network. No real money moves.</p>
          <div className="w-full"><Rows rows={devnet} /></div>
        </div>
        <div className="flex flex-col items-start gap-3">
          <NetworkTag network="mainnet" />
          <p className="text-muted">We only read from the real network. Nothing is ever sent to it.</p>
          <div className="w-full"><Rows rows={mainnet} /></div>
        </div>
        <p className="text-muted">
          Prices by{" "}
          <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className={link}>
            CoinGecko
          </a>
          .
        </p>
      </Block>

      <Block id="margin" title="The safety margin">
        <p className={`${mono} text-title`}>margin = max(5%, 2σ√days)</p>
        <p className="text-muted">
          σ is the daily standard deviation of log returns, taken from 31 daily closes. Days is the time left until the deadline. The vault holds the deal plus this margin.
        </p>
        <p>The signal turns red when any of these is true:</p>
        <ul className="list-disc pl-5 text-muted">
          <li>the price deviates by more than 3%;</li>
          <li>liquidity is below $50,000;</li>
          <li>the margin is above 50%.</li>
        </ul>
        <div className="flex flex-col border-t border-line">
          {[
            ["ok", "Steady token. Safe to hold for this deadline."],
            ["warn", "Watch this one. A bigger margin is locked to cover the swings."],
            ["risk", "Too shaky for the vault. Pay in a steadier token or in USDC."],
          ].map(([level, line]) => (
            <div key={level} className="flex flex-wrap items-center gap-3 border-b border-line py-3">
              <Signal level={level as "ok" | "warn" | "risk"} />
              <span className="text-muted">{line}</span>
            </div>
          ))}
        </div>
        <p className="text-label text-muted">
          Prices by{" "}
          <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className={`${link} inline-flex min-h-11 items-center`}>
            CoinGecko
          </a>
        </p>
      </Block>

      <Block id="fees" title="Prices and fees">
        <dl className="flex flex-col border-t border-line">
          {[
            ["The deal", "$300 = 3 × $90 + $30"],
            ["An add-on", "$70, with its own deadline"],
            ["Fee", "2%, $1.00 minimum, charged on release"],
            ["The editor receives", "$294.00"],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 border-b border-line py-3 sm:grid-cols-[12rem_1fr]">
              <dt className="text-muted">{k}</dt>
              <dd className={mono}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted">Nothing is charged up front. If you refuse an add-on, the original price stays the same.</p>
      </Block>

      <Block id="trust" title="Who decides">
        <p className="font-comic text-title tracking-normal">
          No rug. Just rats.
        </p>
        <ul className="list-disc pl-5">
          <li>The server sets and checks every amount.</li>
          <li>Only the Solana RPC confirms a payment, never the browser.</li>
        </ul>
      </Block>

      <div className="border-t border-line pt-8">
        <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">
          Back home
        </Link>
      </div>
    </main>
  );
}
