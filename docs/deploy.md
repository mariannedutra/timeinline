# Deploy da demo na VPS (LT-20)

Docker Compose com dois serviços: `app` (Next.js) e `caddy` (HTTPS automático). Não tem banco: o app não usa `DATABASE_URL`.

## 1. Na máquina local

1. Carteiras da devnet: `pnpm devnet:setup`. Se o airdrop for recusado, peça SOL em <https://faucet.solana.com> para o endereço do cofre e do cliente que o script mostra, e rode de novo.
2. Confira a chave da CoinGecko no `.env.local` (`COINGECKO_API_KEY`, `COINGECKO_PLAN`).
3. Monte o env da VPS: `scripts/make-vps-env.sh <domínio>`.
   - Com domínio: aponte o registro A para o IP da VPS antes.
   - Sem domínio: use `<ip-da-vps>.sslip.io`, por exemplo `203.0.113.7.sslip.io`. Dá HTTPS de verdade sem comprar nada.
4. Envie: `scp .env.vps usuario@vps:timeinline/.env`

## 2. Na VPS (uma vez)

```bash
curl -fsSL https://get.docker.com | sh
git clone https://github.com/mariannedutra/timeinline.git && cd timeinline
git switch main            # o envio aponta para a main
# coloque aqui o .env do passo 1.4
docker compose up -d --build
docker compose logs -f app
```

Portas 80 e 443 abertas no firewall (`ufw allow 80,443/tcp`). O Caddy só tira o certificado se o domínio já apontar para a VPS.

## 3. Atualizar

```bash
cd timeinline && git pull && docker compose up -d --build
```

## Checagem

- `https://<domínio>` abre a landing.
- `/proposal/example` mostra preço com crédito da CoinGecko.
- Um pagamento na devnet aparece no explorer com `?cluster=devnet`.

## Segredos

- `.env` e `.env.vps` ficam fora do Git e da imagem (`.dockerignore`).
- As chaves do cofre e do cliente são só da devnet. Mesmo assim, nunca colar em issue, PR ou log.
