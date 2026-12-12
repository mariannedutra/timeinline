import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";
import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { Signal } from "@/components/ui/Signal";
import { HeroReveal, HowDemo } from "./Landing";

const DESCRIPTOR = "Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.";

export const metadata: Metadata = {
  title: "Timeinline — Get paid like a king.",
  description: DESCRIPTOR,
  openGraph: { title: "Timeinline — Get paid like a king.", description: DESCRIPTOR },
};

const PROPOSAL_HREF = "/proposal"; // LT-07 creates this route

// Same look as components/ui/Button, for links.
const linkBase =
  "inline-flex min-h-11 items-center justify-center rounded-md px-5 text-body font-medium transition duration-150 hover:-translate-y-px hover:brightness-110 active:translate-y-0 active:brightness-90";
const primary = `${linkBase} bg-ink text-paper`;
const ghost = `${linkBase} border border-line bg-transparent text-ink`;

const wrap = "mx-auto w-full max-w-[1120px] px-5 md:px-8";
const section = `${wrap} flex min-h-svh flex-col justify-center py-16 md:py-24`;
const card = "rounded-lg border border-line bg-surface";
const mono = "font-mono tabular-nums";
const row = "flex items-baseline justify-between gap-4";

const steps = [
  ["Client deposits", "The client pays in the token they hold. $300.00 plus a safety margin is locked on devnet."],
  [
    "The vault holds it",
    "Three cuts at $90.00 and a $30.00 clip selection. A new ask becomes a $70.00 add-on with its own price and deadline.",
  ],
  ["Crown claimed", "On release, $294.00 USDC goes to the freelancer. Fee: $6.00 (2%, $1.00 minimum)."],
] as const;

const receipt = [
  ["3 cuts × $90.00", "$270.00"],
  ["Clip selection", "$30.00"],
] as const;

const signals = [
  ["ok", "Steady token", "Safe to hold for this deadline."],
  ["warn", "Watch this one", "Bigger margin locked to cover the swings."],
  ["risk", "Too shaky for the vault", "Pay in a steadier token or in USDC."],
] as const;

