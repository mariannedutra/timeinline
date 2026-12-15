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
| `focus` | `#8AB4D8` | `#1D4F7A` | anel de foco (`:focus-visible`, 2 px + 2 px de recuo). Azul frio, nunca gold. Contraste 9,0:1 (paper) e 8,3:1 (surface) no escuro; 7,6:1 e 8,4:1 no claro |
| `gold` | `#C9A45A` | `#C9A45A` | **só dinheiro em movimento ou confirmado**. Fundo ou traço, com `on-gold` em cima |
| `on-gold` | `#0C0A08` | `#0C0A08` | texto sobre `gold` |
| `gold-ink` | `#D9B66C` | `#7A5A12` | valor confirmado escrito como texto |
| `cream` | `#F3E6C4` | `#F3E6C4` | mascote |
| `lamp` | `#F2C98B` | `#E0A24A` | **só luz de poste no cenário da landing** (cone e poça, 8 a 14% de opacidade). Nunca texto, nunca dinheiro: não confundir com `gold` |
| `brand-dark` | `#0C0A08` | `#0C0A08` | contorno de 3 px e texto do balão; igual nos dois temas |
| `clip-teal` | `#3FA7A0` | `#3FA7A0` | **só decoração de timeline** (ver "Cores de clipe") |
| `clip-rose` | `#E06C8C` | `#E06C8C` | idem |
| `clip-mango` | `#F08A3C` | `#F08A3C` | idem |
| `on-clip` | `#0C0A08` | `#0C0A08` | texto sobre clipe é sempre escuro |
| `ok` / `ok-ink` | `#3DD68C` / `#3DD68C` | `#1F9D55` / `#146C3A` | semáforo verde |
| `warn` / `warn-ink` | `#F5B83D` / `#F5B83D` | `#E8A317` / `#8A5A00` | semáforo amarelo |
| `risk` / `risk-ink` | `#FF6369` / `#FF6369` | `#E5484D` / `#B42318` | semáforo vermelho, adicional recusado |

- O escuro é o padrão da marca e da demo. O claro segue `prefers-color-scheme: light` e precisa funcionar igual.
- Variante sem `-ink` é preenchimento. Variante `-ink` é texto. Assim o contraste fica AA nos dois modos.
### Cores de clipe (LT-39)

`clip-teal`, `clip-rose` e `clip-mango` são **rótulos de clipe, como num editor de vídeo**. Não são cor de destaque e não competem com o ouro.

- **Onde:** curvas de keyframe decorativas no hero da landing, blocos de clipe dentro das janelas (proposta, editor, adicional), marcadores de capítulo no scrubber, ponto de cor do cursor e bolinhas da barra de título.
- **Nunca:** em dinheiro, em semáforo (`ok`/`warn`/`risk` continuam sendo os únicos que significam estado), em texto corrido, em botão ou em link.
- **Contraste:** são iguais nos dois temas. Texto sobre clipe usa `on-clip` (≥ 6:1). Como são decoração `aria-hidden`, sem informação, o contraste do bloco com o fundo claro (≈ 2,6:1 no teal) não entra na regra de componente de interface do AA.
- Mudar um desses hex exige PR revisado pelos dois, como qualquer token.

- Semáforo nunca depende só da cor: sempre bolinha + palavra (`Steady`, `Watch`, `Risky`).

## Tipografia

| Papel | Fonte | Variável CSS | Classe |
|---|---|---|---|
| Título e texto | Epilogue (variável) | `--font-sans` | `font-sans` (padrão do `body`) |
| Números, rótulos, hash | JetBrains Mono | `--font-mono` | `font-mono tabular-nums` |
| Fala do rei e frase-assinatura | Sedgwick Ave Display (400), letra de pichação | `--font-comic` (vem de `--font-sedgwick`, do `next/font`) | `font-comic` |

