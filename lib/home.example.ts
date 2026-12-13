/**
 * LT-54 · Dados de exemplo da home do editor (FICTÍCIOS, centavos inteiros).
 * Atalho até a LT-09 (persistência): a home lê isto no lugar do banco.
 */
import { feeCents, type Cents } from "./contract";

export type HomeJobState = "draft" | "sent" | "reserved" | "in_edit" | "preview" | "paid";
export type ClipColor = "teal" | "rose" | "mango";

export interface HomeClient {
  id: string;
  name: string;
  handle: string;
  initials: string;
  /** Jobs já feitos com este cliente (histórico de exemplo). */
  jobsCount: number;
  /** "Paga em dia": `onTime` de `paidJobs` pagamentos saíram no prazo. */
  paidJobs: number;
  onTime: number;
  /** Token que o cliente costuma usar. */
  token: string;
  /** AAAA-MM-DD */
  since: string;
}

/** O editor logado (exemplo). */
export const homeEditor = { name: "Rafa Lima", handle: "@rafacuts", initials: "RL" } as const;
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
  { id: "c_north", name: "Northside Coffee", handle: "@northsidecoffee", initials: "NC", jobsCount: 4, paidJobs: 3, onTime: 3, token: "USDC", since: "2026-09-02" },
  { id: "c_marlow", name: "Marlow & Co", handle: "@marlowco", initials: "M&", jobsCount: 7, paidJobs: 6, onTime: 5, token: "SOL", since: "2026-06-18" },
  { id: "c_kite", name: "Kite Fitness", handle: "@kitefit", initials: "KF", jobsCount: 1, paidJobs: 0, onTime: 0, token: "KMNO", since: "2026-12-01" },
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

/** Guardado agora e já pago ao editor (total menos a taxa de 2%), em centavos. */
export function homeTotals() {
  return {
    reservedCents: homeJobs.reduce((s, j) => s + j.reservedCents, 0),
    paidCents: homeJobs.filter((j) => j.state === "paid").reduce((s, j) => s + j.totalCents - feeCents(j.totalCents), 0),
  };
}
