import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { homeTotals } from "@/lib/home.example";

export const metadata = { title: "Wallet — Timeinline" };

export default function WalletPage() {
  const { reservedCents, paidCents } = homeTotals();
  return (
    <>
      <h1 className="text-title font-medium tracking-[-0.045em]">Wallet</h1>
      <p className="mt-2 text-label text-muted">Sample data until saved proposals ship.</p>
      <dl className="mt-8 grid gap-6 border-y border-line py-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <dt className="text-label uppercase text-muted">Reserved for you</dt>
          <dd>
            <Money value={reservedCents / 100} size="md" tone="gold" />
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-label uppercase text-muted">Paid out (USDC)</dt>
          <dd>
            <Money value={paidCents / 100} currency="USDC" size="md" tone="gold" />
          </dd>
        </div>
      </dl>
      <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-label text-muted">
        <NetworkTag network="devnet" /> deposits and releases
        <NetworkTag network="mainnet" /> prices
        <span>Swap simulated. Test money only.</span>
      </p>
    </>
  );
}