export default function Home() {
  return (
    <main>
      <section className={`${wrap} flex min-h-svh flex-col`}>
        <header className="flex items-center justify-between py-4">
          <Logo variant="horizontal" className="h-7 w-auto" />
          <Link href={PROPOSAL_HREF} className={primary}>
            Send a proposal
          </Link>
        </header>
        <HeroReveal className="grid flex-1 content-center gap-10 pb-12 md:grid-cols-12 md:items-start md:gap-6">
          <div className="flex flex-col gap-6 md:col-span-7">
            <p data-reveal className="text-label uppercase text-muted">
              We are the rats.
            </p>
            <h1 data-reveal className="text-display font-medium tracking-[-0.045em]">
              Get paid like a king.
            </h1>
            <p data-reveal className="max-w-xl text-body text-muted">
              Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.
            </p>
            <div data-reveal className="flex flex-col gap-1">
              <p className="text-label uppercase text-muted">On a $300.00 deal</p>
              <Money value={294} size="lg" tone="gold" />
              <p className="text-body text-muted">lands in your wallet in USDC. Fee: $6.00 (2%).</p>
            </div>
            <div data-reveal className="flex flex-wrap gap-3">
              <Link href={PROPOSAL_HREF} className={primary}>
                Send a proposal
              </Link>
              <a href="#how" className={ghost}>
                See how it works
              </a>
            </div>
            <div data-reveal className="flex flex-wrap items-center gap-3">
              <NetworkTag network="devnet" />
              <span className="text-label text-muted">Settles on Solana devnet</span>
            </div>
          </div>
          <div data-reveal className="md:col-span-5">
            <Mascot state="idle" className="mx-auto w-48 md:w-full md:max-w-80" />
          </div>
        </HeroReveal>
      </section>

      <section id="how" className={section}>
        <p className="mb-3 text-label uppercase text-muted">No rug. Just rats.</p>
        <h2 className="mb-10 text-title font-medium">How the vault pays out</h2>
        <ol className="mb-12 grid gap-4 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className={`${card} flex flex-col gap-3 p-6`}>
              <span className={`${mono} text-label text-muted`}>0{i + 1}</span>
              <h3 className="text-body font-medium">{title}</h3>
              <p className="text-body">{text}</p>
            </li>
          ))}
        </ol>
        <HowDemo />
      </section>

      <section id="numbers" className={section}>
        <h2 className="mb-10 text-title font-medium">One deal, every cent</h2>
        <div className="grid gap-8 md:grid-cols-12 md:items-start md:gap-6">
          <dl className={`${card} flex flex-col gap-3 p-6 md:col-span-7`}>
            {receipt.map(([k, v]) => (
              <div key={k} className={row}>
                <dt className="text-body">{k}</dt>
                <dd className={`${mono} text-body`}>{v}</dd>
              </div>
            ))}
            <div className={`${row} border-t border-line pt-3`}>
              <dt className="text-body font-medium">Deal total</dt>
              <dd className={`${mono} text-title`}>$300.00</dd>
            </div>
            <div className={`${row} text-muted`}>
              <dt className="text-body">Add-on, priced on its own</dt>
              <dd className={`${mono} text-body`}>$70.00</dd>
            </div>
            <div className={row}>
              <dt className="text-body">Fee, 2% on release</dt>
              <dd className={`${mono} text-body`}>−$6.00</dd>
            </div>
            <div className={`${row} border-t border-line pt-3`}>
              <dt className="text-body font-medium">Freelancer receives</dt>
              <dd className={`${mono} text-title text-gold-ink`}>$294.00</dd>
            </div>
          </dl>
          <p className="text-body text-muted md:col-span-5">
            Every number is set and checked on the server. The browser never confirms a payment.
          </p>
        </div>
      </section>

      <section id="risk" className={section}>
        <h2 className="mb-6 text-title font-medium">Check the token before you take it</h2>
        <p className="mb-10 max-w-2xl text-body text-muted">
          Before the deposit, Timeinline reads 30 days of the token&apos;s price from mainnet and sets the margin:
          max(5%, 2σ√days).
        </p>
        <div className="grid gap-10 md:grid-cols-12 md:items-start md:gap-6">
          <div className="flex flex-col gap-6 md:col-span-7">
            <ul className="flex flex-col gap-5">
              {signals.map(([level, title, line]) => (
                <li key={title} className="flex flex-col items-start gap-2">
                  <Signal level={level} />
                  <p className="text-body font-medium">{title}</p>
                  <p className="text-body text-muted">{line}</p>
                </li>
              ))}
            </ul>
            <p className="text-body text-muted">
              Price off by more than 3%, liquidity under $50,000 or a margin above 50%.
            </p>
          </div>
          <div className={`${card} flex flex-col gap-5 p-6 md:col-span-5`}>
            <h3 className="text-body font-medium">What runs where</h3>
            <ul className="flex flex-col gap-4">
              <li className="flex flex-col items-start gap-2">
                <NetworkTag network="devnet" />
                <span className="text-body text-muted">Deposit, release, fee and memo.</span>
              </li>
              <li className="flex flex-col items-start gap-2">
                <NetworkTag network="mainnet" />
                <span className="text-body text-muted">Price, liquidity, history and Jupiter quote.</span>
              </li>
            </ul>
            <p className="text-body text-muted">Swap simulated on devnet.</p>
            <p className="text-label text-muted">
              Prices by{" "}
              <a
                href="https://www.coingecko.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline underline-offset-4"
              >
                CoinGecko
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className={`${section} items-start`}>
        <h2 className="mb-4 text-display font-medium tracking-[-0.045em]">Be a rat. Be a king.</h2>
        <p className="mb-8 max-w-xl text-body text-muted">
          Send your first proposal. The client sees three cuts and one price each.
        </p>
        <Link href={PROPOSAL_HREF} className={primary}>
          Send a proposal
        </Link>
      </section>

      <footer className="border-t border-line py-10">
        <div className={`${wrap} flex flex-col gap-4 md:flex-row md:items-center md:justify-between`}>
          <Logo variant="horizontal" className="h-7 w-auto" />
          <div className="flex flex-col gap-1 text-body text-muted">
            <p>Every rat has a long tail.</p>
            <p>Built for the Long Tail hackathon, CoinGecko × Superteam.</p>
          </div>
          <Link href="/design" className="inline-flex min-h-11 items-center underline underline-offset-4">
            Design system
          </Link>
        </div>
      </footer>
    </main>
  );
}
