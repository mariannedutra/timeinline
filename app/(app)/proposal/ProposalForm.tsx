"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/Button";
import { ClientCard } from "@/components/ui/ClientCard";
import { Mascot } from "@/components/ui/Mascot";
import type { HomeClient } from "@/lib/home.example";
import { dur, ease, FULL } from "@/lib/motion";
import { Money } from "@/components/ui/Money";
import { exampleJobView } from "@/lib/contract.example";
import { proposalTotals, validateProposal, type ProposalInput } from "@/lib/proposal";

const plan = exampleJobView.stages[0];
const cut = plan.items[0];
const pick = plan.items[1];

// Dólares digitados → centavos. NaN se não for valor com até 2 casas.
const toCents = (s: string) => (/^\d+(\.\d{1,2})?$/.test(s.trim()) ? Math.round(Number(s) * 100) : NaN);
const toInt = (s: string) => (/^-?\d+$/.test(s.trim()) ? Number(s) : NaN);
const usd = (c: number) => (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

const input =
  "min-h-11 w-full rounded-sm border border-line bg-surface px-3 text-body text-ink aria-[invalid=true]:border-risk motion-safe:transition motion-safe:duration-150 focus:motion-safe:-translate-y-px";

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-label uppercase text-muted">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-d`} className="text-label text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-d`} className="text-sm text-risk-ink">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProposalForm({ client }: { client?: HomeClient } = {}) {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const cheer = useRef<HTMLDivElement>(null);
  // celebra o envio (não o pagamento): o rei só pula, sem ouro
  useGSAP(
    () => {
      if (!sent) return;
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.fromTo("[data-cheer]", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: dur.base, ease: ease.snap });
        gsap.to("[data-cheer]", { y: -12, duration: dur.base, ease: ease.out, yoyo: true, repeat: 3, delay: dur.base });
      });
      return () => mm.revert();
    },
    { scope: cheer, dependencies: [sent] },
  );
  const [f, setF] = useState({
    clientName: client?.name ?? "Northside Coffee",
    clientContact: client?.handle ?? "@northsidecoffee",
    title: "Three vertical cuts for the launch",
    quantity: String(cut.quantity),
    format: "Vertical 9:16, subtitled",
    maxDurationMin: "1",
    unit: String(cut.unitCents / 100),
    deadline: plan.deadline.slice(0, 10),
    revisions: String(plan.revisionLimit),
    wallet: "",
    selOn: true,
    selPrice: String(pick.unitCents / 100),
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: k === "selOn" ? e.target.checked : e.target.value });

  const data: ProposalInput = {
    client: { name: f.clientName.trim(), contact: f.clientContact.trim() },
    title: f.title,
    quantity: toInt(f.quantity),
    format: f.format,
    maxDurationMin: toInt(f.maxDurationMin),
    unitPriceCents: toCents(f.unit),
    deadline: f.deadline,
    revisions: toInt(f.revisions),
    wallet: f.wallet.trim(),
    selection: { enabled: f.selOn, priceCents: toCents(f.selPrice) },
  };
  const errors = validateProposal(data);
  const valid = Object.keys(errors).length === 0;
  // totais só dependem de preço e quantidade: aparecem mesmo com a carteira ainda vazia
  const priced = !errors.quantity && !errors.unitPriceCents && !errors.selectionPriceCents;
  const t = priced ? proposalTotals(data) : null;
  const rate = exampleJobView.usdBrl;
  const firstName = data.client.name.split(/\s+/)[0];
  const sendLabel = firstName ? `Send to ${firstName}` : "Send proposal";

  const p = (id: keyof typeof f, key: string) => ({
    id,
    value: f[id] as string,
    onChange: set(id),
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `${id}-d` : undefined,
    className: input,
  });

  if (sent)
    return (
      <div ref={cheer} role="status" className="mt-10 flex flex-col items-center gap-3 py-8 text-center">
        <div data-cheer>
          <Mascot className="h-40 w-auto" />
        </div>
        <p className="text-title font-medium tracking-[-0.03em]">Proposal sent.</p>
        <p className="text-muted">{firstName} sees three cuts and one price each. Nothing is paid yet.</p>
      </div>
    );

  return (
    <form
      noValidate
      className="mt-10 grid gap-8 md:grid-cols-[1fr_360px]"
      onSubmit={(e) => {
        e.preventDefault();
        // atalho até a LT-10 gravar a proposta: só navega para o exemplo
        if (!valid) return;
        setSent(true);
        setTimeout(() => router.push("/proposal/example"), 1600);
      }}
    >
      <div className="grid min-w-0 gap-5 sm:grid-cols-2">
        {client ? (
          <div className="sm:col-span-2">
            <ClientCard client={client} />
          </div>
        ) : (
          <fieldset className="grid min-w-0 gap-5 rounded-lg border border-line bg-surface p-4 sm:col-span-2 sm:grid-cols-2">
            <legend className="px-2 text-label uppercase text-muted">To</legend>
            <Field id="clientName" label="Client name" error={errors.clientName}>
              <input type="text" autoComplete="off" {...p("clientName", "clientName")} />
            </Field>
            <Field id="clientContact" label="Client handle or email" error={errors.clientContact}>
              <input type="text" autoComplete="off" spellCheck={false} {...p("clientContact", "clientContact")} />
            </Field>
          </fieldset>
        )}
        <div className="sm:col-span-2">
          <Field id="title" label="Title" error={errors.title}>
            <input type="text" {...p("title", "title")} />
          </Field>
        </div>
        <Field id="quantity" label="Cuts" error={errors.quantity}>
          <input type="text" inputMode="numeric" {...p("quantity", "quantity")} />
        </Field>
        <Field id="unit" label="Price per cut (USD)" error={errors.unitPriceCents}>
          <input type="text" inputMode="decimal" {...p("unit", "unitPriceCents")} />
        </Field>
        <Field id="format" label="Format" error={errors.format}>
          <input type="text" {...p("format", "format")} />
        </Field>
        <Field id="maxDurationMin" label="Max length (min)" error={errors.maxDurationMin}>
          <input type="text" inputMode="numeric" {...p("maxDurationMin", "maxDurationMin")} />
        </Field>
        <Field id="deadline" label="Delivery date" error={errors.deadline}>
          <input type="date" {...p("deadline", "deadline")} />
        </Field>
        <Field id="revisions" label="Revision rounds" error={errors.revisions}>
          <input type="text" inputMode="numeric" {...p("revisions", "revisions")} />
        </Field>
        <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:col-span-2">
          <label className="flex min-h-11 items-center gap-3 text-body">
            <input type="checkbox" checked={f.selOn} onChange={set("selOn")} className="size-5" />
            Clip selection (optional line)
          </label>
          {f.selOn && (
            <Field id="selPrice" label="Selection price (USD)" error={errors.selectionPriceCents}>
              <input type="text" inputMode="decimal" {...p("selPrice", "selectionPriceCents")} />
            </Field>
          )}
        </div>
        <div className="sm:col-span-2">
          <Field
            id="wallet"
            label="Your Solana wallet (receives USDC)"
            error={errors.wallet}
            hint="Devnet for the demo. Paste a base58 address."
          >
            <input type="text" autoComplete="off" spellCheck={false} {...p("wallet", "wallet")} className={`${input} font-mono`} />
          </Field>
        </div>
      </div>

      <aside aria-label="Totals" className="flex min-w-0 flex-col gap-3 self-start rounded-lg border border-line bg-surface p-5">
        {!errors.clientName && !errors.clientContact && (
          <span className="self-start rounded-full border border-line px-3 py-1 text-label text-ink">
            Sending to {data.client.name} · {data.client.contact}
          </span>
        )}
        <span className="text-label uppercase text-muted">Client pays</span>
        <Money value={(t?.totalCents ?? 0) / 100} size="lg" tone="gold" />
        {t && rate && (
          <p className="text-label text-muted">
            ≈ R$ {((t.totalCents / 100) * Number(rate.rate)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{" "}
            · estimate at {rate.rate} BRL/USD · source: CoinGecko
          </p>
        )}
        <dl className="mt-2 grid gap-1 border-t border-line pt-3 text-body">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">2% fee on release</dt>
            <dd className="font-mono tabular-nums">{t ? usd(t.feeCents) : "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>You receive</dt>
            <dd className="font-mono tabular-nums">{t ? usd(t.editorNetCents) : "—"}</dd>
          </div>
        </dl>
        <Button type="submit" disabled={!valid} className="mt-2 w-full">
          {sendLabel}
        </Button>
        {!valid && <p className="text-label text-muted">Fix the highlighted fields to send.</p>}
      </aside>
    </form>
  );
}
