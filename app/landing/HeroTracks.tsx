const tones = ["bg-clip-teal", "bg-clip-rose", "bg-clip-mango"] as const;

// Three depth layers of thin timeline tracks behind the hero. `rows` are y positions in %, `h` the clip height in px, `op` the clip opacity.
// Each layer holds its rows twice, side by side, so the loop (-50%) is seamless. Decoration only; Hero.tsx moves them.
const layers = [
  { rows: [14, 40], h: 10, op: "opacity-10", ticks: "opacity-15" },
  { rows: [27, 63], h: 14, op: "opacity-15", ticks: "opacity-25" },
  { rows: [50, 82], h: 20, op: "opacity-25", ticks: "opacity-40" },
];

function clips(seed: number) {
  const out: { x: number; len: number; tone: string }[] = [];
  let i = seed;
  for (let x = 2; x < 90; ) {
    i = (Math.imul(i, 1103515245) + 12345) & 0x7fffffff;
    const len = 6 + ((i >> 8) % 12);
    out.push({ x, len, tone: tones[(i >> 12) % 3] });
    x += len + 4 + ((i >> 4) % 14);
  }
  return out;
}

export function HeroTracks() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-screen -translate-x-1/2 overflow-hidden">
      {layers.map((l, k) => (
        <div key={k} data-layer className="absolute inset-y-0 left-0 flex w-[200%]">
          {[0, 1].map((half) => (
            <div key={half} className="relative w-1/2">
              {l.rows.map((y, r) => (
                <div key={r} className="absolute inset-x-0" style={{ top: `${y}%` }}>
                  <div className="border-t border-line" />
                  <div className={`h-1.5 bg-[repeating-linear-gradient(90deg,var(--brand-dark)_0_1px,transparent_1px_14px)] ${l.ticks}`} />
                  {clips(k * 31 + r * 7 + 3).map((c, n) => (
                    <span key={n} className={`absolute rounded-sm ${c.tone} ${l.op}`} style={{ left: `${c.x}%`, width: `${c.len}%`, top: 8, height: l.h }} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
