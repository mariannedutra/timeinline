#!/usr/bin/env bash
# Monta .env.vps (ignorado pelo Git) a partir do .env.local e de wallets/ (LT-20).
# Uso: scripts/make-vps-env.sh meudominio.com   (sem domínio: <ip-da-vps>.sslip.io)
# Depois: scp .env.vps usuario@vps:timeinline/.env
set -euo pipefail
DOMAIN="${1:?passe o domínio, ex.: 203.0.113.7.sslip.io}"
[[ -f .env.local ]] || { echo "falta .env.local"; exit 1; }
for f in wallets/cofre.json wallets/cliente.json; do [[ -f $f ]] || { echo "falta $f: rode pnpm devnet:setup"; exit 1; }; done

# Tira chaves que o deploy redefine; o resto do .env.local vai igual
grep -vE '^(DOMAIN|NEXT_PUBLIC_SITE_URL|COFRE_SECRET_KEY|CLIENTE_SECRET_KEY|COFRE_KEYPAIR_PATH|DATABASE_URL)=' .env.local > .env.vps
{
  echo "DOMAIN=$DOMAIN"
  echo "NEXT_PUBLIC_SITE_URL=https://$DOMAIN"
  echo "COFRE_SECRET_KEY=$(tr -d '\n ' < wallets/cofre.json)"
  echo "CLIENTE_SECRET_KEY=$(tr -d '\n ' < wallets/cliente.json)"
} >> .env.vps
chmod 600 .env.vps

for k in SOLANA_RPC_URL COINGECKO_API_KEY ESPELHO_MINT USDC_TEST_MINT EDITORA_WALLET TAXA_WALLET REAL_TOKEN_MINT; do
  grep -qE "^$k=.+" .env.vps || echo "AVISO: $k vazio"
done
echo "ok: .env.vps pronto (não commitar)"
