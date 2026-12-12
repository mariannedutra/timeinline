"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { Bubble } from "@/components/ui/Bubble";
import { Logo } from "@/components/ui/Logo";
import { Runner } from "@/components/ui/Runner";
import { FULL } from "@/lib/motion";
import { hideBubble, popBubble } from "./bubble";
import { gsap, ScrollTrigger } from "./gsap";
import { wrap } from "./styles";

const PARK = 0.06; // runner stops this fraction of the width before the right edge
const ticks = (c: string) => `bg-[repeating-linear-gradient(90deg,var(--${c})_0_1px,transparent_1px_12px)]`;
const linkCls = "inline-flex min-h-11 items-center underline underline-offset-4";

// Once, when the footer shows: the king runs along the top border, a timecode ruler fills behind him (ink, not gold),
// the slogan sprays in. Reduced motion: no tween, runner parked at the right, ruler full, slogan visible.
export function Footer() {
  const root = useRef<HTMLElement>(null);
  const [running, setRunning] = useState(false);

  useGSAP(
    () => {
      const r = root.current!;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const q = <T extends HTMLElement>(s: string) => r.querySelector<T>(s)!;
        const [runner, fill, bubble] = [q("[data-runner]"), q("[data-fill]"), q("[data-bubble]")];
        const geo = () => {
          const w = r.clientWidth;
          const rw = runner.offsetWidth;
          return { dist: w * (1 - PARK) - rw, from: 100 - (rw / w) * 100 };
        };
        let { dist, from } = geo();
        gsap.set(runner, { x: -dist });
        gsap.set(fill, { clipPath: `inset(0 ${from}% 0 0)` });
        hideBubble(bubble);
        const st = ScrollTrigger.create({
          trigger: r,
          start: "top 92%",
          once: true,
          onEnter: () => {
            ({ dist, from } = geo());
            setRunning(true);
            popBubble(bubble, true, 300);
            gsap
              .timeline({ onComplete: () => setRunning(false) })
              .fromTo(runner, { x: -dist }, { x: 0, duration: 2.4, ease: "power1.out" }, 0)
              .fromTo(fill, { clipPath: `inset(0 ${from}% 0 0)` }, { clipPath: `inset(0 ${PARK * 100}% 0 0)`, duration: 2.4, ease: "power1.out" }, 0);
          },
        });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-x-clip border-t border-line py-10">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-px">
        <div className={`h-1.5 ${ticks("line")}`} />
        <div data-fill className={`absolute inset-0 border-t border-ink [clip-path:inset(0_6%_0_0)] ${ticks("ink")}`} />
      </div>
      <div data-runner className="pointer-events-none absolute bottom-full right-[6%] z-10">
        <Runner running={running} className="h-9 w-auto md:h-14" />
      </div>
      <div className={`${wrap} flex flex-col gap-6 md:flex-row md:items-center md:justify-between`}>
        <Logo variant="horizontal" className="h-7 w-auto" />
        <div className="flex flex-col items-center gap-3 pb-6 text-center md:items-start md:pb-0 md:text-left">
          <Bubble className="mb-8">Every rat has a long tail.</Bubble>
          <p data-cut className="text-body text-muted">
            Built for the Long Tail hackathon, CoinGecko × Superteam.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <Link href="/how-it-works" className={linkCls}>
            How it works
          </Link>
          <Link href="/design" className={linkCls}>
            Design system
          </Link>
        </nav>
      </div>
    </footer>
  );
}
