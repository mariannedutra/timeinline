export const dur = { fast: 0.16, base: 0.32, slow: 0.64, story: 1.2, idle: 4, run: 24 } as const;
export const ease = { out: "power3.out", inOut: "expo.inOut", snap: "back.out(1.6)", drop: "power2.in", settle: "elastic.out(1, 0.5)" } as const;
export const scrub = 0.6; // ScrollTrigger smoothing, in seconds (landing only)
export const scrubDrag = 1; // slower smoothing for the scripted cursor drag (never above 1.2)
export const ms = (s: number) => s * 1000; // anime.js takes milliseconds
export const REDUCED = "(prefers-reduced-motion: reduce)";
export const FULL = "(prefers-reduced-motion: no-preference)";
