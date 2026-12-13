// LT-07 · Regras da proposta. Puro, sem React. Dinheiro só em centavos inteiros.
import { feeCents, type Cents } from "./contract";

export interface ProposalInput {
  /** Quem compra: nome e contato (@handle ou e-mail). */
  client: { name: string; contact: string };
  title: string;
  quantity: number;
  format: string;
  maxDurationMin: number;
  unitPriceCents: Cents;
  /** Data ISO (AAAA-MM-DD ou com horário). */
  deadline: string;
  revisions: number;
  wallet: string;
  selection?: { enabled: boolean; priceCents: Cents };
}

export function proposalTotals(i: ProposalInput) {
  const cutsCents = i.quantity * i.unitPriceCents;
  const selectionCents = i.selection?.enabled ? i.selection.priceCents : 0;
  const totalCents = cutsCents + selectionCents;
  const fee = feeCents(totalCents);
  return { cutsCents, selectionCents, totalCents, feeCents: fee, editorNetCents: totalCents - fee };
}

const WALLET = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const CONTACT = /^(@[A-Za-z0-9_.]{2,30}|[^\s@]+@[^\s@]+\.[^\s@]+)$/;
const isCents = (n: number) => Number.isInteger(n) && n >= 0;

/** Mapa campo → mensagem. Vazio = válido. `now` injetável para teste. */
export function validateProposal(i: ProposalInput, now = new Date()): Record<string, string> {
  const e: Record<string, string> = {};
  if (!i.client.name.trim()) e.clientName = "Add the client's name.";
  if (!CONTACT.test(i.client.contact.trim())) e.clientContact = "Use a @handle or an email, like @northsidecoffee.";
  if (!i.title.trim()) e.title = "Add a title.";
  if (!Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 20)
    e.quantity = "Use a whole number from 1 to 20.";
  if (!i.format.trim()) e.format = "Describe the format.";
  if (!Number.isInteger(i.maxDurationMin) || i.maxDurationMin < 1)
    e.maxDurationMin = "Use a whole number of minutes, 1 or more.";
  if (!isCents(i.unitPriceCents)) e.unitPriceCents = "Use a valid price, like 90 or 90.50.";
  if (i.selection?.enabled && !isCents(i.selection.priceCents))
    e.selectionPriceCents = "Use a valid price, like 30 or 30.50.";
  if (!Number.isInteger(i.revisions) || i.revisions < 0) e.revisions = "Use a whole number, 0 or more.";
  const d = new Date(i.deadline);
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (!i.deadline || Number.isNaN(d.getTime())) e.deadline = "Pick a delivery date.";
  else if (i.deadline.slice(0, 10) < today) e.deadline = "Pick today or a future date.";
  if (!WALLET.test(i.wallet)) e.wallet = "Enter a valid Solana wallet address (base58, 32 to 44 characters).";
  return e;
}
