import { notFound } from "next/navigation";
import { Suspense } from "react";
import { homeClients, homeJobs } from "@/lib/home.example";
import { sampleJob } from "@/lib/job.example";
import { JobRoom } from "./JobRoom";

// shortcut: só os jobs de exemplo existem até a LT-09 (persistência)
export const generateStaticParams = () => homeJobs.map((j) => ({ id: j.id }));

export async function generateMetadata({ params }: PageProps<"/jobs/[id]">) {
  const job = sampleJob((await params).id);
  return { title: `${job?.title ?? "Job"} — Timeinline` };
}

async function Room({ params }: { params: PageProps<"/jobs/[id]">["params"] }) {
  const job = sampleJob((await params).id);
  const client = homeClients.find((c) => c.id === job?.clientId);
  if (!job || !client) notFound();
  // Suspense: o papel vem de ?as= (useSearchParams) e a página continua estática
  return (
    <Suspense>
      <JobRoom job={job} client={client} />
    </Suspense>
  );
}

// Suspense around the params read keeps the static shell instant (Next 16 instant navigation)
export default function JobPage({ params }: PageProps<"/jobs/[id]">) {
  return (
    <Suspense fallback={<div aria-busy className="min-h-96" />}>
      <Room params={params} />
    </Suspense>
  );
}