- Títulos em peso 500, texto em 400, botões e rótulos em 500. Frase com só a primeira letra maiúscula.
- Título grande com `tracking-[-0.045em]`.
- `font-comic` **só** nos balões do rei e nas frases-assinatura de `docs/brand-voice.md`. Nunca em botão, rótulo, valor em dólar, erro ou texto corrido. No máximo uma assinatura por tela (um balão conta). Tamanho `text-title` ou `text-display`, `tracking-normal`, peso normal (a fonte só tem um).
- Todo valor monetário usa `<Money>`: mono tabular, "$" menor, cor certa.

| Token | Tamanho | Uso |
|---|---|---|
| `text-money` | `clamp(3.815rem, 14vw, 7.451rem)` | o valor principal da tela |
| `text-display` | `clamp(2.441rem, 8vw, 5.96rem)` | título de página |
| `text-title` | `clamp(1.563rem, 4vw, 1.953rem)` | título de seção e cartão |
| `text-body` | `1rem` | texto |
| `text-small` | `0.8rem` | texto secundário, legenda |
| `text-label` | `0.75rem`, mono, caixa-alta, `tracking-[0.08em]` | rótulos técnicos |

Escala 1,25 sobre 16 px (12,8 / 16 / 20 / 25 / 31 / 39 / 49 / 61 / 76 / 95 / 119); os tokens fluidos usam os extremos da escala. Fibonacci descartado: passos crescem rápido demais para interface.

## Espaço, forma e grade

- Base de 4 px. Passos usados:

| px | Tailwind | Uso típico |
|---|---|---|
| 4 | `1` | ícone e texto |
| 8 | `2` | itens de um grupo |
| 12 | `3` | padding de chip e botão |
| 16 | `4` | padding de cartão |
| 24 | `6` | entre blocos |
| 32 | `8` | margem lateral desktop |
| 48 | `12` | entre grupos |
| 64 | `16` | seção no celular |
| 96 | `24` | seção no desktop |

- Seção com `py-16` no celular e `py-24` no desktop.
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
| `ease.settle` | `elastic.out(1, 0.5)` | só na landing: janela assentando depois de arrastada (geleia) |

**Regras:**
1. **Só anima estado real.** Cada animação corresponde a uma resposta do servidor. Nunca animar "pago" antes do RPC confirmar (AGENTS.md, seção 5).
2. **Três momentos de assinatura**, e só eles ganham coreografia: (a) dinheiro percorrendo a linha até o cofre e depois até o freelancer; (b) o adicional recusado se soltando da linha e caindo; (c) o ponteiro do medidor de risco assentando. O resto é transição curta.
3. **O mascote reage, não decora.** Estados: `idle`, `guarding` (depósito confirmado), `releasing` (pagamento liberado), `refusing` (adicional recusado). Versão animada no Rive quando existir; até lá, SVG com GSAP. Nada de loop decorativo.
4. **Números contam**, não trocam: quando um valor muda, ele rola de um para o outro em `dur.slow`.
5. **Microinterações:** botão sobe 1 px no hover e afunda no clique; cartão com link sobe 2 px; sublinhado se desenha. Nada inclina.
6. **`prefers-reduced-motion`:** todo GSAP passa por `gsap.matchMedia()`. Com redução ativa, só opacidade em `dur.fast`.
7. Anime só `transform` e `opacity`. Em React use `useGSAP` de `@gsap/react`.

### Encanto em toda interação (LT-55)

Regra obrigatória, estilo Duolingo: toda interação tem uma resposta pequena, em GSAP ou CSS. Sempre dentro de `FULL` (`lib/motion.ts`) ou `motion-safe:`; com `prefers-reduced-motion` não há movimento nenhum.
- **Botão primário:** aperto tátil. Sobe a borda de baixo (`border-b-4`) e, no clique, desce 2 px e a borda cai para 2 px. Sombra só assim, com borda; nenhuma outra sombra projetada.
- **Painel (`Sheet`):** abre com mola curta (`ease.snap`).
- **Cartões de cliente:** entram em escalonado.
- **Ícone da aba ativa:** pula ao ativar.
- **Campo em foco:** sobe 1 px.
- **Envio com sucesso:** o rei aparece e pula antes de navegar. É "enviado", não "pago": sem ouro, sem celebração de dinheiro.
- **Limites:** dinheiro e estado nunca animam antes de o servidor confirmar. Um componente por finalidade: todo botão é o `Button`, sem botão avulso.

