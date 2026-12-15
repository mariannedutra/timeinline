"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { Mascot } from "@/components/ui/Mascot";
import { FULL, dur, ease } from "@/lib/motion";
import { Sewer } from "./Sewer";
import { gsap } from "./gsap";
import { PROPOSAL_HREF, primary, wrap } from "./styles";

// Fechamento no esgoto. Título, texto e botão entram juntos pela esquerda quando a seção chega a 70% da tela.
export function Close() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.from("[data-in]", {
          x: -40,
          opacity: 0,
          duration: dur.slow,
          ease: ease.out,
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="close" className="relative overflow-hidden border-t border-line">
      <Sewer />
      <div className={`${wrap} relative grid min-h-svh content-center gap-8 py-14 md:grid-cols-12 md:items-start md:py-20`}>
        <div className="flex flex-col items-start md:col-span-8">
          <h2 data-in className="mb-4 text-balance font-comic text-4xl font-normal md:text-6xl tracking-normal">
            Be a rat. Be a king.
          </h2>
          <p data-in className="mb-8 max-w-xl text-body text-muted">
            Send your first proposal. Your editor sees the price for each cut.
          </p>
          {/* wrapper takes the tween: the button's own CSS transition on opacity/transform fights gsap */}
          <div data-in>
            <Link href={PROPOSAL_HREF} className={primary}>
              Send a proposal
            </Link>
          </div>
        </div>
        <Mascot state="idle" className="mx-auto w-40 md:col-span-4 md:w-56" />
      </div>
    </section>
  );
}
