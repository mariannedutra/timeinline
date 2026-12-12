const tones = ["bg-clip-teal", "bg-clip-rose", "bg-clip-mango", "bg-clip-teal", "bg-clip-rose"];
const stroke = { strokeWidth: 1.6, strokeLinejoin: "round" } as const;

// Cursor roteirizado do capítulo: seta que vira mão ao agarrar a barra de título. Só desktop; começa invisível.
export function Cursor({ n, className = "left-[15%] top-3" }: { n: number; className?: string }) {
  return (
    <div aria-hidden data-cursor className={`pointer-events-none absolute ${className} z-20 hidden opacity-0 md:block`}>
      <svg viewBox="0 0 26 26" className="relative size-7 overflow-visible">
        <path data-arrow d="M4 2.5v17l4.6-4.1 3 6.6 3.2-1.4-3-6.5H18.5z" className="fill-brand-dark stroke-cream" {...stroke} />
        <path
          data-hand
          style={{ opacity: 0 }}
          d="M6 12V8.5a1.7 1.7 0 0 1 3.4 0V7a1.7 1.7 0 0 1 3.4 0v.8a1.7 1.7 0 0 1 3.4 0V9a1.7 1.7 0 0 1 3.4 0v6.5c0 4-2.6 7-6.6 7h-1.2c-3 0-4.6-1.4-6.2-4l-2.6-4.2a1.5 1.5 0 0 1 2.5-1.6L6 15z"
          className="fill-brand-dark stroke-cream"
          {...stroke}
        />
      </svg>
      <span className={`absolute left-6 top-6 rounded-sm px-1.5 font-mono text-label text-on-clip ${tones[n - 1]}`}>King</span>
    </div>
  );
}
