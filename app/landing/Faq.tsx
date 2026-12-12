"use client";

import type { MouseEvent } from "react";
import { animate } from "animejs";
import { dur, ms, REDUCED } from "@/lib/motion";

const items = [
  ["What if the token drops before the deadline?", "The margin comes from 30 days of volatility, so the vault holds more than the deal needs. If the token is too shaky, the signal turns red and the vault refuses it."],
  ["What happens to an add-on I refuse?", "It is cut loose. The original scope stays untouched, and so does its price."],
  ["What does it cost?", "2% on release, with a $1.00 minimum. Nothing up front."],
  ["Is this real money?", "Not yet. Deposits, release, fee and memo run on Solana devnet. Prices are read from mainnet, read only. The swap is simulated."],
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
      {items.map(([q, a]) => (
        <details key={q} className="border-b border-line">
          <summary onClick={toggle} className="flex min-h-11 cursor-pointer items-center py-3 text-body font-medium focus-visible:outline-2 focus-visible:outline-gold">
            {q}
          </summary>
          <div data-body className="overflow-hidden">
            <p className="max-w-2xl pb-4 text-body text-muted">{a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
