/**
 * LT-10/11/12 · Estado de exemplo da página do trabalho (FICTÍCIO).
 * shortcut: estados de dinheiro virão do servidor (LT-13/LT-16); aqui só escopo, produção e adicional.
 * shortcut: o reducer vive no navegador e só persiste em sessionStorage (JobRoom); a persistência real é a LT-09.
 */
import { feeCents, type AttemptStatus, type Cents, type LineItem, type Role, type StageStatus } from "./contract";
import type { ApprovalFields } from "./approval";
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
  /** 8 hex da rodada do exemplo: dá um id próprio na cadeia a cada "Restart sample". */
  run?: string;
  status: StageStatus;
  items: LineItem[];
  /** AAAA-MM-DD */
  deadline: string;
  revisionLimit: number;
  revisionsUsed: number;
  previewVersion: number;
  previewNote: string;
  addOn: AddOn | null;
  /** Tentativa de dinheiro atual (depósito ou liberação); `null` = ainda não assinada. */
  attempt: AttemptStatus | null;
  /** Assinaturas reais da devnet, gravadas só depois que o servidor conferiu a transação no RPC. */
  sigs?: { deposit?: string; release?: string };
  /** LT-15: prova da versão aprovada (campos canônicos + hash + assinatura do Memo), gravada só depois que o servidor confirmou. */
  approval?: { fields: ApprovalFields; hash: string; signature: string };
  /** Números reais da cadeia, gravados só depois que o servidor confirmou. */
  chain?: { symbol: string; depositUnits: string; decimals: number; priceUsd: string; priceAt: string; refundUnits?: string; releasePriceUsd?: string; editorWallet?: string };
  log: LogEntry[];
}

/** Id do trabalho na devnet; links internos continuam com `jobId`. */
export const chainJobId = (s: Pick<JobState, "jobId" | "run">) => (s.run ? `${s.jobId}-${s.run}` : s.jobId);

export type JobAction =
  | { type: "share" }
  | { type: "accept" }
  /** shortcut: simula o depósito confirmado para a demo seguir; sai quando a LT-13 chegar. */
  | { type: "startProduction" }
  | { type: "sendPreview"; note: string }
  | { type: "requestRevision"; comment?: string }
  | { type: "approve" }
  | { type: "recordApproval"; approval: NonNullable<JobState["approval"]> }
  /** Dinheiro (LT-16). shortcut: as transições reais vêm do servidor/RPC (LT-14/LT-15); aqui o reducer só valida a ordem. */
  | { type: "submitDeposit"; run?: string }
  | { type: "confirmDeposit"; signature?: string; chain?: NonNullable<JobState["chain"]> }
  | { type: "submitRelease" }
  | { type: "confirmRelease"; signature?: string; refundUnits?: string; releasePriceUsd?: string }
  /** Falha recuperável ou cotação vencida na tentativa atual; `renewAttempt` volta a pedir assinatura. */
  | { type: "failAttempt" }
  | { type: "expireAttempt" }
  | { type: "renewAttempt" }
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
    attempt: null,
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
      return s.status === "accepted" || s.status === "reserved"
        ? say(s, "editor", "Started editing.", { status: "in_production", attempt: null })
        : s;
    case "submitDeposit":
      return (s.status === "accepted" || s.status === "awaiting_deposit") && s.attempt !== "expired"
        ? say(s, "client", "Signed the deposit. Waiting for devnet confirmation.", { status: "confirming_deposit", attempt: "submitted", run: s.run ?? a.run })
        : s;
    case "confirmDeposit":
      return s.status === "confirming_deposit"
        ? say(s, "client", `Deposit confirmed on devnet. ${usd(contractedCents(s))} locked in the vault.`, { status: "reserved", attempt: "confirmed", sigs: { ...s.sigs, deposit: a.signature ?? s.sigs?.deposit }, chain: a.chain ?? s.chain })
        : s;
    case "submitRelease":
      return (s.status === "approved" || s.status === "releasing") && s.attempt !== "expired"
        ? say(s, "client", "Signed the release. Waiting for devnet confirmation.", { status: "confirming_release", attempt: "submitted" })
        : s;
    case "confirmRelease":
      return s.status === "confirming_release"
        ? say(s, "client", `Release confirmed on devnet. Crown claimed: ${usd(contractedCents(s) - feeCents(contractedCents(s)))} USDC to the editor.`, { status: "paid", attempt: "confirmed", sigs: { ...s.sigs, release: a.signature ?? s.sigs?.release }, chain: s.chain && { ...s.chain, refundUnits: a.refundUnits, releasePriceUsd: a.releasePriceUsd } })
        : s;
    case "failAttempt":
      return s.status === "confirming_deposit" || s.status === "confirming_release"
        ? say(s, "client", "Devnet could not confirm it. Nothing moved.", {
            status: s.status === "confirming_deposit" ? "awaiting_deposit" : "releasing",
            attempt: "failed",
          })
        : s;
    case "expireAttempt":
      return (s.status === "accepted" || s.status === "awaiting_deposit" || s.status === "approved" || s.status === "releasing") && s.attempt !== "expired"
        ? say(s, "client", "The price quote expired. Nothing moved.", {
            status: s.status === "accepted" || s.status === "awaiting_deposit" ? "awaiting_deposit" : "releasing",
            attempt: "expired",
          })
        : s;
    case "renewAttempt":
      return s.attempt === "expired" ? say(s, "client", "Got a new quote.", { attempt: "awaiting_signature" }) : s;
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
    case "recordApproval":
      return s.status === "approved" && !s.approval ? { ...s, approval: a.approval } : s;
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
        ? say(s, "client", `Refused ${s.addOn.title}. Add-on cut loose; the total stays ${usd(itemsTotal(s.items))}.`, {
            addOn: { ...s.addOn, status: "declined" },
          })
        : s;
  }
}
