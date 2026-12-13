export function Avatar({ initials, label, className = "size-9" }: { initials: string; label?: string; className?: string }) {
  return (
    <span
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-surface font-mono text-label text-ink ${className}`}
    >
      {initials}
    </span>
  );
}
