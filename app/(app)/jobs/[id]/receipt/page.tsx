import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { homeClients, homeJobs } from "@/lib/home.example";
import { sampleJob } from "@/lib/job.example";
import { ShareX } from "@/components/ui/ShareX";
import { ReceiptView } from "./ReceiptView";

export const generateStaticParams = () => homeJobs.map((j) => ({ id: j.id }));

export async function generateMetadata({ params }: PageProps<"/jobs/[id]/receipt">) {
  const job = sampleJob((await params).id);
  const title = `Receipt, ${job?.title ?? "job"} — Timeinline`;
  const description = "Paid in full, on-chain. Prices: CoinGecko (mainnet, read-only). Payment: Solana devnet.";
  return { title, description, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } };
}

async function Content({ params }: { params: PageProps<"/jobs/[id]/receipt">["params"] }) {
  const { id } = await params;
  const job = sampleJob(id);
  const client = homeClients.find((c) => c.id === job?.clientId);
  if (!job || !client) notFound();
  return (
    <>
      <h1 className="sr-only">Receipt for {job.title}</h1>
      <ReceiptView job={job} client={client} />
      <ShareX text={`Paid in full, on-chain. $${job.totalCents / 100}.`} path={`/jobs/${job.id}/receipt`} />
      <p className="mt-8 text-center">
        <Link href={`/jobs/${job.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Back to the job</Link>
      </p>
    </>
  );
}

export default function ReceiptPage({ params }: PageProps<"/jobs/[id]/receipt">) {
  return (
    <Suspense fallback={<div aria-busy className="min-h-96" />}>
      <Content params={params} />
    </Suspense>
  );
}
