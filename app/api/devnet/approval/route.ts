import { DevnetError, approve, errorResponse, ID_RE, noStore } from "@/lib/devnet";

// POST /api/devnet/approval { jobId, stageId, version, previewUrl, scope, approvedAt } → { signature, explorerUrl, hash, existing, verified }.
// O servidor calcula o hash; a mesma versão aprovada duas vezes devolve a mesma assinatura (nenhum segundo Memo).
export async function POST(req: Request) {
  try {
    const b = await req.json().catch(() => null);
    const { jobId, stageId, version, previewUrl, scope, approvedAt } = b ?? {};
    if (
      !ID_RE.test(jobId) || !ID_RE.test(stageId) || !Number.isInteger(version) || version < 1 || version > 1000 ||
      typeof previewUrl !== "string" || previewUrl.length > 500 || !previewUrl.startsWith("https://") ||
      typeof scope !== "string" || scope.length < 1 || scope.length > 1000 ||
      typeof approvedAt !== "string" || approvedAt.length > 40 || Number.isNaN(Date.parse(approvedAt))
    )
      throw new DevnetError(422, "invalid_input", "jobId, stageId, version (int ≥ 1), previewUrl (https), scope and approvedAt (ISO date) are required");
    return Response.json(await approve({ jobId, stageId, version, previewUrl, scope, approvedAt }), { headers: noStore });
  } catch (e) {
    return errorResponse(e);
  }
}
