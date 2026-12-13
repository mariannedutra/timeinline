import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { Money } from "@/components/ui/Money";
import { NetworkTag } from "@/components/ui/NetworkTag";
import { feeCents } from "@/lib/contract";
import { homeClients, homeJobs, HOME_TODAY } from "@/lib/home.example";
import { Timeline } from "./Timeline";

export const metadata = { title: "Home — Timeinline" };

const date = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export default function HomePage() {
  const reserved = homeJobs.reduce((s, j) => s + j.reservedCents, 0);
  // o editor recebe o total menos a taxa de 2%
  const paid = homeJobs.filter((j) => j.state === "paid").reduce((s, j) => s + j.totalCents - feeCents(j.totalCents), 0);
  const next = homeJobs
    .filter((j) => j.state !== "paid" && j.deadline >= HOME_TODAY)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))[0];
  const nextClient = homeClients.find((c) => c.id === next?.clientId);

  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-[1120px] px-5 py-10 md:px-8 md:py-16">
        <h1 className="sr-only">Home</h1>
        <section aria-label="Your money" className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-label uppercase text-muted">Reserved for you</span>
            <Money value={reserved / 100} size="hero" tone="gold" />
          </div>
          <Link
            href="/proposal"
            className="inline-flex min-h-11 items-center justify-center self-start rounded-md bg-ink px-6 text-body font-medium text-paper transition duration-150 hover:-translate-y-px hover:brightness-110 active:translate-y-0 active:brightness-90 md:self-auto"
          >
            New proposal
          </Link>
        </section>

        <dl className="mt-8 grid gap-6 border-y border-line py-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="text-label uppercase text-muted">Paid out (USDC)</dt>
            <dd>
              <Money value={paid / 100} currency="USDC" size="md" tone="gold" />
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-label uppercase text-muted">Next deadline</dt>
            <dd className="text-title font-medium tracking-[-0.03em]">
              {next ? `${date(next.deadline)} · ${nextClient?.name}` : "Nothing due"}
            </dd>
          </div>
        </dl>

        <section aria-labelledby="timeline-h" className="mt-12">
          <h2 id="timeline-h" className="mb-6 text-title font-medium tracking-[-0.045em]">
            Your clients, on the clock
          </h2>
          <Timeline />
        </section>

        <p className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-2 text-label text-muted">
          <NetworkTag network="devnet" /> deposits and releases
          <NetworkTag network="mainnet" /> prices
          <span>Swap simulated. Sample data until saved proposals ship.</span>
        </p>
      </main>
    </>
  );
}
