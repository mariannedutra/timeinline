# Design system do Timeinline

Fonte de verdade visual. Toda tela nova usa estes tokens e estas regras. Mudar um token exige PR revisado pelos dois.
A referência viva fica em `/design` (rode `pnpm dev` e abra `http://localhost:3000/design`).

## Conceito: "o extrato que se move"

O Timeinline é um extrato bancário preciso que ganhou movimento. O dinheiro percorre **uma linha**: cliente → cofre → freelancer. Essa linha é a marca. Aparece no cofre, na lista de etapas, no recibo e no carregamento.

- **Papel e tinta.** Fundo de papel quente e texto em tinta quase preta. Fios finos (1 px) no lugar de sombra. Nada de gradiente neon, vidro fosco ou roxo de cripto.
- **Números são o herói.** Valores em dólar ficam enormes, em mono tabular. US$ 300, US$ 294 e a taxa precisam ser lidos a dois metros do celular.
- **Uma cor de destaque: o Sinal.** Verde-limão elétrico, usado **só onde dinheiro se move ou foi confirmado**: o trecho da linha percorrido, o valor liberado, o botão que deposita. Em nenhum outro lugar.
- **Rótulos técnicos em mono caixa-alta.** `DEVNET`, `MAINNET · SÓ LEITURA`, hash da transação, carimbo de hora. Passa honestidade de rede sem texto extra.

## Cores

Tokens em `app/globals.css`. Use as classes do Tailwind geradas por `@theme` (`bg-paper`, `text-ink`, `border-line`, `bg-signal`...). Nunca use hex solto nem `zinc-*`/`gray-*` do Tailwind.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `paper` | `#F4F1EA` | `#0D0E0B` | fundo da página |
| `surface` | `#FBFAF6` | `#17181A` | cartão, folha, modal |
| `ink` | `#0E0F0C` | `#EDEBE4` | texto principal, botão primário |
| `muted` | `#5B5D55` | `#9A9C92` | texto secundário, legenda |
| `line` | `#D9D4C7` | `#2A2C27` | fio, borda, divisor |
| `signal` | `#C6F432` | `#C6F432` | **só dinheiro em movimento**. Sempre como fundo ou traço, com texto `ink` claro (`#0E0F0C`) em cima |
| `signal-ink` | `#2F5200` | `#C6F432` | valor confirmado escrito como texto |
| `ok` / `ok-ink` | `#1F9D55` / `#146C3A` | `#3DD68C` / `#3DD68C` | semáforo verde |
| `warn` / `warn-ink` | `#E8A317` / `#8A5A00` | `#F5B83D` / `#F5B83D` | semáforo amarelo |
| `risk` / `risk-ink` | `#E5484D` / `#B42318` | `#FF6369` / `#FF6369` | semáforo vermelho, adicional recusado |

- Variante sem `-ink` é preenchimento (bolinha, barra, traço). Variante `-ink` é texto. Assim o contraste fica AA no claro.
- Semáforo nunca depende só da cor: sempre bolinha + palavra (`Seguro`, `Atenção`, `Risco`).
- Modo escuro segue `prefers-color-scheme`. Os dois modos são cidadãos de primeira classe: a demo pode ser gravada no escuro.

## Tipografia

| Papel | Fonte | Variável CSS | Classe |
|---|---|---|---|
| Título e texto | Schibsted Grotesk (variável) | `--font-sans` | `font-sans` (padrão do `body`) |
| Destaque editorial | Instrument Serif itálico | `--font-serif` | `font-serif italic` |
| Números, rótulos, hash | Geist Mono | `--font-mono` | `font-mono tabular-nums` |

- **Serifa itálica só em uma palavra por tela**, para dar voz: "pague no token que *tem*". Nunca em parágrafo.
- Todo valor monetário usa o componente `<Money>`. Ele já aplica mono tabular, o "US$" menor e a cor certa.
- Escala fluida (classes `text-*` customizadas):

