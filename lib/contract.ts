/**
 * LT-03 · Contrato entre interface e servidor.
 *
 * Fonte única dos nomes de campos, estados, operações e regras de preço.
 * Mudanças aqui só entram em PR revisado pelos dois (AGENTS.md, seção 2).
 *
 * Convenções:
 * - Dinheiro em centavos de USD, inteiro (`Cents`). US$ 300 = 30000.
 * - Quantidades de token em unidades inteiras, serializadas como texto (`Units`).
 * - Preços, σ, margem e desvio como texto decimal exato (`Dec`), nunca float.
 * - Datas em ISO 8601 com fuso (`Iso`).
 * - Liquidação só na devnet. Preço, liquidez, OHLCV e cotação do Jupiter: mainnet, só leitura.
 */

export type Cents = number;
export type Units = string;
export type Dec = string;
export type Iso = string;
export type Base58 = string;

// ---------------------------------------------------------------------------
// Regras do plano. Mudar qualquer número exige issue e os dois de acordo.
// ---------------------------------------------------------------------------

export const RULES = {
  /** Taxa do serviço: 2% de cada pagamento liberado, mínimo de US$ 1. */
  feeBps: 200,
  feeMinCents: 100,
  /** Margem = max(5%, 2 × σ diária × √dias até a entrega), arredondada para 4 casas. */
  marginMin: "0.05",
  /** Margem acima de 50%: recusa o token e oferece USDC. */
  marginMax: "0.5",
  /** σ diária = desvio-padrão dos retornos log dos fechamentos: 31 velas diárias = 30 retornos. */
  ohlcvCandles: 31,
  /** Desvio = |preço implícito no Jupiter − preço CoinGecko| ÷ preço CoinGecko. Acima de 3%: vermelho. */
  deviationMax: "0.03",
  /** Liquidez do pool mais líquido: < 50 mil vermelho; 50 a 100 mil amarelo. */
  liquidityMinUsd: 50_000,
  liquidityYellowUsd: 100_000,
  /** Validade da prova de preço depois da atualização da fonte (escolha da equipe). */
  quoteTtlSeconds: 120,
  /** Mainnet USDC, usado só na cotação do Jupiter. */
  mainnetUsdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
} as const;

/**
 * Depósito em unidades = ceil(totalUsd × (1 + margem) ÷ preçoUsd × 10^decimais),
 * com aritmética decimal exata (LT-13). Exemplo do plano: US$ 300, preço 0,002,
 * σ 0,08, 3 dias → margem 0,2771 → 191565000000 unidades (6 decimais).
 */

/** Taxa da liberação em centavos: 2%, arredondado para o centavo mais próximo, mínimo US$ 1. */
export function feeCents(amountCents: Cents): Cents {
  return Math.max(RULES.feeMinCents, Math.round((amountCents * RULES.feeBps) / 10_000));
}

// ---------------------------------------------------------------------------
// Papéis, modalidade e estados
// ---------------------------------------------------------------------------

export type Role = "editor" | "client";

/** Definida uma vez em LT-08. "escrow" = reserva no cofre; "direct" = pagamento direto no aceite. */
export type PaymentMode = "escrow" | "direct";

/**
 * Estados de uma etapa, em ordem:
 * - Escopo:    draft → sent → accepted. Um adicional pode ir para `declined` (sai do total contratado).
 * - Reserva:   accepted → awaiting_deposit → confirming_deposit → reserved. A produção só começa em `reserved`.
 * - Produção:  in_production → preview_sent ⇄ revision_requested → approved. A aprovação grava o Memo.
 * - Liberação: approved → releasing → confirming_release → paid.
 * - Direto:    accepted → in_production … approved → awaiting_payment → confirming_payment → paid.
 */
export type StageStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "declined"
  | "awaiting_deposit"
  | "confirming_deposit"
  | "reserved"
  | "in_production"
  | "preview_sent"
  | "revision_requested"
  | "approved"
  | "releasing"
  | "confirming_release"
  | "awaiting_payment"
  | "confirming_payment"
  | "paid";

/** Semáforo do token. Vermelho bloqueia nova cobrança e oferece USDC. */
export type Light = "green" | "yellow" | "red";

// ---------------------------------------------------------------------------
// Registros
// ---------------------------------------------------------------------------

/** Trabalho. O acesso (papel, hash do convite, expiração) fica só no servidor; ver `Access`. */
export interface Job {
  id: string;
  title: string;
  editorWallet: Base58;
  paymentMode: PaymentMode;
  createdAt: Iso;
}

