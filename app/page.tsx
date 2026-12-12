import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";
import { ChapterAddon, ChapterAsk, ChapterCrown, ChapterCut, ChapterVault } from "./landing/Chapters";
import { Faq } from "./landing/Faq";
import { Hero } from "./landing/Hero";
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
    <main>
      <Scrubber />
      <Hero />
      <ChapterAsk />
      <ChapterVault />
      <ChapterCut />
      <ChapterAddon />
      <ChapterCrown />

      <section className={`${wrap} grid gap-6 py-14 md:grid-cols-12 md:gap-10 md:py-20`}>
        <h2 className="text-title font-medium md:col-span-4">Questions before you deposit</h2>
        <div className="md:col-span-8">
          <Faq />
        </div>
      </section>

      <section className="border-t border-line">
        <div className={`${wrap} grid items-center gap-8 py-14 md:grid-cols-12 md:py-20`}>
          <div className="flex flex-col items-start md:col-span-8">
            <h2 className="mb-4 text-display font-medium tracking-[-0.045em]">Be a rat. Be a king.</h2>
            <p className="mb-8 max-w-xl text-body text-muted">Send your first proposal. The client sees three cuts and one price each.</p>
            <Link href={PROPOSAL_HREF} className={primary}>
              Send a proposal
            </Link>
          </div>
          <Mascot state="idle" className="mx-auto w-40 md:col-span-4 md:w-56" />
        </div>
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
