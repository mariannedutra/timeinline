// Fala do rei como grafite no muro. A única peça (com frases-assinatura) que usa `font-comic` (Sedgwick Ave Display).
// Preenchimento `ink` (creme no tema escuro, preto no claro) garante AA; a rosa é só decoração.
// A entrada é feita por quem usa (app/landing/bubble.ts), por isso o texto, a névoa e os pingos levam data-spray.
const drips = ["left-[30%] h-5", "left-[52%] h-8", "left-[69%] h-4"]; // near the middle: balanced text is narrower than the box

export function Bubble({ children, size = "title", className = "" }: { children: string; size?: "title" | "display"; className?: string }) {
  const sz = size === "display" ? "text-display max-w-[16ch]" : "max-w-[17rem] text-title md:text-[2.5rem]";
  return (
    <div data-bubble className={`relative inline-block -rotate-3 text-center ${className}`}>
      <span aria-hidden data-spray="mist" className="pointer-events-none absolute -inset-x-6 -inset-y-3 rounded-full bg-clip-rose opacity-35 blur-2xl" />
      <span
        data-spray="text"
        className={`relative block text-balance font-comic leading-[1.05] tracking-normal text-ink [paint-order:stroke_fill] [-webkit-text-stroke:3px_var(--brand-dark)] [text-shadow:3px_4px_0_var(--color-clip-rose)] ${sz}`}
      >
        {children}
      </span>
      {drips.map((d) => (
        <span key={d} aria-hidden data-spray="drip" className={`absolute top-[88%] w-1.5 origin-top rounded-b-full bg-ink ${d}`} />
      ))}
    </div>
  );
}
