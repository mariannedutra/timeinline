import { ImageResponse } from "next/og";
import { feeCents } from "@/lib/contract";
import { homeJobs } from "@/lib/home.example";
import { contractedCents, initialJob, sampleJob } from "@/lib/job.example";
import { buildReceipt, short } from "@/lib/receipt.example";

export const alt = "Timeinline receipt: paid in full, on-chain";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const generateStaticParams = () => homeJobs.map((j) => ({ id: j.id }));

// ImageResponse can't read CSS vars: hex copied from app/globals.css (dark theme).
const c = { paper: "#0c0a08", surface: "#181512", ink: "#f5efe2", muted: "#a39a88", line: "#2b2620", gold: "#c9a45a", onGold: "#0c0a08" };
const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;
const row = { display: "flex", alignItems: "center" } as const;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const job = sampleJob((await params).id) ?? homeJobs[0]; // unknown id: plan numbers, never invented ones
  const state = initialJob(job);
  const total = contractedCents(state);
  const fee = feeCents(total);
  const cuts = state.items.find((i) => i.label === "Cut edit")?.quantity;
  const r = buildReceipt(state, "", "", "");
  const stops = ["Client", "Vault", "Editor"];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: c.paper, color: c.ink, padding: "56px 72px", fontFamily: "sans-serif" }}>
        <div style={{ ...row, justifyContent: "space-between" }}>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>Timeinline</div>
          <div style={{ ...row, background: c.gold, color: c.onGold, fontSize: 30, fontWeight: 700, padding: "8px 28px", borderRadius: 999 }}>Paid<svg width="30" height="30" viewBox="0 0 24 24" style={{ marginLeft: 12 }}><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#0c0a08" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, color: c.muted }}>{cuts ? `${cuts} cuts, paid in full` : "Paid in full"}</div>
          <div style={{ fontSize: 220, fontWeight: 800, color: c.gold, lineHeight: 1, letterSpacing: -8 }}>{usd(total)}</div>
          <div style={{ ...row, fontSize: 32, color: c.ink, marginTop: 8 }}>
            <span>Editor received {usd(total - fee)}</span>
            <span style={{ color: c.muted, margin: "0 16px" }}>·</span>
            <span style={{ color: c.muted }}>fee {usd(fee)}</span>
          </div>
        </div>

        {/* Timeline bar echoes the hero: client, vault, editor */}
        <div style={row}>
          {stops.map((t, i) => (
            <div key={t} style={{ ...row, flex: i < 2 ? 1 : undefined }}>
              <div style={{ ...row, background: i === 1 ? c.gold : c.surface, color: i === 1 ? c.onGold : c.ink, border: `2px solid ${i === 1 ? c.gold : c.line}`, borderRadius: 12, padding: "10px 24px", fontSize: 26, fontWeight: 600 }}>{t}</div>
              {i < 2 && <div style={{ flex: 1, height: 4, background: c.line, margin: "0 8px" }} />}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 24, color: c.muted }}>
          <div style={{ ...row, color: c.ink }}>Proof on devnet · {short(r.sigs.release)} (sample)</div>
          <div style={row}>Prices: CoinGecko (mainnet, read-only) · Payment: Solana devnet</div>
        </div>
      </div>
    ),
    size,
  );
}
