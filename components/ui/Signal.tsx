const levels = {
  ok: { dot: "bg-ok", text: "text-ok-ink", word: "Seguro" },
  warn: { dot: "bg-warn", text: "text-warn-ink", word: "Atenção" },
  risk: { dot: "bg-risk", text: "text-risk-ink", word: "Risco" },
} as const;

export function Signal({ level }: { level: keyof typeof levels }) {
  const l = levels[level];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 font-mono text-label uppercase ${l.text}`}
    >
      <span aria-hidden className={`size-2.5 rounded-full ${l.dot}`} />
      {l.word}
    </span>
  );
}
