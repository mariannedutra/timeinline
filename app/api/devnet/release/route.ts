import { DevnetError, errorResponse, ID_RE, noStore, release } from "@/lib/devnet";

// POST /api/devnet/release { jobId, stageId, amountCents, days } → { signature, explorerUrl, verified, amounts }.
// Repetir a chamada devolve a mesma assinatura (idempotência pelo Memo). O depósito é lido da cadeia, não do navegador.
export async function POST(req: Request) {
  try {
    const b = await req.json().catch(() => null);
    const { jobId, stageId, amountCents, days } = b ?? {};
    if (!ID_RE.test(jobId) || !ID_RE.test(stageId) || !Number.isInteger(amountCents) || amountCents <= 0 || amountCents > 10_000_000 || !Number.isInteger(days) || days < 1 || days > 365)
      throw new DevnetError(422, "invalid_input", "jobId, stageId, amountCents (int > 0) and days (1-365) are required");
    return Response.json(await release({ jobId, stageId, amountCents, days }), { headers: noStore });
  } catch (e) {
    return errorResponse(e);
  }
}
