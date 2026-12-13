"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProposalForm } from "@/app/(app)/proposal/ProposalForm";
import type { HomeClient } from "@/lib/home.example";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

/** Botão + painel da proposta. Com `client`, os campos do cliente vêm preenchidos e travados. `?propose=1` abre sozinho. */
type Props = { client?: HomeClient; label?: string; variant?: "primary" | "gold" | "ghost" };

export function ProposeSheet(props: Props) {
  // Suspense: useSearchParams; o fallback é o próprio botão, para a página prerenderizada já trazê-lo
  return (
    <Suspense fallback={<Button variant={props.variant}>{props.label ?? "Create proposal"}</Button>}>
      <Inner {...props} />
    </Suspense>
  );
}

function Inner({ client, label = "Create proposal", variant }: Props) {
  const query = useSearchParams();
  const [open, setOpen] = useState(query.get("propose") === "1");
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)} aria-haspopup="dialog">
        {label}
      </Button>
      {open && (
        <Sheet title="New proposal" onClose={() => setOpen(false)}>
          <ProposalForm client={client} />
        </Sheet>
      )}
    </>
  );
}
