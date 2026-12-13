export const usd = (c: number) => (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const card = "rounded-lg border border-line bg-surface p-5";
export const h2 = "text-label uppercase text-muted";
export const chip = "whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-label uppercase";
export const field =
  "min-h-11 w-full rounded-sm border border-line bg-surface px-3 text-body text-ink motion-safe:transition motion-safe:duration-150 focus:motion-safe:-translate-y-px";
