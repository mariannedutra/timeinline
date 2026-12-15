import { PublicKey } from "@solana/web3.js";
import { ACTION_HEADERS, actionGet, stageFor } from "@/lib/blink";
import { blinkDeposit, DevnetError, devnetConfigured } from "@/lib/devnet";
import { fetchProof } from "@/lib/price";

// LT-17 · Solana Action (Blink) de depósito na devnet. GET descreve; POST devolve a transação NÃO assinada do visitante.
// O servidor decide o valor (prova de preço); o visitante só assina. Confirmação é do RPC, nunca daqui.

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: ACTION_HEADERS });
const fail = (message: string, status: number) => json({ message }, status);
const origin = (req: Request) => process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

export function OPTIONS() {
  return new Response(null, { status: 204, headers: ACTION_HEADERS });
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const st = stageFor((await params).id);
  if (!st) return fail("Job not found", 404);
  const icon = `${origin(req)}/brand/avatar.png`;
  const mk = (proof: Parameters<typeof actionGet>[0]["proof"], error?: string) => actionGet({ icon, title: st.title, totalCents: st.totalCents, proof, error });
  if (!devnetConfigured()) return json(mk(null, "Devnet demo is not configured on this server."));
  try {
    return json(mk(await fetchProof({ stageId: st.stageId, totalCents: st.totalCents, days: st.days })));
  } catch {
    return json(mk(null, "Price check unavailable right now. Try again soon."));
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const st = stageFor((await params).id);
  if (!st) return fail("Job not found", 404);
  let account: PublicKey;
  try {
    const b = await req.json();
    account = new PublicKey(String(b?.account));
  } catch {
    return fail("A valid wallet address is required (account).", 400);
  }
  try {
    const { transaction, units } = await blinkDeposit(account, st);
    return json({ type: "transaction", transaction, message: `Deposit ${units} units of the devnet mirror token into the Timeinline vault.` });
  } catch (e) {
    if (e instanceof DevnetError) return fail(e.message, e.status);
    return fail("Could not build the deposit.", 500);
  }
}
