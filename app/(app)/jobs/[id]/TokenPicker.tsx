"use client";

import { useState, type FormEvent, type MouseEvent } from "react";
import gsap from "gsap";
import { Button } from "@/components/ui/Button";
import { dur, ease, FULL } from "@/lib/motion";
import { card, field, h2 } from "./shared";

export const TOKENS = [
  { symbol: "SOL", mint: "So11111111111111111111111111111111111111112" },
  { symbol: "KMNO", mint: "KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS" },
  { symbol: "JUP", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" },
  { symbol: "BONK", mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
  { symbol: "WIF", mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm" },
  { symbol: "USDC", mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" },
] as const;
export const DEFAULT_MINT = TOKENS[1].mint;
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** Cliente escolhe com que token paga. Só escolhe: quem confere o token é a CoinGecko, via /api/price. */
export function TokenPicker({ mint, onPick }: { mint: string; onPick: (mint: string) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const pop = (el: Element) => {
    if (matchMedia(FULL).matches) gsap.fromTo(el, { scale: 0.9 }, { scale: 1, duration: dur.base, ease: ease.settle, clearProps: "transform" });
  };
  const check = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = text.trim();
    if (!BASE58.test(v)) return setError("That is not a Solana token address.");
    setError("");
    onPick(v);
    pop(e.currentTarget.querySelector("button")!);
  };
  return (
    <section aria-labelledby="pick-h" className={card}>
      <h2 id="pick-h" className="text-title font-medium tracking-[-0.045em]">Pay with any Solana token</h2>
      <p className="mt-1 text-muted">Pick what you hold. CoinGecko checks it before the vault takes it.</p>
      <div role="group" aria-labelledby="pick-h" className="mt-4 flex flex-wrap gap-2">
        {TOKENS.map((t) => (
          <button
            key={t.symbol}
            type="button"
            aria-pressed={mint === t.mint}
            onClick={(e: MouseEvent<HTMLButtonElement>) => { setError(""); onPick(t.mint); pop(e.currentTarget); }}
            className={`min-h-11 min-w-16 cursor-pointer rounded-md border px-4 font-mono font-medium ${mint === t.mint ? "border-ink bg-ink text-paper" : "border-line text-ink"}`}
          >
            {t.symbol}
          </button>
        ))}
      </div>
      <form onSubmit={check} className="mt-4 grid gap-2" noValidate>
        <label htmlFor="mint" className={h2}>Paste a token address</label>
        <div className="flex flex-wrap gap-2">
          <input
            id="mint"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? "mint-err" : undefined}
            autoComplete="off"
            spellCheck={false}
            className={`${field} min-w-0 flex-1 font-mono`}
          />
          <Button type="submit" variant="ghost">Check token</Button>
        </div>
        {error && <p id="mint-err" role="alert" className="text-small text-risk-ink">{error}</p>}
      </form>
    </section>
  );
}