## Fala do rei em pichação (LT-47)

`components/ui/Bubble.tsx` (o nome ficou por compatibilidade). A fala é grafite no muro, não balão: `font-comic` (Sedgwick Ave Display), preenchimento `ink` (creme no escuro, preto no claro, AA nos dois temas), contorno `brand-dark` de 3 px com `paint-order: stroke`, sombra deslocada em `clip-rose` e uma névoa rosa borrada atrás (decoração), três pingos de tinta escorrendo. Inclina -3°: é a única peça que inclina, porque pichação não sai reta. Entrada em `app/landing/bubble.ts` (anime.js): o texto abre da esquerda para a direita em ~650 ms com ease irregular (traço de spray), a névoa pisca e assenta, os pingos escorrem depois. `showBubble` devolve o estado estático (movimento reduzido). `size="display"` só para o slogan. Uma fala por mascote; nunca cruza texto corrido.

## Componentes base (`components/ui/`)

| Componente | Faz |
|---|---|
| `Logo` | `variant="simbolo" \| "horizontal" \| "vertical"`, escolhe sozinho a versão clara ou escura pelo tema. |
| `Mascot` | o rei no cofre, `state="idle" \| "guarding" \| "releasing" \| "refusing"`. |
| `Button` | `variant="primary"` (tinta), `"gold"` (só para ação que move dinheiro), `"ghost"`. Alvo de toque ≥ 44 px, foco visível. |
| `Money` | valor em $ ou token, mono tabular, `size="hero" \| "lg" \| "md"`, `tone="default" \| "gold" \| "muted"`, conta ao mudar. |
| `Signal` | semáforo: `level="ok" \| "warn" \| "risk"`, bolinha + palavra. |
| `NetworkTag` | rótulo mono `DEVNET` ou `MAINNET · READ ONLY`. |
| `Bubble` | fala do rei em pichação, `size="title" \| "display"`. A única peça com `font-comic` (fora as frases-assinatura). |
| `MoneyLine` | a linha do dinheiro: cliente → cofre → freelancer, com `stage` controlando até onde o ouro pintou. Base do cofre da LT-18. |

## Acessibilidade e responsividade (não negociável)

- Celular primeiro: desenhe em 390 px e depois abra. Confira em 320, 390, 768, 1024 e 1440.
- Contraste AA em todo texto. Foco visível: anel de 2 px em `gold` com afastamento de 2 px.
- Alvo de toque ≥ 44 × 44 px.
- `lang="en"`, interface em inglês conforme `docs/brand-voice.md`. Logo e mascote com `alt` descritivo.
- Crédito à CoinGecko ao lado de todo preço, liquidez e volatilidade (AGENTS.md, seção 4), em `text-label muted`.

## Proibido

- Gradiente de fundo, glassmorphism, glow, roxo/azul "cripto" (única exceção: o halo dourado do hero, ver "Exceção da landing").
- `gold` na interface em algo que não seja dinheiro se movendo ou confirmado.
- Mascote inteiro como logo, ou logo deformada.
- Emoji como ícone. A biblioteca de ícones é só MingCute (`components/ui/Icon.tsx`); Lucide, Heroicons e Font Awesome não.
- Hex, duração ou curva soltos no código fora dos tokens.
- Animação decorativa em loop (a landing tem exceção, ver acima).

## Exceção da landing (LT-39)

Só em `/` (a página `/how-it-works` é calma, sem movimento pesado, e segue as regras gerais): a página é contada como uma timeline de edição de vídeo. Ficam permitidos (a) loops ociosos no hero (moeda percorrendo a linha, timecode, rato correndo, curvas de keyframe ao fundo), que pausam com a aba oculta ou o hero fora da tela, e (b) storytelling preso ao scroll (ScrollTrigger com pin no desktop, cursor roteirizado, anime.js nos detalhes).

