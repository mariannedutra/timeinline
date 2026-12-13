import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClientCard } from "@/components/ui/ClientCard";
import { ProposeSheet } from "@/components/ui/ProposeSheet";
import { homeClients } from "@/lib/home.example";
import { Timeline } from "../../home/Timeline";

export const generateStaticParams = () => homeClients.map((c) => ({ handle: c.handle.slice(1) }));

export async function generateMetadata({ params }: PageProps<"/clients/[handle]">) {
  const { handle } = await params;
  const c = homeClients.find((x) => x.handle === `@${handle}`);
  return { title: `${c?.name ?? "Client"} — Timeinline` };
}

async function Client({ params }: { params: PageProps<"/clients/[handle]">["params"] }) {
  const { handle } = await params;
  const c = homeClients.find((x) => x.handle === `@${handle}`);
  if (!c) notFound();
  return (
    <>
      <h1 className="sr-only">{c.name}</h1>
      <ClientCard client={c} />
      <div className="mt-6">
        <ProposeSheet client={c} label="Send proposal" />
      </div>
      <section aria-labelledby="cj" className="mt-12">
        <h2 id="cj" className="mb-6 text-title font-medium tracking-[-0.045em]">
          Jobs with {c.name}
        </h2>
        <Timeline clientId={c.id} />
        <p className="mt-6 text-label text-muted">Sample data until saved proposals ship.</p>
      </section>
    </>
  );
}

// Suspense around the params read keeps the static shell instant (Next 16 instant navigation)
export default function ClientPage({ params }: PageProps<"/clients/[handle]">) {
  return (
    <Suspense fallback={<div aria-busy className="min-h-96" />}>
      <Client params={params} />
    </Suspense>
  );
}
