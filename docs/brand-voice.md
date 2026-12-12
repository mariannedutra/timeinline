# Voz da marca do Timeinline

Fonte de verdade do que o produto **diz**. O `docs/design-system.md` cuida de como ele parece. Mudar o slogan ou uma frase-assinatura exige PR revisado pelos dois.

## Idioma

- **Interface, README, vídeo, posts e Blinks: inglês.** O Long Tail é global, quem julga lê em inglês e a demo circula no X e no Discord.
- **Docs internos (`AGENTS.md`, `docs/`, issues, PRs, commits): português**, como sempre.
- `<html lang="en">`. Valores em dólar no formato americano: `$300.00`, `$294.00`, `$6.00 fee`.

## A ideia

O mundo chama freelancer de nicho de "rato": o cara que se vira, que faz o trabalho que ninguém vê, que vive na cauda longa do mercado. A gente assume o apelido com orgulho. **Todo rato tem uma cauda longa** (é o Long Tail). E todo rato que entrega vira rei: recebe inteiro, na hora certa, guardado pelo Rei do Cofre.

O usuário não é "cliente" de um app de pagamento. Ele entra para a corte. O freelancer é um rato que vira rei a cada entrega paga; o cliente é quem confia no cofre.

**Cuidado com "rat" em inglês:** sozinho, quer dizer dedo-duro ou golpista. Por isso a gente sempre amarra o rato à coroa, ao trabalho ou à honestidade (`No rug. Just rats.`). Nunca "rat" solto como xingamento, nunca piada com golpe.

## Slogan

> **Get paid like a king.**

- Descritor (sempre perto do slogan na primeira tela): **Crypto escrow for freelancers. Paid in USDC, guarded by the Rat King.**
- Versão curta para bio e avatar: **Get paid like a king.**
- Assinatura de rodapé: **Every rat has a long tail.**

## Frases-assinatura (o grito da corte)

Usar com moderação: uma por tela no máximo, sempre em lugar de destaque (hero, sucesso, vazio, rodapé, post). Nunca em mensagem de erro de dinheiro.

| Frase | Onde |
|---|---|
| **We are the rats.** | hero, vídeo de abertura, post de lançamento |
| **Be a rat. Be a king.** | chamada para criar a primeira proposta |
| **Rats ship. Kings get paid.** | tela de entrega e liberação |
| **No rug. Just rats.** | seção de confiança / como funciona o cofre |
| **The king guards the bag.** | depósito confirmado |
| **Ship the work. Claim the crown.** | lista de etapas do freelancer |
| **Every rat has a long tail.** | rodapé, README, post do hackathon |
| **From the sewer to the throne.** | história do produto, fim do vídeo |

Nome da comunidade: **the Court**. Freelancer com o primeiro pagamento liberado ganha o selo **Crowned**.

## Tom

- **Curto e de rua, mas preciso com dinheiro.** A graça fica nos títulos e nos estados de sucesso. Valor, taxa, prazo e rede são ditos de forma seca e exata.
- **Verbos no imperativo nos botões**, sempre verbo + objeto: `Deposit $300`, `Release payment`, `Send proposal`, `Refuse add-on`.
- **Honestidade de rede na cara** (AGENTS.md, seção 4): `DEVNET` nos depósitos e liberações, `MAINNET · READ ONLY` nos preços, `Swap simulated` onde houver troca.
- **Nunca dizer "paid" antes do RPC confirmar.** Enquanto espera: `Waiting for Solana…`.

## Microcopy dos estados

| Momento | Título | Linha de apoio |
|---|---|---|
| Proposta enviada | **Proposal sent.** | The client sees three cuts and one price each. |
| Depósito aguardando RPC | **Waiting for Solana…** | Nothing moves until the network confirms. |
| Depósito confirmado | **The king guards the bag.** | $300.00 locked on devnet, plus a safety margin set by the token's 30-day volatility. |
| Entrega feita | **Rats ship.** | Preview delivered. One revision round left. |
| Pagamento liberado | **Crown claimed.** | $294.00 USDC is yours. Fee: $6.00 (2%). |
| Adicional recusado | **Add-on cut loose.** | The original scope stays untouched. |
| Semáforo verde | **Steady token.** | Safe to hold for this deadline. |
| Semáforo amarelo | **Watch this one.** | Bigger margin locked to cover the swings. |
| Semáforo vermelho | **Too shaky for the vault.** | Pay in a steadier token or in USDC. |
| Estado vazio | **No deals yet.** | Be a rat. Be a king. Send your first proposal. |
| 404 | **Wrong sewer.** | This page doesn't exist. Head back home. |
| Crédito de preço | Prices by CoinGecko | (em `text-label`, ao lado de todo preço) |

## Não fazer

- Gíria de cripto vazia: "to the moon", "WAGMI", "degen", "LFG".
- Piada com perder dinheiro, golpe, rug pull de verdade ou "rat" como dedo-duro.
- Rato nojento: nada de esgoto sujo, doença ou lixo. O esgoto é só a origem humilde.
- Prometer rendimento ou dar conselho financeiro.
- Mencionar Fiverr, Upwork ou Freelancer.com.
