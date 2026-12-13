/**
 * LT-54 · Dados de exemplo da home do editor (FICTÍCIOS, centavos inteiros).
 * Atalho até a LT-09 (persistência): a home lê isto no lugar do banco.
 */
import type { Cents } from "./contract";

export type HomeJobState = "draft" | "sent" | "reserved" | "in_edit" | "preview" | "paid";
export type ClipColor = "teal" | "rose" | "mango";

export interface HomeClient {
  id: string;
  name: string;
  handle: string;
}
export interface HomeAddOn {
  id: string;
  title: string;
  cents: Cents;
  /** AAAA-MM-DD */
  start: string;
  deadline: string;
}
export interface HomeJob {
  id: string;
  clientId: string;
  title: string;
  state: HomeJobState;
  /** AAAA-MM-DD */
  start: string;
  deadline: string;
  totalCents: Cents;
  /** Valor guardado no cofre agora (0 antes do depósito e depois da liberação). */
  reservedCents: Cents;
  /** Cor de clipe: só decoração, nunca estado. */
  color: ClipColor;
  declinedAddOn?: HomeAddOn;
}

/** "Hoje" fixo para o exemplo ficar estável. */
export const HOME_TODAY = "2026-12-13";
/** Janela da timeline: 12 dias a partir de `start`. */
export const HOME_WINDOW = { start: "2026-12-09", days: 12 } as const;

export const STATE_LABEL: Record<HomeJobState, string> = {
  draft: "Draft",
  sent: "Sent",
  reserved: "Reserved",
  in_edit: "In edit",
  preview: "Preview sent",
  paid: "Paid",
};

export const homeClients: HomeClient[] = [
  { id: "c_north", name: "Northside Coffee", handle: "@northsidecoffee" },
  { id: "c_marlow", name: "Marlow & Co", handle: "@marlowco" },
  { id: "c_kite", name: "Kite Fitness", handle: "@kitefit" },
];

export const homeJobs: HomeJob[] = [
  {
    // o job do plano: US$ 300 = 3 × 90 + 30
    id: "job_plan",
    clientId: "c_north",
    title: "Three vertical cuts for the launch",
    state: "reserved",
    start: "2026-12-12",
    deadline: "2026-12-15",
    totalCents: 3 * 9000 + 3000,
    reservedCents: 30000,
    color: "teal",
    declinedAddOn: { id: "add_70", title: "Extra cut", cents: 7000, start: "2026-12-14", deadline: "2026-12-15" },
  },
  {
    id: "job_pod",
    clientId: "c_marlow",
    title: "Podcast teaser pack",
    state: "in_edit",
    start: "2026-12-10",
    deadline: "2026-12-18",
    totalCents: 45000,
    reservedCents: 45000,
    color: "rose",
  },
  {
    id: "job_reel",
    clientId: "c_marlow",
    title: "Brand reel v1",
    state: "paid",
    start: "2026-12-09",
    deadline: "2026-12-11",
    totalCents: 120000,
    reservedCents: 0,
    color: "mango",
  },
  {
    id: "job_gym",
    clientId: "c_kite",
    title: "Gym promo, two cuts",
    state: "sent",
    start: "2026-12-17",
    deadline: "2026-12-20",
    totalCents: 18000,
    reservedCents: 0,
    color: "teal",
  },
];