/** Só no servidor. Um registro por papel; o token do convite nunca é guardado, só o SHA-256. */
export interface Access {
  jobId: string;
  role: Role;
  inviteHash: string;
  expiresAt: Iso;
}

export interface LineItem {
  label: string;
  quantity: number;
  unitCents: Cents;
}

/** Etapa. Termos aceitos ficam congelados; o quarto corte é outra etapa (`kind: "extra"`). */
export interface Stage {
  id: string;
  jobId: string;
  /** Etapa de origem do adicional; `null` na original. */
  parentStageId: string | null;
  kind: "original" | "extra";
  /** Versão dos termos; o aceite confere a versão para evitar aceitar algo que mudou. */
  termsVersion: number;
  title: string;
  /** Formato e limites do escopo, ex.: "vertical 9:16, legendado, até 60 s". */
  scope: string;
  items: LineItem[];
  /** Recalculado no servidor a partir dos itens. */
  totalCents: Cents;
  deadline: Iso;
  revisionLimit: number;
  revisionsUsed: number;
  status: StageStatus;
  acceptedAt: Iso | null;
  declinedAt: Iso | null;
}

export type DeliveryEventType =
  | "preview" //            editora: nova prévia (link HTTPS)
  | "correction" //         editora: reenvio por erro dela, não consome rodada
  | "error_report" //       cliente: aponta erro técnico, não consome rodada
  | "revision_request" //   cliente: mudança de preferência, consome uma rodada
  | "extra_request" //      cliente: pede peça nova, vira adicional
  | "approval"; //          cliente: aprova a versão

/** Evento de entrega. Versões são conservadas; só `revision_request` consome rodada. */
export interface DeliveryEvent {
  id: string;
  stageId: string;
  /** Versão da prévia a que o evento se refere (1, 2, …). */
  previewVersion: number;
  type: DeliveryEventType;
  author: Role;
  url: string | null;
  comment: string | null;
  createdAt: Iso;
}

/** Prova de preço. Atrelada à operação; uma consulta nova não altera recibos anteriores. */
export interface PriceProof {
  id: string;
  stageId: string;
  mint: Base58;
  symbol: string;
  decimals: number;
  priceUsd: Dec;
  source: "coingecko_onchain";
  pool: Base58;
  liquidityUsd: number;
  /** Horário da atualização na fonte (não da consulta). */
  sourceAt: Iso;
  /** Preço implícito na cotação do Jupiter; `null` se o Jupiter falhou. */
  jupiterImpliedUsd: Dec | null;
  /** Contra o que o desvio foi medido. "pool" quando o Jupiter falhou (indicado na interface). */
  comparedWith: "jupiter" | "pool";
  deviation: Dec;
  sigmaDaily: Dec;
  days: number;
  margin: Dec;
  light: Light;
  /** Motivos do amarelo/vermelho, legíveis: "desvio de 5% acima de 3%". */
  reasons: string[];
  expiresAt: Iso;
  /** Unidades do depósito calculadas com esta prova. */
  depositUnits: Units;
}

export type AttemptKind = "deposit" | "release" | "direct_payment";
export type AttemptStatus = "awaiting_signature" | "submitted" | "confirmed" | "failed" | "expired";

/** Tentativa. Uma ativa por etapa e tipo; assinatura única; depósito e liberação controlados em separado. */
export interface Attempt {
  id: string;
  stageId: string;
  kind: AttemptKind;
  priceProofId: string;
  network: "devnet";
  /** Referência única, vai no Memo da transação. */
  reference: string;
  idempotencyKey: string;
  /** Gravada antes de enviar ao RPC. */
  signature: string | null;
  from: Base58;
  to: Base58;
  mint: Base58;
  amountUnits: Units;
  /** Só na liberação: taxa em USDC de teste e sobra de token espelho devolvida ao cliente. */
  feeUnits: Units | null;
  refundUnits: Units | null;
  expiresAt: Iso;
  status: AttemptStatus;
  /** Motivo legível quando `failed`. */
  error: string | null;
}

/** Prova de entrega. Hash gerado no servidor a partir de JSON canônico; não muda depois de gravado. */
export interface DeliveryProof {
  stageId: string;
  approvedPreviewVersion: number;
  /** SHA-256 hex do registro de aprovação; o Memo é `escopo:v1:<sha256>`. */
  sha256: string;
  memoSignature: string | null;
}

// ---------------------------------------------------------------------------
// Visões devolvidas à interface
// ---------------------------------------------------------------------------

export type ActionName =
  | "accept_scope" //    cliente
  | "decline_extra" //   cliente
  | "quote" //           cliente: gerar/atualizar prova de preço
  | "deposit" //         cliente
  | "send_preview" //    editora
  | "send_correction" // editora
  | "price_extra" //     editora
  | "approve" //         cliente
  | "request_revision" //cliente
  | "report_error" //    cliente
  | "request_extra" //   cliente
  | "release"; //        servidor dispara após aprovação + depósito; a interface só acompanha

