export function NetworkTag({ network }: { network: "devnet" | "mainnet" }) {
  return (
    <span className="inline-block rounded-sm border border-line px-2 py-0.5 font-mono text-label uppercase text-ink">
      {network === "devnet" ? "DEVNET" : "MAINNET · SÓ LEITURA"}
    </span>
  );
}
