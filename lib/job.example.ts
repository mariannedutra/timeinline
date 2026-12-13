/**
 * LT-10/11/12 · Estado de exemplo da página do trabalho (FICTÍCIO).
 * shortcut: estados de dinheiro virão do servidor (LT-13/LT-16); aqui só escopo, produção e adicional.
 * shortcut: o reducer vive no navegador e não persiste; a persistência é a LT-09.
 */
import { type Cents, type LineItem, type Role, type StageStatus } from "./contract";
import { homeJobs, type HomeJob } from "./home.example";

export interface AddOn {
  title: string;
  cents: Cents;
  /** AAAA-MM-DD */
  deadline: string;
  status: Extract<StageStatus, "sent" | "accepted" | "declined">;
}

export interface LogEntry {
  id: number;
  actor: Role;
  text: string;
}

export interface JobState {
  jobId: string;
  status: StageStatus;
  items: LineItem[];
  /** AAAA-MM-DD */
  deadline: string;
  revisionLimit: number;
  revisionsUsed: number;
  previewVersion: number;
  previewNote: string;
  addOn: AddOn | null;
  log: LogEntry[];
}

export type JobAction =
  | { type: "share" }
  | { type: "accept" }
  /** shortcut: simula o depósito confirmado para a demo seguir; sai quando a LT-13 chegar. */
  | { type: "startProduction" }
  | { type: "sendPreview"; note: string }
  | { type: "requestRevision"; comment?: string }
  | { type: "approve" }
  | { type: "proposeAddOn"; title: string; cents: Cents; deadline: string }
  | { type: "acceptAddOn" }
  | { type: "declineAddOn" }
  | { type: "reset"; to: JobState };

const usd = (c: Cents) => (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export const itemsTotal = (items: LineItem[]): Cents => items.reduce((s, i) => s + i.quantity * i.unitCents, 0);

/** Soma das etapas não recusadas (mesma regra de `JobView.contractedCents`). */
export const contractedCents = (s: JobState): Cents =>
  itemsTotal(s.items) + (s.addOn && s.addOn.status !== "declined" ? s.addOn.cents : 0);

const FROM_HOME: Partial<Record<HomeJob["state"], StageStatus>> = {
  draft: "draft",
  sent: "sent",
  reserved: "in_production",
  in_edit: "in_production",
  preview: "preview_sent",
  paid: "approved",
};

/** O job do plano começa em rascunho para a história inteira caber na tela; os outros seguem a home. */
export function initialJob(h: HomeJob): JobState {
  const plan = h.id === "job_plan";
  return {
    jobId: h.id,
    status: plan ? "draft" : (FROM_HOME[h.state] ?? "draft"),
    items: plan
      ? [
          { label: "Cut edit", quantity: 3, unitCents: 9000 },
          { label: "Clip selection", quantity: 1, unitCents: 3000 },
        ]
      : [{ label: "Edit package", quantity: 1, unitCents: h.totalCents }],
    deadline: h.deadline,
    revisionLimit: 1,
    revisionsUsed: 0,
    previewVersion: plan || h.state !== "preview" ? 0 : 1,
    previewNote: "",
    addOn: null,
    log: [],
  };
}

export const sampleJob = (id: string) => homeJobs.find((j) => j.id === id);

function say(s: JobState, actor: Role, text: string, patch: Partial<JobState>): JobState {
  return { ...s, ...patch, log: [{ id: s.log.length + 1, actor, text }, ...s.log] };
}

/** Transição inválida devolve o mesmo estado: o botão certo nunca depende só da interface. */
export function jobReducer(s: JobState, a: JobAction): JobState {
  switch (a.type) {
    case "reset":
      return a.to;
    case "share":
      return s.status === "draft" ? say(s, "editor", "Shared the proposal with the client.", { status: "sent" }) : s;
    case "accept":
      return s.status === "sent" ? say(s, "client", "Accepted the scope.", { status: "accepted" }) : s;
    case "startProduction":
      return s.status === "accepted" ? say(s, "editor", "Started editing (sample shortcut).", { status: "in_production" }) : s;
    case "sendPreview":
      return s.status === "in_production" || s.status === "revision_requested"
        ? say(s, "editor", `Sent preview v${s.previewVersion + 1}.`, {
            status: "preview_sent",
            previewVersion: s.previewVersion + 1,
            previewNote: a.note.trim(),
          })
        : s;
    case "requestRevision":
      return s.status === "preview_sent" && s.revisionsUsed < s.revisionLimit
        ? say(s, "client", `Asked for a revision (${s.revisionsUsed + 1} of ${s.revisionLimit}).${a.comment?.trim() ? ` "${a.comment.trim()}"` : ""}`, {
            status: "revision_requested",
            revisionsUsed: s.revisionsUsed + 1,
          })
        : s;
    case "approve":
      return s.status === "preview_sent" ? say(s, "client", `Approved preview v${s.previewVersion}.`, { status: "approved" }) : s;
    case "proposeAddOn":
      return !s.addOn && a.cents > 0 && s.status !== "draft" && s.status !== "sent"
        ? say(s, "editor", `Proposed ${a.title}: ${usd(a.cents)}, due ${a.deadline}.`, {
            addOn: { title: a.title, cents: a.cents, deadline: a.deadline, status: "sent" },
          })
        : s;
    case "acceptAddOn":
      return s.addOn?.status === "sent"
        ? say(s, "client", `Accepted ${s.addOn.title}.`, { addOn: { ...s.addOn, status: "accepted" } })
        : s;
    case "declineAddOn":
      return s.addOn?.status === "sent"
        ? say(s, "client", `Refused ${s.addOn.title}. The total stays ${usd(itemsTotal(s.items))}.`, {
            addOn: { ...s.addOn, status: "declined" },
          })
        : s;
  }
}
