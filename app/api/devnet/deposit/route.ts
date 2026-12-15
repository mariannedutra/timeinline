import { MINT_RE } from "@/lib/price";
import { deposit, DevnetError, errorResponse, ID_RE, noStore } from "@/lib/devnet";

// POST /api/devnet/deposit { jobId, stageId, totalCents, days } → { signature, explorerUrl, verified, amounts }.
// O servidor calcula as unidades (prova de preço) e só devolve verified:true depois de conferir a transação no RPC.
export async function POST(req: Request) {
  try {
    const b = await req.json().catch(() => null);
    const { jobId, stageId, totalCents, days, mint } = b ?? {};
    if (!ID_RE.test(jobId) || !ID_RE.test(stageId) || !Number.isInteger(totalCents) || totalCents <= 0 || totalCents > 10_000_000 || !Number.isInteger(days) || days < 1 || days > 365 || (mint !== undefined && !(typeof mint === "string" && MINT_RE.test(mint))))
      throw new DevnetError(422, "invalid_input", "jobId, stageId, totalCents (int > 0) and days (1-365) are required, mint must be a valid Solana address if given");
    return Response.json(await deposit({ jobId, stageId, totalCents, days, mint }), { headers: noStore });
  } catch (e) {
    return errorResponse(e);
  }
}
