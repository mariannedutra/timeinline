import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { ProposalForm } from "./ProposalForm";

export const metadata = { title: "New proposal — Timeinline" };

export default function ProposalPage() {
  return (
    <>
      <AppHeader />
    <main className="mx-auto w-full max-w-[1120px] px-5 py-16 md:px-8 md:py-24">
      <h1 className="text-title font-medium tracking-[-0.045em]">Be a rat. Be a king.</h1>
      <p className="mt-2 max-w-prose text-muted">
        Three cuts, one price each. The client sees exactly what they pay for.
      </p>
      {/* Suspense: o formulário lê a data de hoje, que não pode ser prerenderizada */}
      <Suspense fallback={<p className="mt-10 text-muted">Loading…</p>}>
        <ProposalForm />
      </Suspense>
    </main>
    </>
  );
}
