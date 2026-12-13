"use client";

import { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { dur, ease, FULL } from "@/lib/motion";

/** "Share on X": opens the X composer with the receipt link, whose card is the generated image. */
export function ShareX({ text, path }: { text: string; path: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  // The absolute URL needs the real origin, known only in the browser (empty on the server).
  const origin = useSyncExternalStore(() => () => {}, () => location.origin, () => "");
  const href = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(origin + path)}`;

  // Tap delight like the other buttons; skipped under prefers-reduced-motion.
  const pop = () => {
    const mm = gsap.matchMedia();
    mm.add(FULL, () => void gsap.fromTo(ref.current, { scale: 0.94 }, { scale: 1, duration: dur.base, ease: ease.snap, clearProps: "transform", onComplete: () => mm.revert() }));
  };

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={pop}
      className="mx-auto mt-6 flex min-h-11 w-full max-w-md cursor-pointer items-center justify-center rounded-md border-x border-t border-b-4 border-gold border-b-gold-ink bg-gold px-5 text-body font-medium text-on-gold motion-safe:transition motion-safe:duration-150 hover:brightness-110 active:translate-y-0.5 active:border-b-2 active:brightness-90"
    >
      Share on X<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