- As telas do produto seguem a regra "só estado real anima" e o "Proibido" acima (sem loop decorativo).
- `prefers-reduced-motion` continua parando tudo na landing: sem loop, sem pin, sem esconder conteúdo. Cada animação vive em `gsap.matchMedia()` com `FULL`/`REDUCED` de `lib/motion.ts`, e o estado final estático é o markup padrão.
- Ouro continua só onde há dinheiro se movendo (moeda, moedas do cofre, o $300 do cofre, o $294, as coroas da chuva). As cores de clipe são decoração de timeline, não destaque (ver "Cores de clipe").
- **Ícones: MingCute** (Apache-2.0), pelo `components/ui/Icon.tsx`. Só os ícones usados entram no bundle: `scripts/build-icons.mts` (`pnpm icons`) gera `components/ui/icons.ts` a partir de `@iconify-json/mingcute`, sem busca em rede na execução. Lucide, Heroicons e Font Awesome **não** são usados. Ícone só onde informa (check do "Deal", tesoura nos cortes, X da recusa, download da exportação), nunca como enfeite.
- **Cursor roteirizado (desktop, nos capítulos 3 e 5 e, ao fundo, no hero, onde arrasta losangos de keyframe):** cursor SVG (preenchimento `brand-dark`, contorno `cream`, etiqueta "King" em cor de clipe) entra pela direita, vira mão ao agarrar a barra de título e arrasta a janela até o lugar. A janela deforma em **geleia** (`skewX`, `scaleX`, `scaleY` pela velocidade do arrasto). O usuário não arrasta nada. Mobile (< 768 px): sem cursor e sem arrasto, a janela já está no lugar.
- **Regras de tempo do scrub:** o arrasto começa quando o texto do capítulo começa a entrar (`start: "top 80%"`), com `scrub: 1` (`scrubDrag`, nunca acima de 1,2). O gatilho termina antes do fim do pin (0,8 tela mais 40% do pin); o arrasto acaba em ~85% desse trecho e o resto é pausa de leitura. Pins usam `anticipatePin: 1`. No mobile os pins são mais curtos (matchMedia).
- **Uma composição por capítulo** (o tema de edição, a régua e o playhead do scrubber ficam):
  1. *You agree on a price:* chat dividido, "You" de um lado e o editor do outro, mensagens entrando em escalonado com o scroll e o carimbo "Deal". Sem pin.
  2. *The money waits in the vault:* rei gigante sobre o cofre, pin com 3 passos (moedas caem com squash e o cofre afunda 4 px; a porta fecha; a chave gira) e um "$300" que sobe junto, com "+ a safety margin" (o cofre guarda $300 mais a margem, nunca "$294 reservado"). O rei espia por trás do cofre (clipPath + y) e pisca; após 8 s sem entrada ele cochila (olho fechado e "z" subindo) e qualquer entrada o acorda.
  3. *The editor makes the cuts:* tira de filme horizontal; o scroll vertical move o `x` da tira com o playhead fixo no centro e o corredor atrás dele. O cursor arrasta a janela (uso 1 de 2).
  4. *Extra requests get their own price:* sem pin. "+$70" gigante (~60% da largura da tela) e um clipe rosa que se descola da timeline com física simples (rotação e queda).
  5. *Approve, and the editor gets paid:* barra "Rendering" presa ao scroll. Aos 100% dispara um momento normal (sem scrub): carimbo "PAID" (escala 2→1 com rotação), tremida de tela (`x`) e ~20 coroas pequenas caindo (`power1.in`, somem). Mostra "Editor gets $294" e "Fee: $6 (2%)". O cursor arrasta a janela de exportação (uso 2 de 2).
