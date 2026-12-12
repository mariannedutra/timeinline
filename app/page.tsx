import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";
import { Baton } from "./landing/Baton";
import { ChapterAddon, ChapterAsk, ChapterCrown, ChapterCut, ChapterVault } from "./landing/Chapters";
import { Faq } from "./landing/Faq";
import { Hero } from "./landing/Hero";
import { Reveals } from "./landing/Reveals";
import { Slogan } from "./landing/Slogan";
import { Scrubber } from "./landing/Scrubber";
import { PROPOSAL_HREF, primary, wrap } from "./landing/styles";

const DESCRIPTOR = "Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.";

export const metadata: Metadata = {
  title: "Timeinline — Get paid like a king.",
  description: DESCRIPTOR,
  openGraph: { title: "Timeinline — Get paid like a king.", description: DESCRIPTOR },
};

export default function Home() {
  return (
    <main style={{ backgroundColor: "color-mix(in srgb, var(--paper), var(--surface) calc(var(--tone, 0) * 100%))" }}>
      <Scrubber />
      <Hero />
      <ChapterAsk />
      <ChapterVault />
      <ChapterCut />
      <ChapterAddon />
      <ChapterCrown />

      <Slogan />

      <section id="close" className="border-t border-line">
        <div className={`${wrap} grid min-h-svh content-center gap-8 py-14 md:grid-cols-12 md:items-start md:py-20`}>
          <div className="flex flex-col items-start md:col-span-8">
            <h2 data-cut className="mb-4 text-balance font-comic text-4xl font-normal md:text-6xl tracking-normal">
              Be a rat. Be a king.
            </h2>
            <p data-cut className="mb-8 max-w-xl text-body text-muted">
              Send your first proposal. Your editor sees the price for each cut.
            </p>
            <Link data-hop="in-6" href={PROPOSAL_HREF} className={primary}>
              Send a proposal
            </Link>
          </div>
          <Mascot state="idle" className="mx-auto w-40 md:col-span-4 md:w-56" />
        </div>
      </section>

      <section className={`${wrap} border-t border-line flex min-h-svh flex-col justify-center gap-8 py-14 md:py-20`}>
        <div className="flex items-center gap-4">
          <Mascot state="idle" className="w-20 shrink-0 md:w-28" />
          <h2 data-cut className="text-title font-medium">
            Quick answers
          </h2>
        </div>
        <Faq />
      </section>

      <footer className="border-t border-line py-10">
        <div className={`${wrap} flex flex-col gap-4 md:flex-row md:items-center md:justify-between`}>
          <Logo variant="horizontal" className="h-7 w-auto" />
          <div data-cut className="flex flex-col gap-1 text-body text-muted">
            <p>Every rat has a long tail.</p>
            <p>Built for the Long Tail hackathon, CoinGecko × Superteam.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            <Link href="/how-it-works" className="inline-flex min-h-11 items-center underline underline-offset-4">
              How it works
            </Link>
            <Link href="/design" className="inline-flex min-h-11 items-center underline underline-offset-4">
              Design system
            </Link>
          </nav>
        </div>
      </footer>
      <Reveals />
      <Baton />
    </main>
  );
}
