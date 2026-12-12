"use client";

import { useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/Button";
import { Mascot, type MascotState } from "@/components/ui/Mascot";
import { MoneyLine } from "@/components/ui/MoneyLine";
import { dur, ease, FULL } from "@/lib/motion";

// One entrance on load. Hidden state is set inside matchMedia only, so content shows without JS or under reduced motion.
export function HeroReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.from("[data-reveal]", { opacity: 0, y: 12, duration: dur.base, ease: ease.out, stagger: 0.06 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}

export function HowDemo() {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [mascot, setMascot] = useState<MascotState>("idle");
  const go = (s: 0 | 1 | 2, m: MascotState) => {
    setStage(s);
    setMascot(m);
  };
  return (
    <div className="grid gap-8 md:grid-cols-12 md:items-start md:gap-6">
      <div className="flex flex-col gap-4 md:col-span-7">
        <div className="-mx-3 rounded-lg border border-line bg-surface md:mx-0 md:p-4">
          <MoneyLine stage={stage} />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="gold" disabled={stage !== 0} onClick={() => go(1, "guarding")}>
            Deposit $300
          </Button>
          <Button variant="gold" disabled={stage !== 1} onClick={() => go(2, "releasing")}>
            Release payment
          </Button>
          <Button variant="ghost" disabled={stage !== 1} onClick={() => setMascot("refusing")}>
            Refuse add-on
          </Button>
          <Button variant="ghost" onClick={() => go(0, "idle")}>
            Reset
          </Button>
        </div>
        <p className="text-label uppercase text-muted">
          Demo only. In the product, the server moves the money, never the click.
        </p>
      </div>
      <Mascot state={mascot} className="mx-auto w-32 md:col-span-5 md:w-40" />
    </div>
  );
}
