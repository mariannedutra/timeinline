import type { Metadata } from "next";
import { Mascot } from "@/components/ui/Mascot";
import { Baton } from "./landing/Baton";
import { ChapterAddon, ChapterAsk, ChapterCrown, ChapterCut, ChapterVault } from "./landing/Chapters";
import { Close } from "./landing/Close";
import { Faq } from "./landing/Faq";
import { Footer } from "./landing/Footer";
import { Hero } from "./landing/Hero";
import { Intro, IntroScript } from "./landing/Intro";
import { Reveals } from "./landing/Reveals";
import { Slogan } from "./landing/Slogan";
import { Scrubber } from "./landing/Scrubber";
import { wrap } from "./landing/styles";

const DESCRIPTOR = "Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.";

export const metadata: Metadata = {
  title: "Timeinline — Get paid like a king.",
  description: DESCRIPTOR,
  openGraph: { title: "Timeinline — Get paid like a king.", description: DESCRIPTOR },
};

export default function Home() {
  return (
    <main style={{ backgroundColor: "color-mix(in srgb, var(--paper), var(--surface) calc(var(--tone, 0) * 100%))" }}>
      <IntroScript />
      <Intro />
      <Scrubber />
      <Hero />
      <ChapterAsk />
      <ChapterVault />
      <ChapterCut />
      <ChapterAddon />
      <ChapterCrown />

      <Slogan />

      <Close />

      <section className={`${wrap} border-t border-line flex min-h-svh flex-col justify-center gap-8 py-14 md:py-20`}>
        <div className="flex items-center gap-4">
          <Mascot state="idle" className="w-20 shrink-0 md:w-28" />
          <h2 data-cut className="text-title font-medium">
            Quick answers
          </h2>
        </div>
        <Faq />
      </section>

      <Footer />
      <Reveals />
      <Baton />
    </main>
  );
}
