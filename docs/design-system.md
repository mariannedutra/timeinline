# Design system do Timeinline

Fonte de verdade visual. Toda tela nova usa estes tokens, esta marca e estas regras. Mudar um token ou a marca exige PR revisado pelos dois.
A referência viva fica em `/design` (rode `pnpm dev` e abra `http://localhost:3000/design`).

## Conceito: "o Rei do Cofre"

O Timeinline tem um guardião: um rato de rua, invocado e leal, com uma coroa de sucata. Ele senta em cima do cofre com a chave no ombro e só abre quando a entrega acontece. A marca promete o que o produto faz: **o dinheiro fica guardado por alguém que não larga o osso, e sai na hora certa.**

- **Preto quente e ouro.** O fundo é um preto de esgoto aquecido. O ouro é a coroa, a chave e o dinheiro. Nada de roxo, neon, vidro fosco ou gradiente "cripto".
- **Ouro é dinheiro.** Na interface, o ouro aparece **só onde dinheiro se move ou foi confirmado**: o trecho da linha percorrido, o valor liberado, o botão que deposita. No mascote, ele é a cor do personagem.
- **Números são o herói.** Valores em dólar ficam enormes, em mono tabular. $300, $294 e a taxa são lidos a dois metros do celular.
- **Rua com precisão.** O personagem é cartum de traço grosso. A interface ao redor é precisa: grade, fios finos, rótulos técnicos em mono caixa-alta (`DEVNET`, `MAINNET · READ ONLY`, hash). O contraste entre os dois é a identidade.
- **A linha é o caminho do dinheiro.** Cliente → cofre → freelancer. Aparece no cofre, na lista de etapas e no recibo.

Direção escolhida com as skills `distinctive-web-direction` e `design-taste-frontend` (tipo de página: software/fintech). O mascote é original: inspirado na vibe de "rei rato de rua", sem copiar nenhum personagem existente.

## Marca

Arquivos em `public/brand/`. Fonte vetorial gerada por `scripts/brand/` a partir das artes aprovadas (Higgsfield → potrace).

| Peça | Arquivo | Uso |
|---|---|---|
| Símbolo (cabeça com coroa) | `simbolo.svg` | **A logo.** Favicon, ícone do app, avatar, cabeçalho |
| Símbolo mono preto / branco | `simbolo-preto.svg`, `simbolo-branco.svg` | Carimbo, impressão, fundo de foto, marca d'água |
| Logo horizontal | `logo-horizontal-escuro.svg`, `logo-horizontal-claro.svg` | Cabeçalho, rodapé, README |
| Logo vertical | `logo-vertical-escuro.svg`, `logo-vertical-claro.svg` | Tela de entrada, capa de vídeo, card de recibo |
| Logo mono | `logo-horizontal-preto.svg`, `logo-horizontal-branco.svg` | Onde só cabe uma cor |
| Mascote inteiro (rei no cofre) | `mascote.svg`, `mascote-preto.svg`, `mascote-branco.svg` | **Não é logo.** Ilustração em momentos: hero, estado vazio, sucesso confirmado pelo servidor, 404 |
| Ícones do app | `app/icon.svg`, `app/apple-icon.png` | Convenção do Next |

- `-escuro` = para fundo escuro; `-claro` = para fundo claro.
- **Área de respiro:** a altura da coroa em volta de toda a logo.
- **Tamanho mínimo:** símbolo com 20 px; logo horizontal com 96 px de largura.
- **Não pode:** girar, esticar, trocar as cores fora das variantes, pôr o símbolo dentro de outra forma, aplicar sombra ou brilho, usar o mascote inteiro como logo.
- Nome escrito sempre `Timeinline`, com T maiúsculo. Na logo, o nome vai em minúsculas: `timeinline`.

## Cores

Tokens em `app/globals.css`. Use as classes do Tailwind geradas por `@theme` (`bg-paper`, `text-ink`, `border-line`, `bg-gold`...). Nunca use hex solto nem `zinc-*`/`gray-*` do Tailwind.

