"use client";

import { Receipt } from "@/components/ui/Receipt";
import { homeEditor, type HomeClient, type HomeJob } from "@/lib/home.example";
import { initialJob } from "@/lib/job.example";
import { buildReceipt } from "@/lib/receipt.example";
import { useStoredJob } from "../store";

export function ReceiptView({ job, client }: { job: HomeJob; client: HomeClient }) {
  const stored = useStoredJob(job.id);
  if (stored === undefined) return <div aria-busy className="min-h-96" />;
  const s = stored ?? initialJob(job);
  // shortcut: sem banco (LT-09) o recibo mostra o estado desta aba; quem abre o link em outra aba vê o exemplo
  return <Receipt r={buildReceipt(s, job.title, client.name, homeEditor.name)} stage={s.status === "paid" ? "Paid" : "Not paid yet (sample)"} />;
}
