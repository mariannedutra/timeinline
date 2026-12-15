import { ACTION_HEADERS } from "@/lib/blink";

// LT-17 · actions.json (Solana Actions): o link /jobs/<job> vira a Action em /api/actions/stage/<job>.
const rules = { rules: [{ pathPattern: "/jobs/*", apiPath: "/api/actions/stage/*" }, { pathPattern: "/api/actions/**", apiPath: "/api/actions/**" }] };

export const GET = () => Response.json(rules, { headers: ACTION_HEADERS });
export const OPTIONS = () => new Response(null, { status: 204, headers: ACTION_HEADERS });
