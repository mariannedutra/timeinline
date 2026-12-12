"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { animate } from "animejs";
import { dur, ms, REDUCED } from "@/lib/motion";

const items = [
  ["What if the crypto price drops?", "The vault keeps a small safety margin, so the deal stays whole. If a token is too shaky, the vault says no before you pay.", "/how-it-works#margin"],
  ["What if I don't want an extra request?", "Say no. It disappears, and your original deal and price stay exactly the same.", "/how-it-works#fees"],
  ["How much does it cost?", "Nothing up front. When you approve the work, Timeinline keeps 2% (at least $1).", "/how-it-works#fees"],
  ["Is this real money?", "Not yet. This demo runs on Solana's test network, so no real money moves.", "/how-it-works#network"],
] as const;

// Native <details>; the body height is animated by hand, unless motion is reduced.
function toggle(e: MouseEvent<HTMLElement>) {
  if (window.matchMedia(REDUCED).matches) return;
  e.preventDefault();
  const d = e.currentTarget.parentElement as HTMLDetailsElement;
  const body = d.querySelector<HTMLElement>("[data-body]")!;
  const opening = !d.open;
  if (opening) d.open = true;
  const h = `${body.scrollHeight}px`;
  animate(body, {
    height: opening ? ["0px", h] : [h, "0px"],
    opacity: opening ? [0, 1] : [1, 0],
    duration: ms(dur.base),
    ease: "outQuad",
    onComplete: () => {
      body.style.height = body.style.opacity = "";
      if (!opening) d.open = false;
    },
  });
}

export function Faq() {
  return (
    <div className="flex flex-col border-t border-line">
      {items.map(([q, a, href], n) => (
        <details key={q} data-cut className="group border-b border-line transition-colors hover:border-ink">
          <summary
            onClick={toggle}
            className="flex min-h-11 cursor-pointer list-none items-center gap-4 py-6 transition-transform hover:translate-x-1 md:gap-8 md:py-8 [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-gold"
          >
            <span className="font-mono text-label uppercase text-muted">Q{String(n + 1).padStart(2, "0")}</span>
            <span className="flex-1 text-title font-medium">{q}</span>
            <span aria-hidden className="relative size-6 shrink-0 md:size-8">
              <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink" />
              <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-ink transition-transform group-open:rotate-90" />
            </span>
          </summary>
          <div data-body className="overflow-hidden">
            <p className="max-w-2xl text-body text-muted md:text-lg">{a}</p>
            <Link href={href} className="mb-6 inline-flex min-h-11 items-center text-body underline underline-offset-4 md:mb-8">
              How it works
            </Link>
          </div>
        </details>
      ))}
    </div>
  );
}
