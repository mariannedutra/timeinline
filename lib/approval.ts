/**
 * LT-15 · Versão aprovada com prova: JSON canônico (chaves ordenadas, recursivo) → SHA-256 → Memo `escopo:v1:<hash>` na devnet.
 * Puro e sem rede. `approvalHashBrowser` recalcula no navegador (crypto.subtle) para o recibo conferir sozinho.
 * shortcut: previewUrl e scope vêm do navegador (sem banco); a LT-09 passa a ler do job guardado.
 */
import { createHash } from "node:crypto";

export interface ApprovalFields {
  jobId: string;
  stageId: string;
  version: number;
  previewUrl: string;
  scope: string;
  /** ISO 8601 */
  approvedAt: string;
}

export const approvalMemo = (hash: string) => `escopo:v1:${hash}`;

/** JSON com chaves ordenadas em todos os níveis, sem espaços: a mesma entrada dá sempre os mesmos bytes. */
export function canonicalJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonicalJson).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(v);
}

export const approvalHash = (f: ApprovalFields): string => createHash("sha256").update(canonicalJson(f), "utf8").digest("hex");

/** Mesmo cálculo no navegador (Web Crypto). */
export async function approvalHashBrowser(f: ApprovalFields): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonicalJson(f)));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}