- **Carimbo PAID e chuva de coroas são encenação da demo, só na landing.** No produto, "paid" só anima depois que o RPC confirma.
- **Hero de borda a borda (LT-44):** no desktop o hero ocupa a largura toda (a seção não tem `max-w`; o conteúdo usa um contêiner largo de até 1760 px com gutter de 20 px no celular, 40 px a partir de `md` e 64 px a partir de `xl`). A régua de baixo vai de ponta a ponta. Sem rolagem horizontal em 390 px.
- **Fundo do hero: curvas de keyframe (exceção a "sem glow"; precisa da revisão da Marianne):** no lugar das pistas e das bordas antigas (removidas, `EdgeTracks` e `HeroTracks` não existem mais), o fundo é o motivo de editor de gráfico de animação: três curvas bézier suaves (ondas de ease, tangentes planas) com losangos de keyframe, traço fino de 1,5 px, cor de clipe (`clip-teal`, `clip-rose`, `clip-mango`; nunca ouro) e opacidade baixa (decoração, não texto). Em loop ocioso (o hero nunca para sozinho, para o monitor de feira): cada keyframe "respira" devagar e, de tempos em tempos, o cursor roteirizado (o mesmo de `Cursor.tsx`, com a etiqueta "King") pega um losango e o arrasta, e a curva se refaz ao vivo; depois solta e a curva volta. Tudo pausa com `document.hidden` ou hero fora da tela. Movimento reduzido: curvas estáticas, sem cursor. Mais **um** halo radial dourado baixo, só atrás da moeda e do cofre do hero, com uma sombra suave embaixo. Nada de grão nem de gradiente geral de fundo. O resto da interface continua sem sombra e sem glow.
- **Nada decorativo cruza texto (regra do hero):** as curvas e o cursor vivem numa zona vazia, atrás do rato (coluna da direita, abaixo do balão, nunca sob o título, os parágrafos, a linha do dinheiro "You, Vault, Editor" ou os botões). A zona é recortada (SVG com `overflow` oculto e máscara na borda esquerda) e os losangos que o cursor arrasta ficam nos lados do rato, visíveis. Conferido por script em 1440 e 390 px (nenhum ponto de curva, losango ou cursor dentro do retângulo de um texto, ao longo de ~20 s). Contraste AA vale para todo texto; decoração fica sempre atrás dele.
- **Tudo aparece no scroll** (decisão do dono): texto é "cortado" (`clip-path` de `inset(0 100% 0 0)` até 0, em escalonado) e chip ou tag aparece como keyframe (pop com `ease.snap`). Não é o fade-up genérico. O hero mantém só a entrada de carregamento. Movimento reduzido: tudo visível, sem cursor, sem pop.
- **Falas do rei** entram como traço de spray (anime.js, ver "Fala do rei em pichação"). **Hero sem número grande:** a landing é para leigos; os números grandes ($300, +$70, $294) ficam nos capítulos.
- **Rua de Nova York à noite (LT-45, aprovado pelo Mario em 12/12; precisa da revisão da Marianne):** cada capítulo tem um cenário `aria-hidden` (`app/landing/Street.tsx`) atrás do conteúdo: parede de tijolo em fio `line` com máscara de borda, cone e poça de luz de um poste em `lamp` (o lado alterna por capítulo), grão (feTurbulence, 5%), vinheta nas bordas e 1 ou 2 objetos de rua em traço fino: escada de incêndio, hidrante, bueiro com vapor, cone (`clip-mango`) e a placa "Long Tail Av" (`clip-teal` com texto `on-clip`). Exceção a "sem gradiente/glow" **só** nesse cenário e no halo do hero. Objetos ficam nas margens (≥ 1400 px) ou na faixa de baixo; no celular, um objeto de 40 px na faixa de baixo. Parallax por camada (parede devagar, objetos mais rápido); o vapor é loop ocioso que pausa fora da tela. Movimento reduzido: cenário estático.
- **Passagem entre capítulos (estudo da Apple, LT-45):** (1) **sobreposição**: no desktop, o conteúdo do capítulo que sai encolhe para 0,94 e apaga para 0,55 enquanto o próximo sobe com uma faixa de sombra de 80 px na borda de cima, como um cartão por cima do outro (a seção nunca recebe transform, por causa dos pins); (2) **tom de fundo gradual** (`--tone` do `main`, `paper` ↔ `surface`); (3) **bastão** (`Baton.tsx`): um elemento do fim de um capítulo voa e vira o primeiro do próximo (Deal → moeda, chave → clipe, clipe → adicional, corte → chip). O "Paid" não voa até o fecho: o botão do fecho entra sozinho; (4) **título que acende** palavra por palavra (0,22 → 1, scrub); (5) ponto de corte no scrubber que fica sólido quando o playhead passa.
- **Slogan "Every rat has a long tail." (LT-47):** seção própria antes do fecho, pichação em tamanho display com tinta escorrendo: cerca de metade das letras tem um pingo (`ink`, 3 a 7 px, gota na ponta) que cresce com o scroll em velocidades diferentes; o mais longo chega ao fim da seção e algumas gotas se soltam. No celular, metade dos pingos e mais curtos. Movimento reduzido: pingos desenhados e parados.
- **Fecho no esgoto (`Close.tsx` + `Sewer.tsx`):** "Be a rat. Be a king." sobre uma **foto real** de túnel de tijolo vazio (St. Louis, 1880–1900, domínio público, Missouri History Museum via Wikimedia Commons; `public/landing/sewer.webp`, em cinza). O desenho em SVG saiu porque tinha cara de ilustração gerada. Limpo, nunca sujo: sem esgoto aberto, sem gente, sem lixo. Véu na cor `paper` (forte à esquerda, onde fica o texto; por igual no celular) garante AA; foto a 60% de opacidade (45% no tema claro). Sem animação: é cenário, não estado. Título, texto e botão entram juntos pela esquerda (fade + `x`, uma vez, em `top 70%`).
- **Abertura da marca (`Intro.tsx`):** na primeira visita da sessão, com movimento liberado: tela `paper`, o símbolo entra com pop (`ease.snap`) no centro, o nome "timeinline" sai de trás dele enquanto o conjunto se recentra, um timecode mono conta embaixo e uma cortina sobe revelando o hero (~2,5 s). Usa a logo horizontal oficial em duas camadas recortadas, sem redesenhar a marca. O hero espera a cortina (`INTRO_S`). Movimento reduzido, visita repetida (sessionStorage) ou JS fora: não aparece; um fallback em CSS esconde a tela após 4 s.
- **Chat do capítulo 1:** mensagens "You" em balão sólido `ink` com texto `paper`; a do editor em `surface` com borda `ink` de 2 px e sombra em bloco `brand-dark` (sem desfoque), para não sumir na parede.
- **Capítulo 4:** o "+$70" fica grande e em `muted` (não foi cobrado) e, quando o clipe rosa se solta, cai um carimbo "REFUSED" em `risk-ink` por cima, no mesmo estilo do "Deal" e do "Paid". A barra vermelha riscando saiu.
- **Fatos em destaque (LT-46):** valor, taxa e margem nunca ficam em `muted`. Fato é `text-ink` mono tabular, maior quando é o assunto ("Fee: $6 (2%)" em `text-lg md:text-title`, "+ a safety margin" com rótulo mono `Margin`); dentro de parágrafo, o número vai em `<strong className="font-medium text-ink">`. Ouro continua só no $300 do cofre e no $294 pago. Na linha do recusado, só o ícone e "Refused." ficam em `risk-ink`; o resto é `ink`.
- **Rodapé (LT-46, `Footer.tsx`):** quando entra na tela (uma vez), o corredor do rei atravessa a borda de cima e para perto da direita; uma régua de timecode na borda se preenche em `ink` atrás dele (sem ouro); "Every rat has a long tail." vira a manchete do rodapé em pichação. Movimento reduzido: corredor parado à direita, régua cheia, tudo visível.
- **FAQ:** maior no desktop: rótulo `Q01` mono, pergunta em `text-title`, linhas altas, sinal de mais e menos em fio, linha que anda 4 px no hover.
- **Linha de metrô no hero (LT-47):** substitui as bolinhas "You, Vault, Editor". Mapa de metrô genérico (sem marca, cor ou fonte da MTA): bolinha de linha "T" (`ink` com letra `paper`), trilho `line` de 6 px, estações `paper` com anel `ink`, rótulos mono. A moeda dourada é o trem (ouro = dinheiro se movendo).
- **Tokens no CSS:** o `@theme` é `inline static` para que todo `--color-*` exista em `:root` (o `Baton` lê as cores por `getComputedStyle`).
- Esta mudança de regra precisa da revisão da Marianne antes do merge.

