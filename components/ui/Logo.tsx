const files = {
  simbolo: { escuro: "simbolo", claro: "simbolo", w: 580, h: 640 },
  horizontal: { escuro: "logo-horizontal-escuro", claro: "logo-horizontal-claro", w: 477, h: 100 },
  vertical: { escuro: "logo-vertical-escuro", claro: "logo-vertical-claro", w: 116, h: 141 },
} as const;

export function Logo({
  variant = "horizontal",
  className = "",
}: {
  variant?: keyof typeof files;
  className?: string;
}) {
  const f = files[variant];
  return (
    <picture>
      <source media="(prefers-color-scheme: light)" srcSet={`/brand/${f.claro}.svg`} />
      <img src={`/brand/${f.escuro}.svg`} width={f.w} height={f.h} alt="Timeinline" className={className} />
    </picture>
  );
}
