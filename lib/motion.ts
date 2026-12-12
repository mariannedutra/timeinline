export const dur = { fast: 0.16, base: 0.32, slow: 0.64, story: 1.2 } as const;
export const ease = { out: "power3.out", inOut: "expo.inOut", snap: "back.out(1.6)" } as const;
export const REDUCED = "(prefers-reduced-motion: reduce)";
export const FULL = "(prefers-reduced-motion: no-preference)";
