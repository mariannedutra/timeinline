<p align="center">
  <img src="docs/brand-kit/png/Banner%20X%201500x500.png" alt="Get paid like a king. Crypto escrow for freelancers, guarded by the Rat King." width="100%">
</p>

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-horizontal-escuro.svg">
    <img src="public/brand/logo-horizontal-claro.svg" alt="Timeinline" height="72">
  </picture>
</h1>

<p align="center">
  <b>Get paid like a king.</b><br>
  Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.
</p>

> **Crypto as the answer, not the add-on.** Timeinline is our proposal to put crypto at the center of a real, everyday problem: freelancers who deliver the work and still don't get paid in full, or on time. Here the blockchain is not a feature on the side. It is the vault, the receipt and the paycheck.

- Demo: https://timeinline.ghosttp.dev
- Video: `<video URL>` (TODO: fill in before submission)

Built for the **Long Tail** hackathon (CoinGecko x Superteam), **Consumer Apps** track.
Authors: Marianne Dutra ([@mariannedutra](https://github.com/mariannedutra)) and Mario Matheus Pombal ([@MarioMatheusPombal](https://github.com/MarioMatheusPombal)).

## The problem

Freelancers get paid in crypto, but crypto moves. A client who holds a volatile token either overpays or shortchanges the freelancer by the time the work ships. Scope creep makes it worse: every "one more small thing" is an unpriced favor.

Timeinline fixes three things:

1. **The client pays in the token they hold.** Pick one of the suggested tokens or paste any Solana token address. The service reads the token's price, liquidity and 30-day volatility, and reserves the deposit with a safety margin.
2. **Every extra request is an add-on** with its own price and deadline. A refused add-on is cut loose and the original scope stays untouched.
3. **The freelancer receives USDC.** The service takes 2% on release (minimum $1).

Plan example: a $300 job is 3 cuts x $90 + $30. A $70 add-on is a separate item. On release the editor receives **$294.00**, the fee is **$6.00**.

## Screenshots

| A risky token is refused | A steady token gets in |
|---|---|
| ![Risk meter in red: Punch needs a 78% margin, above the 50% limit](docs/screenshots/1-risky-token-refused.png) | ![Risk meter in green: KMNO is steady](docs/screenshots/2-steady-token-accepted.png) |
| **The deposit is locked in the vault** | **The editor is paid $294.00, fee $6.00** |
| ![Vault holding $300.00 after the devnet deposit](docs/screenshots/3-locked-in-the-vault.png) | ![Payment released to the editor after devnet confirmation](docs/screenshots/4-paid.png) |

Prices by [CoinGecko](https://www.coingecko.com) (mainnet, read only). Deposits and releases are real transactions on Solana devnet.

## Network honesty

| What | Network | Mode |
|---|---|---|
| Token price, liquidity, OHLCV history | Solana **mainnet** | Read only |
| Jupiter quote (price cross-check) | Solana **mainnet** | Read only |
| Deposit, release, fee, Memo | Solana **devnet** | Real transactions |
| Token swap | Simulated | See below |

- The swap is simulated. The client deposits a devnet **mirror token** whose amount is priced at the real mainnet token the client picked. The release pays **test USDC** from the vault.
- The demo client wallet is a devnet test wallet held by the server. No real funds are involved.
- The UI shows `DEVNET`, `MAINNET · READ ONLY` and `Swap simulated` wherever they apply.

**Known limits**

- No database yet. Job state lives in the browser session.
- The `/api/devnet/*` routes have no authentication. They only touch devnet test wallets.
- Idempotency scans the vault's last 100 signatures for the matching Memo. Fine for a demo, a direct query once there is a database.

## How the CoinGecko API is used

All calls run on the server (`lib/price.ts`, route `GET /api/price`). The key never reaches the browser. Base URL is `https://api.coingecko.com/api/v3/onchain` (Demo plan) or `https://pro-api.coingecko.com/api/v3/onchain` (`COINGECKO_PLAN=pro`). With no key the code falls back to the keyless GeckoTerminal public API (`https://api.geckoterminal.com/api/v2`), same paths.

Endpoints, all under `/networks/solana`:

| Endpoint | Used for |
|---|---|
| `/tokens/{mint}` | USD price and decimals of the token |
| `/tokens/{mint}/pools?page=1` | Pool list. The reference pool is the one with the highest `reserve_in_usd` among the pools where the token is the base token (if there is none, the one with the highest 24h volume). Its reserve is the liquidity |
| `/pools/{pool}/ohlcv/day?limit=31` | 31 daily candles |

The token is the client's choice: `GET /api/price?mint=<address>` runs the same checks for any Solana token. A token with fewer than 31 daily candles, or with no pool on CoinGecko, is refused and the app says why.

What the numbers drive:

- **Margin** = `max(5%, 2 x sigma x sqrt(days))`. Sigma is the standard deviation of the 30 daily log returns of the closes. Above 50% the token is refused and the client is offered USDC.
- **Deposit** = `ceil(total x (1 + margin) / price x 10^decimals)`, in exact decimal arithmetic.
- **Deviation** = distance between the CoinGecko price and the price implied by a Jupiter quote (`lite-api.jup.ag/swap/v1/quote`, 100 USDC in, mainnet). Above 3% is red.
- **Liquidity**: below $50k is red, $50k to $100k is yellow.
- **Risk meter** (the traffic light) combines deviation, liquidity and margin. Any red blocks the deposit.
- A price proof expires 120 seconds after the source update.
- **Attribution:** "Prices by CoinGecko" appears next to every price, liquidity and volatility figure.

## How Solana is used

All settlement is on **devnet** (`lib/devnet.ts`, routes under `app/api/devnet/`).

- **Deposit** `POST /api/devnet/deposit`: an SPL `transferChecked` of the mirror token, client to vault, with Memo `timeinline:deposit:<job>:<stage>`. A second Memo, `timeinline:quote:v1:<mint>:<price>:<margin>:<unix time>`, records the CoinGecko quote behind the amount, so anyone can check what the deposit was worth.
- **Approval** `POST /api/devnet/approval`: the approved scope (job, stage, version, preview URL, scope text, timestamp) is serialized as canonical JSON (sorted keys), hashed with SHA-256 and written as Memo `escopo:v1:<sha256>`. The receipt recomputes the hash in the browser, so anyone can check it against the chain (`lib/approval.ts`).
- **Release** `POST /api/devnet/release`: one transaction that sends test USDC to the editor (amount minus fee), sends the fee to the fee wallet, returns the leftover mirror token to the client, and writes Memo `timeinline:release:<job>:<stage>`.
- **The server decides the money.** Amounts are computed server-side. The browser never confirms a payment: each route re-reads the transaction from the RPC and checks `meta.err` is null, the signers, token account owners, mints and exact balance deltas.
- **Devnet guard:** every route checks the RPC's genesis hash and refuses anything that is not devnet.
- The UI only says "paid" after the RPC confirms.

## The brand

<img src="public/brand/mascote.svg" alt="The Rat King sitting on the vault with the key" width="140" align="right">

Timeinline has a guardian: a street rat with a scrap-metal crown. He sits on the vault with the key on his shoulder and only opens it when the work is delivered. The world calls freelancers the rats of the market, the ones doing the work nobody sees, living in the long tail. We take the name with pride: **every rat has a long tail**, and every rat who ships becomes a king.

- **Warm black and gold.** Sewer black `#0C0A08`, paper `#F6F1E7`, gold `#C9A45A`. Gold only shows where money moves or is confirmed.
- **Type:** Epilogue (display and text), JetBrains Mono (numbers and data), Sedgwick Ave Display (the king's graffiti).
- **Voice:** short, plain words, no crypto jargon on the landing page. *No rug. Just rats.*
- Logos, mascot and social kit: [`public/brand/`](public/brand) and [`docs/brand-kit/`](docs/brand-kit).

## Run it locally

Prerequisites: Node.js 20+ and [pnpm](https://pnpm.io/) 11.

```bash
pnpm install
cp .env.example .env.local     # then edit .env.local
pnpm devnet:setup              # creates devnet wallets, mirror token and test USDC
pnpm dev                       # http://localhost:3000
```

Variables in `.env.local` (see `.env.example` for the harmless defaults):

| Variable | Meaning |
|---|---|
| `SOLANA_RPC_URL` | Devnet RPC. The code refuses any other cluster |
| `COINGECKO_PLAN` | `demo` or `pro` (an Analyst key uses `pro`) |
| `COINGECKO_API_KEY` | CoinGecko key. Optional: empty falls back to GeckoTerminal |
| `REAL_TOKEN_MINT` | Mainnet token for price reads (KMNO in the demo) |
| `COFRE_KEYPAIR_PATH` | Vault keypair file (`wallets/`, git-ignored) |
| `ESPELHO_MINT`, `ESPELHO_DECIMALS` | Devnet mirror token and its decimals |
| `USDC_TEST_MINT` | Devnet test USDC |
| `EDITORA_WALLET`, `TAXA_WALLET`, `CLIENTE_WALLET` | Public addresses of editor, fee and client wallets |
| `COFRE_SECRET_KEY`, `CLIENTE_SECRET_KEY` | Deploy only. Keypair as a JSON byte array on one line. Take priority over the files |
| `DATABASE_URL` | Reserved for the database work. Not used by the demo yet |

`pnpm devnet:setup` is idempotent. If the airdrop is refused (rate limit), get devnet SOL from <https://faucet.solana.com> and run it again. Copy the public addresses it prints into `.env.local`.

Checks:

```bash
pnpm test    # unit tests, no network
pnpm lint
pnpm build
```

**Deploying:** set these server-side only: `COFRE_SECRET_KEY`, `CLIENTE_SECRET_KEY`, `COINGECKO_PLAN`, `COINGECKO_API_KEY`, `SOLANA_RPC_URL`, the wallet and mint variables above, and `NEXT_PUBLIC_SITE_URL` (public site URL). Never commit keys, `.env*` files or `wallets/`.

## Demo walkthrough for judges

1. **Landing** (`/`): the Rat King and a five-step timeline. The technical detail lives in `/how-it-works`.
2. **App home** (`/home`): your jobs.
3. **Open a job** (`/jobs`, then a job). The plan shows three cuts and one price each.
4. **Accept the scope.**
5. **Check a token.** Pick SOL, KMNO, JUP, BONK, WIF or USDC, or paste any Solana token address. Risky tokens cannot be deposited.
6. **Deposit.** The risk meter shows the price proof (CoinGecko price, pool liquidity, volatility margin, Jupiter deviation). Confirm and wait for Solana. The vault holds the deposit.
7. **Deliver a preview**, then **approve** it. The approval Memo goes on-chain.
8. **Release payment.** The editor gets $294.00 USDC, the fee is $6.00.
9. **Receipt** (`/jobs/<id>/receipt`): Explorer links for deposit, approval and release, plus **Recompute** to rebuild the approval hash in your browser.
10. **The refused add-on** (try it between steps 6 and 7). Refuse the $70 add-on: it separates from the timeline and the original scope is unchanged.

Finding the proof on Explorer: open any link from the receipt (`https://explorer.solana.com/tx/<signature>?cluster=devnet`). Memos are shown under the transaction's instructions: `timeinline:deposit:...`, `escopo:v1:<sha256>` and `timeinline:release:...`. Always keep `cluster=devnet` in the URL.

## Repo map

```
app/            Next.js routes: landing, (app) screens, how-it-works, /design, /contrato
app/api/price   CoinGecko + Jupiter price proof (mainnet, read only)
app/api/devnet  deposit, approval, release (devnet)
lib/            price, margin, contract, devnet, approval, proposal, job
components/ui   shared UI (design system, see /design)
scripts/        devnet-setup.mts
docs/           design system, brand voice (Portuguese, internal)
```

Tests (`pnpm test`): `lib/proposal`, `lib/job`, `lib/margin`, `lib/price`, `lib/devnet`, `lib/approval`. Each runs with `tsx`, offline.

Stack: Next.js, React, Tailwind, GSAP, `@solana/web3.js`, `@solana/spl-token`.

---

<p align="center"><img src="public/brand/simbolo.svg" alt="" width="40"><br><i>Every rat has a long tail.</i></p>
