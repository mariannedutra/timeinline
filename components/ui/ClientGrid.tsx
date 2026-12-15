"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { dur, ease, FULL } from "@/lib/motion";
import { homeClients } from "@/lib/home.example";
import { ClientCard } from "./ClientCard";

export function ClientGrid() {
  const root = useRef<HTMLUListElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.from("[data-card]", { y: 16, opacity: 0, duration: dur.base, ease: ease.out, stagger: 0.07, clearProps: "transform,opacity" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <ul ref={root} aria-label="Your clients" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {homeClients.map((c) => (
        <li key={c.id} data-card className="min-w-0">
          <ClientCard client={c} href={`/clients/${c.handle.slice(1)}`} />
        </li>
      ))}
    </ul>
  );
}
