"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Logo } from "@/components/ui/Logo";
import { ease } from "@/lib/motion";
import { gsap } from "./gsap";

// Brand intro on the first visit of the session: the symbol pops in at the centre of the screen, then the wordmark slides
// out from behind it while the lockup recentres, then the curtain wipes up onto the hero.
// It only shows when the inline script below sets html[data-intro=play] (first visit, motion allowed); otherwise CSS keeps it
// hidden, so no JS, reduced motion and repeat visits never see a blank screen.
export const INTRO_S = 2.1; // when the curtain is half gone: the hero entrance waits this long
const SCRIPT = `try{var d=document.documentElement;if(!sessionStorage.getItem("tl-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="play";sessionStorage.setItem("tl-intro","1")}}catch(e){}`;
const SPLIT = 20.5; // keep in sync with the start states in globals.css. % of the horizontal logo where the symbol ends and the wordmark begins (viewBox 477 wide, symbol ~93)

export function IntroScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}

export function Intro() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (document.documentElement.dataset.intro !== "play") return;
      const q = gsap.utils.selector(root);
      const tc = q("[data-tc]")[0] as HTMLElement;
      const clock = { f: 0 };
      gsap
        .timeline({ onComplete: () => delete document.documentElement.dataset.intro })
        // start states also live in globals.css (painted before hydration); x: 0 drops the CSS translate gsap would add on top
        .fromTo(q("[data-sym]"), { scale: 0, rotation: -25, transformOrigin: "10% 55%" }, { scale: 1, rotation: 0, duration: 0.55, ease: ease.snap }, 0.1)
        .fromTo(q("[data-lockup]"), { x: 0, xPercent: 50 - SPLIT / 2 }, { xPercent: 0, duration: 0.75, ease: ease.inOut }, 0.75)
        .fromTo(q("[data-word]"), { x: 0, xPercent: -(100 - SPLIT) }, { xPercent: 0, duration: 0.75, ease: ease.inOut }, 0.75)
        .to(clock, { f: 60, duration: 2.5, ease: "none", onUpdate: () => (tc.textContent = `00:00:0${Math.floor(clock.f / 24)}:${String(Math.floor(clock.f % 24)).padStart(2, "0")}`) }, 0)
        .to(q("[data-lockup],[data-tc]"), { y: -28, opacity: 0, duration: 0.4, ease: "power2.in" }, 1.85)
        .to(root.current, { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: ease.inOut }, 1.9);
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="intro fixed inset-0 z-[60] flex-col items-center justify-center gap-6 bg-paper">
      <div data-lockup className="relative h-[min(18vw,5.5rem)] md:h-[min(11vw,11rem)]" style={{ aspectRatio: "477 / 100" }}>
        {/* wordmark: the box clips at the symbol's edge, the logo slides inside it, so the name comes out from behind the symbol */}
        <div className="absolute inset-0" style={{ clipPath: `inset(-10% -10% -10% ${SPLIT}%)` }}>
          <div data-word className="h-full">
            <Logo variant="horizontal" className="h-full w-auto" />
          </div>
        </div>
        <div data-sym className="absolute inset-0" style={{ clipPath: `inset(-10% ${100 - SPLIT}% -10% -10%)` }}>
          <Logo variant="horizontal" className="h-full w-auto" />
        </div>
      </div>
      <p data-tc className="font-mono text-label tabular-nums text-muted md:text-body">00:00:00:00</p>
    </div>
  );
}
