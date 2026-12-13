import { fetchProof, PriceError } from "@/lib/price";

// GET /api/price?stageId=&totalCents=&days= → PriceProof. Sem cache; a chave nunca sai daqui.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const stageId = q.get("stageId") ?? "";
  const totalCents = Number(q.get("totalCents"));
  const days = Number(q.get("days"));
  if (!stageId || !Number.isInteger(totalCents) || totalCents <= 0 || !Number.isInteger(days) || days < 1 || days > 365) {
    return Response.json({ error: { status: 422, code: "invalid_input", message: "stageId, totalCents (int > 0) and days (1-365) are required" } }, { status: 422 });
  }
  try {
    return Response.json(await fetchProof({ stageId, totalCents, days }), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    const code = e instanceof PriceError ? e.code : "internal";
    const message = e instanceof PriceError ? e.message : "price lookup failed";
    return Response.json({ error: { status: 503, code, message } }, { status: 503 });
  }
}
