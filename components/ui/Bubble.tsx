// Balão de fala do rei. A única peça que usa a fonte `font-comic` (Luckiest Guy).
// Não inclina: a entrada é um pop de escala feito por quem usa (app/landing/bubble.ts).
export function Bubble({ children, tail = "bottom", className = "" }: { children: string; tail?: "bottom" | "left"; className?: string }) {
  const t =
    tail === "bottom"
      ? "-bottom-[12px] left-1/2 -translate-x-1/2 border-b-[3px] border-r-[3px]"
      : "-left-[12px] top-1/2 -translate-y-1/2 border-b-[3px] border-l-[3px]";
  return (
    <div
      data-bubble
      className={`relative inline-block max-w-[17rem] rounded-lg border-[3px] border-brand-dark bg-cream px-4 py-2.5 text-center font-comic text-title leading-tight text-brand-dark ${className}`}
    >
      {children}
      <span aria-hidden className={`absolute size-5 rotate-45 border-brand-dark bg-cream ${t}`} />
    </div>
  );
}