| Token | Tamanho | Uso |
|---|---|---|
| `text-money` | `clamp(3.5rem, 14vw, 7.5rem)` | o valor principal da tela |
| `text-display` | `clamp(2.25rem, 7vw, 4.5rem)` | título de página |
| `text-title` | `clamp(1.5rem, 4vw, 2rem)` | título de seção e cartão |
| `text-body` | `1rem` | texto |
| `text-label` | `0.75rem`, mono, caixa-alta, `tracking-[0.08em]` | rótulos técnicos |

## Espaço, forma e grade

- Base de 4 px (escala padrão do Tailwind). Respiro generoso: seção com `py-16` no celular e `py-24` no desktop.
- Raio: `rounded-sm` 6 px (chip, input), `rounded-md` 10 px (botão), `rounded-lg` 16 px (cartão). Pílula só em chip de status.
- Sem sombra. Profundidade vem de `surface` sobre `paper` e do fio `line`. Única exceção: o cofre na LT-18 pode ter sombra própria.
- Grade: uma coluna até 768 px, conteúdo com `max-w-[1120px]`, margem lateral `px-5` no celular e `px-8` acima de 768 px.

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
| `ease.snap` | `back.out(1.6)` | carimbo de "confirmado" |

**Regras:**
1. **Só anima estado real.** Cada animação corresponde a uma resposta do servidor. Nunca animar "pago" antes do RPC confirmar (AGENTS.md, seção 5).
2. **Três momentos de assinatura**, e só eles ganham coreografia: (a) dinheiro percorrendo a linha até o cofre e depois até o freelancer; (b) o adicional recusado se soltando da linha e caindo; (c) o ponteiro do medidor de risco assentando. O resto é transição curta.
3. **Números contam**, não trocam: quando um valor muda, ele rola de um para o outro em `dur.slow`.
4. **`prefers-reduced-motion`:** todo GSAP passa por `gsap.matchMedia()`. Com redução ativa, só opacidade em `dur.fast`, sem deslocamento nem contagem.
5. Anime só `transform` e `opacity`. Nada de `width`, `top` ou `filter` em loop.
6. Em React use `useGSAP` de `@gsap/react` (limpa sozinho ao desmontar). Nada de `useEffect` com GSAP.

## Componentes base (`components/ui/`)

| Componente | Faz |
|---|---|
| `Button` | `variant="primary"` (tinta), `"signal"` (só para ação que move dinheiro), `"ghost"`. Alvo de toque ≥ 44 px, foco visível. |
| `Money` | valor em US$ ou token, mono tabular, `size="hero" \| "lg" \| "md"`, `tone="default" \| "signal" \| "muted"`, conta ao mudar. |
| `Signal` | semáforo: `level="ok" \| "warn" \| "risk"`, bolinha + palavra. |
| `NetworkTag` | rótulo mono `DEVNET` ou `MAINNET · SÓ LEITURA`. |
| `MoneyLine` | a linha da marca: nós cliente → cofre → freelancer, com `stage` controlando até onde o Sinal pintou. Base do cofre da LT-18. |

## Acessibilidade e responsividade (não negociável)

- Celular primeiro: desenhe em 390 px e depois abra.
- Contraste AA em todo texto. Foco visível: anel de 2 px em `ink` com afastamento de 2 px.
- Alvo de toque ≥ 44 × 44 px.
- `lang="pt-BR"` e textos em português.
- Crédito à CoinGecko ao lado de todo preço, liquidez e volatilidade (AGENTS.md, seção 4), em `text-label muted`.

## Proibido

- Gradiente de fundo, glassmorphism, glow neon, roxo/azul "cripto".
- `signal` em algo que não seja dinheiro se movendo ou confirmado.
- Emoji como ícone.
- Hex, duração ou curva soltos no código fora dos tokens.
- Animação decorativa em loop.