| Token | Escuro (padrão) | Claro | Uso |
|---|---|---|---|
| `paper` | `#0C0A08` | `#F6F1E7` | fundo da página |
| `surface` | `#181512` | `#FFFDF8` | cartão, folha, modal |
| `ink` | `#F5EFE2` | `#0C0A08` | texto principal, botão primário |
| `muted` | `#A39A88` | `#6B6253` | texto secundário, legenda |
| `line` | `#2B2620` | `#E2D9C6` | fio, borda, divisor |
| `gold` | `#C9A45A` | `#C9A45A` | **só dinheiro em movimento ou confirmado**. Fundo ou traço, com `on-gold` em cima |
| `on-gold` | `#0C0A08` | `#0C0A08` | texto sobre `gold` |
| `gold-ink` | `#D9B66C` | `#7A5A12` | valor confirmado escrito como texto |
| `cream` | `#F3E6C4` | `#F3E6C4` | só no mascote |
| `ok` / `ok-ink` | `#3DD68C` / `#3DD68C` | `#1F9D55` / `#146C3A` | semáforo verde |
| `warn` / `warn-ink` | `#F5B83D` / `#F5B83D` | `#E8A317` / `#8A5A00` | semáforo amarelo |
| `risk` / `risk-ink` | `#FF6369` / `#FF6369` | `#E5484D` / `#B42318` | semáforo vermelho, adicional recusado |

- O escuro é o padrão da marca e da demo. O claro segue `prefers-color-scheme: light` e precisa funcionar igual.
- Variante sem `-ink` é preenchimento. Variante `-ink` é texto. Assim o contraste fica AA nos dois modos.
- Semáforo nunca depende só da cor: sempre bolinha + palavra (`Steady`, `Watch`, `Risky`).

## Tipografia

| Papel | Fonte | Variável CSS | Classe |
|---|---|---|---|
| Título e texto | Epilogue (variável) | `--font-sans` | `font-sans` (padrão do `body`) |
| Números, rótulos, hash | JetBrains Mono | `--font-mono` | `font-mono tabular-nums` |

- Títulos em peso 500, texto em 400, botões e rótulos em 500. Frase com só a primeira letra maiúscula.
- Título grande com `tracking-[-0.045em]`.
- Todo valor monetário usa `<Money>`: mono tabular, "$" menor, cor certa.

| Token | Tamanho | Uso |
|---|---|---|
| `text-money` | `clamp(3.5rem, 14vw, 7.5rem)` | o valor principal da tela |
| `text-display` | `clamp(2.5rem, 8vw, 5.5rem)` | título de página |
| `text-title` | `clamp(1.5rem, 4vw, 2rem)` | título de seção e cartão |
| `text-body` | `1rem` | texto |
| `text-label` | `0.75rem`, mono, caixa-alta, `tracking-[0.08em]` | rótulos técnicos |

## Espaço, forma e grade

- Base de 4 px. Seção com `py-16` no celular e `py-24` no desktop.
- Raio preciso, de fintech: `rounded-sm` 4 px (chip, input), `rounded-md` 8 px (botão), `rounded-lg` 12 px (cartão). Pílula só em chip de status.
- Sem sombra na interface. Profundidade vem de `surface` sobre `paper` e do fio `line`. O mascote tem o próprio contorno grosso, que já separa do fundo.
- Grade: uma coluna até 768 px, conteúdo com `max-w-[1120px]`, margem lateral `px-5` no celular e `px-8` acima de 768 px. Bordas esquerda e direita iguais.

## Movimento (GSAP)

Tokens em `lib/motion.ts`. Use sempre esses nomes, nunca número solto.

| Token | Valor | Uso |
|---|---|---|
| `dur.fast` | 0.16 s | hover, foco, troca de cor |
| `dur.base` | 0.32 s | entrada de elemento, chip mudando de estado |
| `dur.slow` | 0.64 s | número contando, ponteiro do medidor |
| `dur.story` | 1.2 s | dinheiro percorrendo a linha |
| `ease.out` | `power3.out` | entradas |
| `ease.inOut` | `expo.inOut` | dinheiro viajando |
| `ease.snap` | `back.out(1.6)` | carimbo de "confirmado", coroa do rei |