export interface StageView extends Stage {
  events: DeliveryEvent[];
  /** Última prova de preço válida ou usada na operação. */
  priceProof: PriceProof | null;
  attempts: Attempt[];
  deliveryProof: DeliveryProof | null;
  /** Taxa prevista para esta etapa (`feeCents(totalCents)`). */
  feeCents: Cents;
  /** Quem precisa agir agora. `null` quando o sistema está confirmando ou a etapa terminou. */
  nextActor: Role | null;
  /** Ações que a sessão atual pode executar nesta etapa. Decidido no servidor. */
  actions: ActionName[];
}

/** Resposta de GET /api/jobs/{id}. Nunca traz convites, hashes ou chaves. */
export interface JobView {
  job: Job;
  /** Papel da sessão que pediu. */
  role: Role;
  stages: StageView[];
  /** Soma das etapas não recusadas. */
  contractedCents: Cents;
  /** Só exibição. CoinGecko `/simple/price?ids=usd-coin&vs_currencies=brl`. */
  usdBrl: { rate: Dec; sourceAt: Iso } | null;
  network: "devnet";
}

// ---------------------------------------------------------------------------
// Operações (rotas em app/api). Corpo de pedido → resposta.
// Erros: { error: ApiError } com 403 sem permissão, 409 conflito de versão/estado,
// 422 dado inválido, 503 CoinGecko/Jupiter/RPC indisponível. O cliente sempre
// consegue recuperar o estado atual com GET /api/jobs/{id}.
// ---------------------------------------------------------------------------

export interface ApiError {
  status: 403 | 409 | 422 | 503;
  code: string;
  message: string;
}

export interface Invite {
  role: Role;
  /** URL com o token no fragmento (`/j/{jobId}#i=<token>`), para não ir a logs do servidor. */
  url: string;
  expiresAt: Iso;
}

/**
 * Acesso e sessões:
 * 1. POST /api/jobs cria o trabalho e devolve dois convites, um por papel.
 *    A editora guarda o dela para voltar de outro dispositivo e envia o do cliente.
 * 2. A página /j/{jobId} lê o token do fragmento, chama POST /api/session e apaga
 *    o fragmento da URL (history.replaceState).
 * 3. O servidor confere o hash, grava um cookie httpOnly, Secure, SameSite=Lax
 *    com a sessão (jobId + papel) e valida papel e vínculo em toda rota.
 */
export interface Api {
  "POST /api/session": { req: { jobId: string; invite: string }; res: { role: Role } };
  "POST /api/jobs": {
    req: {
      title: string;
      scope: string;
      items: LineItem[];
      deadline: Iso;
      revisionLimit: number;
      editorWallet: Base58;
    };
    res: { jobId: string; stageId: string; invites: { editor: Invite; client: Invite } };
  };
  "GET /api/jobs/{id}": { req: null; res: JobView };
  "POST /api/stages/{id}/decision": {
    req: { termsVersion: number; decision: "accept" | "decline" };
    res: StageView;
  };
  "POST /api/stages/{id}/preview": {
    req: { url: string; type: "preview" | "correction"; comment?: string };
    res: StageView;
  };
  "POST /api/stages/{id}/feedback": {
    req: {
      previewVersion: number;
      type: "approval" | "revision_request" | "error_report" | "extra_request";
      comment?: string;
    };
    res: StageView;
  };
  "POST /api/stages/{id}/extras": {
    req: { title: string; scope: string; items: LineItem[]; deadline: Iso };
    res: StageView;
  };
  "POST /api/stages/{id}/quote": { req: { mint: Base58 }; res: PriceProof };
  "POST /api/stages/{id}/deposits": {
    req: { priceProofId: string; payer: Base58; idempotencyKey: string };
    /** Transação serializada em base64 para a carteira assinar. */
    res: { attempt: Attempt; transaction: string };
  };
  "POST /api/stages/{id}/release": { req: null; res: { attempt: Attempt } };
  "POST /api/attempts/{id}/submit": { req: { signedTransaction: string }; res: Attempt };
  "GET /api/attempts/{id}": { req: null; res: Attempt };
  /** Solana Action (Blink) do orçamento ou do adicional; mesma regra e mesma tentativa do depósito. */
  "GET /api/actions/stage/{id}": { req: null; res: unknown };
  "POST /api/actions/stage/{id}": { req: { account: Base58 }; res: { transaction: string; message?: string } };
}
