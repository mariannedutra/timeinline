import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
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

      <section className={`${wrap} py-16 md:py-24`}>
        <h2 className="mb-8 text-title font-medium">Questions before you deposit</h2>
        <div className="max-w-3xl">
          <Faq />
        </div>
      </section>

      <section className={`${wrap} flex flex-col items-start py-24 md:py-32`}>
        <h2 className="mb-4 text-display font-medium tracking-[-0.045em]">Be a rat. Be a king.</h2>
        <p className="mb-8 max-w-xl text-body text-muted">Send your first proposal. The client sees three cuts and one price each.</p>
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