**Regras:**
1. **Só anima estado real.** Cada animação corresponde a uma resposta do servidor. Nunca animar "pago" antes do RPC confirmar (AGENTS.md, seção 5).
2. **Três momentos de assinatura**, e só eles ganham coreografia: (a) dinheiro percorrendo a linha até o cofre e depois até o freelancer; (b) o adicional recusado se soltando da linha e caindo; (c) o ponteiro do medidor de risco assentando. O resto é transição curta.
3. **O mascote reage, não decora.** Estados: `idle`, `guarding` (depósito confirmado), `releasing` (pagamento liberado), `refusing` (adicional recusado). Versão animada no Rive quando existir; até lá, SVG com GSAP. Nada de loop decorativo.
4. **Números contam**, não trocam: quando um valor muda, ele rola de um para o outro em `dur.slow`.
5. **Microinterações:** botão sobe 1 px no hover e afunda no clique; cartão com link sobe 2 px; sublinhado se desenha. Nada inclina.
6. **`prefers-reduced-motion`:** todo GSAP passa por `gsap.matchMedia()`. Com redução ativa, só opacidade em `dur.fast`.
7. Anime só `transform` e `opacity`. Em React use `useGSAP` de `@gsap/react`.

## Componentes base (`components/ui/`)

| Componente | Faz |
|---|---|
| `Logo` | `variant="simbolo" \| "horizontal" \| "vertical"`, escolhe sozinho a versão clara ou escura pelo tema. |
| `Mascot` | o rei no cofre, `state="idle" \| "guarding" \| "releasing" \| "refusing"`. |
| `Button` | `variant="primary"` (tinta), `"gold"` (só para ação que move dinheiro), `"ghost"`. Alvo de toque ≥ 44 px, foco visível. |
| `Money` | valor em $ ou token, mono tabular, `size="hero" \| "lg" \| "md"`, `tone="default" \| "gold" \| "muted"`, conta ao mudar. |
| `Signal` | semáforo: `level="ok" \| "warn" \| "risk"`, bolinha + palavra. |
| `NetworkTag` | rótulo mono `DEVNET` ou `MAINNET · READ ONLY`. |
| `MoneyLine` | a linha do dinheiro: cliente → cofre → freelancer, com `stage` controlando até onde o ouro pintou. Base do cofre da LT-18. |

## Acessibilidade e responsividade (não negociável)

- Celular primeiro: desenhe em 390 px e depois abra. Confira em 320, 390, 768, 1024 e 1440.
- Contraste AA em todo texto. Foco visível: anel de 2 px em `gold` com afastamento de 2 px.
- Alvo de toque ≥ 44 × 44 px.
- `lang="en"`, interface em inglês conforme `docs/brand-voice.md`. Logo e mascote com `alt` descritivo.
- Crédito à CoinGecko ao lado de todo preço, liquidez e volatilidade (AGENTS.md, seção 4), em `text-label muted`.

## Proibido

- Gradiente de fundo, glassmorphism, glow, roxo/azul "cripto".
- `gold` na interface em algo que não seja dinheiro se movendo ou confirmado.
- Mascote inteiro como logo, ou logo deformada.
- Emoji como ícone.
- Hex, duração ou curva soltos no código fora dos tokens.
- Animação decorativa em loop.

## Exceção da landing (LT-39)

Só em `/`: a página é contada como uma timeline de edição de vídeo. Ficam permitidos (a) loops ociosos no hero (moeda percorrendo a linha, timecode, rato correndo), que pausam com a aba oculta ou o hero fora da tela, e (b) storytelling preso ao scroll (ScrollTrigger com pin no desktop, janelas arrastáveis com Draggable/Inertia, anime.js nos detalhes).

- As telas do produto seguem a regra "só estado real anima" e o "Proibido" acima (sem loop decorativo).
- `prefers-reduced-motion` continua parando tudo na landing: sem loop, sem pin, sem esconder conteúdo.
- Ouro continua só onde há dinheiro se movendo (moeda, botão de depósito, $294, preenchimento da linha).
- Esta mudança de regra precisa da revisão da Marianne antes do merge.
