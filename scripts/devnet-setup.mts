// Prepara a devnet para a demo (LT-02): 4 carteiras, SOL de teste, token espelho e USDC de teste.
// Idempotente: rodar de novo reaproveita carteiras e mints e só completa saldo.
// Uso: pnpm devnet:setup
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, clusterApiUrl } from "@solana/web3.js";
import { createMint, getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";

const RPC = process.env.SOLANA_RPC_URL ?? clusterApiUrl("devnet");
if (!/devnet/.test(RPC)) throw new Error(`Recusado: RPC não é devnet (${RPC})`);

const DIR = "wallets"; // no .gitignore: nunca entra no Git
const STATE = `${DIR}/devnet.json`;
const ESPELHO_DECIMALS = Number(process.env.ESPELHO_DECIMALS ?? 6); // use os decimais do token real (LT-01)
const ESPELHO_CLIENTE = 1_000_000_000n; // tokens; BONK precisa de dezenas de milhões
const USDC_COFRE = 1_000_000n; // USDC de teste: cada rodada da demo gasta 300

const conn = new Connection(RPC, "confirmed");
mkdirSync(DIR, { recursive: true });

function wallet(name: string): Keypair {
  const path = `${DIR}/${name}.json`;
  if (existsSync(path)) return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(readFileSync(path, "utf8"))));
  const kp = Keypair.generate();
  writeFileSync(path, JSON.stringify(Array.from(kp.secretKey)));
  return kp;
}

async function ensureSol(name: string, kp: Keypair, min = 0.5) {
  const bal = (await conn.getBalance(kp.publicKey)) / LAMPORTS_PER_SOL;
  if (bal >= min) return console.log(`  ${name}: ${bal} SOL`);
  try {
    const sig = await conn.requestAirdrop(kp.publicKey, LAMPORTS_PER_SOL);
    await conn.confirmTransaction(sig, "confirmed");
    console.log(`  ${name}: +1 SOL (airdrop)`);
  } catch {
    console.log(`  ${name}: airdrop recusado (limite da devnet). Peça em https://faucet.solana.com para ${kp.publicKey.toBase58()}`);
  }
}

async function topUp(mint: PublicKey, decimals: number, owner: PublicKey, payer: Keypair, target: bigint, label: string) {
  const ata = await getOrCreateAssociatedTokenAccount(conn, payer, mint, owner);
  const want = target * 10n ** BigInt(decimals);
  if (ata.amount >= want) return console.log(`  ${label}: saldo ok`);
  await mintTo(conn, payer, mint, ata.address, payer, want - ata.amount);
  console.log(`  ${label}: completado até ${target}`);
}

const roles = ["cliente", "editora", "cofre", "taxa"] as const;
const w = Object.fromEntries(roles.map((r) => [r, wallet(r)])) as Record<(typeof roles)[number], Keypair>;

console.log(`RPC: ${RPC}\nSOL de teste:`);
await ensureSol("cofre", w.cofre);
await ensureSol("cliente", w.cliente);

const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
if ((await conn.getBalance(w.cofre.publicKey)) === 0) {
  console.log("\nCofre sem SOL: peça no faucet e rode de novo.");
  process.exit(1);
}
console.log("Mints (autoridade: cofre):");
state.espelhoMint ??= (await createMint(conn, w.cofre, w.cofre.publicKey, null, ESPELHO_DECIMALS)).toBase58();
state.usdcMint ??= (await createMint(conn, w.cofre, w.cofre.publicKey, null, 6)).toBase58();
state.espelhoDecimals = ESPELHO_DECIMALS;
for (const r of roles) state[r] = w[r].publicKey.toBase58();
writeFileSync(STATE, JSON.stringify(state, null, 2));

console.log("Saldos de token:");
await topUp(new PublicKey(state.espelhoMint), ESPELHO_DECIMALS, w.cliente.publicKey, w.cofre, ESPELHO_CLIENTE, "cliente / espelho");
await topUp(new PublicKey(state.usdcMint), 6, w.cofre.publicKey, w.cofre, USDC_COFRE, "cofre / USDC de teste");

// Endereços públicos e caminho do cofre no .env.local (que o Git ignora). Não sobrescreve o que já existe.
const env = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
const add = {
  COFRE_KEYPAIR_PATH: `${DIR}/cofre.json`,
  ESPELHO_MINT: state.espelhoMint,
  ESPELHO_DECIMALS: String(ESPELHO_DECIMALS),
  USDC_TEST_MINT: state.usdcMint,
  EDITORA_WALLET: state.editora,
  TAXA_WALLET: state.taxa,
  CLIENTE_WALLET: state.cliente,
};
const missing = Object.entries(add).filter(([k]) => !new RegExp(`^${k}=`, "m").test(env));
if (missing.length) appendFileSync(".env.local", `\n${missing.map(([k, v]) => `${k}=${v}`).join("\n")}\n`);

console.log("\nPronto. Endereços públicos:");
for (const r of roles) console.log(`  ${r.padEnd(8)} ${state[r]}`);
console.log(`  espelho  ${state.espelhoMint}\n  usdc     ${state.usdcMint}`);
console.log(`Explorer: https://explorer.solana.com/address/${state.cofre}?cluster=devnet`);
