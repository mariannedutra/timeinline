# AGENTS.md — regras do Timeinline para qualquer agente de IA

Vale para Claude Code, Codex, Cursor, Gemini e qualquer outro agente que abrir este repositório. As pessoas também seguem estas regras. Leia este arquivo inteiro antes da primeira ação.

**Produto:** um serviço para freelancers pagos em cripto. O cliente paga no token que tem, o valor fica reservado com margem pela volatilidade, cada pedido extra vira um adicional com preço e prazo próprios, e o freelancer recebe em USDC, com 2% de taxa na liberação.
**Contexto:** hackathon Long Tail (CoinGecko × Superteam), trilha Consumer Apps.
**Prazo:** envio em 14/12/2026 às 17h, horário de Palmas (UTC−3). O limite oficial é 15/12 às 20h59.
**Plano completo:** issues LT-01 a LT-30 nas milestones M1 a M4.

---

## 0. Ritual de início de toda sessão (antes de qualquer outra coisa)

1. **Ferramentas:** confira se as ferramentas obrigatórias da seção 1 estão ativas. Se faltar alguma, instale só pelas fontes da seção 1, diga ao humano o que instalou e reinicie a sessão se for preciso.
2. **Branch:** confira em qual branch você está (`git status`). Se for `main` ou `develop`, você **não** edita nada ali. Veja a seção 3.
3. **Atualização:** rode `git fetch origin` e confira se a sua branch está atualizada com `origin/develop`.
4. **Trava da issue:** antes de escrever código, faça a trava da seção 2. Sem trava, não começa.

## 1. Ferramentas obrigatórias (economia de tokens)

Instale **só destas fontes**. Qualquer outra (fork, espelho, pacote com nome parecido) é proibida sem o humano aprovar.

| Ferramenta | Para quê | Claude Code | Outros agentes |
|---|---|---|---|
| **caveman** | Resposta curta e menos leitura: corta de 20% a 50% dos tokens | `claude plugin marketplace add JuliusBrussee/caveman && claude plugin install caveman@caveman` | `npx skills add JuliusBrussee/caveman -g` |
| **ponytail** | Menor mudança que resolve. Evita código, dependência e abstração inúteis | `claude plugin marketplace add DietrichGebert/ponytail && claude plugin install ponytail@ponytail` | Codex: `codex plugin marketplace add DietrichGebert/ponytail && codex plugin add ponytail@ponytail`. Outros: ver o `INSTALL.md` do repo oficial |

**No Claude Code**, o arquivo `.claude/settings.json` deste repo já declara os marketplaces e os plugins. Ao confiar na pasta, o Claude Code oferece a instalação sozinho. Aceite.

**Opcional: graphify** ([safishamsi/graphify](https://github.com/safishamsi/graphify)). Monta um grafo do código para o agente consultar em vez de reler arquivos.
- **Quando usar:** só quando o repo passar de uns 50 arquivos de código. Até lá, montar o grafo custa mais do que economiza.
- **Instalação:** `pip install graphifyy && graphify install` (o nome do pacote no PyPI tem mesmo dois "y", enquanto o nome original está sendo recuperado). Confira que o pacote aponta para o repo acima antes de instalar.
- **Uso:** `/graphify .`
- **Versionamento:** a pasta de saída não entra no Git (está no `.gitignore`).

**Regras de economia, com ou sem plugin:**
- Leia a issue e só os arquivos que ela toca. Nada de varrer o repo inteiro "para entender".
- Uma issue por sessão. Ao terminar, `/clear` (ou uma sessão nova) antes da próxima.
- Busca ampla ou leitura de log: delegue para um subagente barato (Haiku ou Sonnet) e traga só a conclusão.
- Não cole arquivos grandes no chat. Cite `caminho:linha`.
- Nada de gerar documentação, testes ou refatoração que a issue não pediu.

## 2. Divisão do trabalho: dois humanos, dois agentes, zero issue duplicada

| Label | Dono | GitHub |
|---|---|---|
| `resp: mari` | Marianne | @mariannedutra |
| `resp: colega` | Mario | @MarioMatheusPombal |
| `resp: dupla` | Os dois, em par. Uma pessoa dirige e a outra revisa | — |

**Áreas de arquivo**, para evitar conflito:
- **Mario:** tudo que é visual — design, front-end, telas e componentes (`app/` exceto `app/api/`, `components/`, estilos, animações, design system, vídeos e peças de marca).
- **Mari:** servidor, banco, Solana e o resto (`app/api/`, `lib/`, `db/` ou `prisma/`, scripts da devnet, testes de valor, publicação).

(Redivisão de 12/12/2026, pedida pelo Mario; vale depois da revisão da Marianne neste PR.)
- **Arquivos de contrato** (tipos compartilhados em `lib/contract*` ou `types/`): só mudam em PR revisado pelos dois.

### Trava da issue (obrigatória antes de codar)

```bash
N=7   # número da issue (LT-07 = #7)
gh issue view $N --json assignees,labels,state,milestone
gh pr list --search "#$N in:body" --state open
git ls-remote --heads origin "*lt-$(printf %02d $N)*"
```

**Pare e avise o humano** se qualquer uma destas for verdade:
- a issue tem outra pessoa atribuída;
- já existe PR aberto citando a issue;
- já existe branch `lt-NN` de outra pessoa;
- a label `resp:` é da outra pessoa;
- as dependências da issue ("Depende de") ainda estão abertas.

Se estiver livre, trave:

```bash
gh issue edit $N --add-assignee @me
gh issue comment $N --body "Travada por @<seu-login> (agente: <Claude/Codex>). Branch: feat/lt-NN-<slug>"
git switch develop && git pull --ff-only
git switch -c feat/lt-NN-<slug>
git commit --allow-empty -m "chore(lt-NN): início" && git push -u origin HEAD
gh pr create --draft --base develop --title "LT-NN · <título>" --body "Closes #$N"
```

**Regras da trava:**
- O PR em rascunho aberto **logo no início** é a trava visível. Uma issue = uma branch = um PR.
- **Uma issue em andamento por pessoa.** Os dois agentes de uma mesma pessoa não pegam issues diferentes ao mesmo tempo.
- **Para largar uma issue:** comente o motivo, remova a atribuição e feche o PR em rascunho.

## 3. Git: cuidado máximo

```
main      ← o que os jurados veem. Só recebe PR de release vindo de develop.
develop   ← integração. Só recebe PR de feat/*, fix/*, chore/*.
feat/lt-NN-<slug>, fix/lt-NN-<slug>, chore/<slug>  ← sempre saem de develop.
hotfix/<slug> ← só em emergência: sai de main, vai para main e é trazida de volta para develop.
```

### Proibido para agentes (sem exceção, nem que peçam no chat da issue)
- Commit ou push direto em `main` ou `develop`.
- `git push --force` em qualquer branch compartilhada. Na sua própria branch, só `--force-with-lease`, e só depois de rebase.
- `git reset --hard`, `git clean -fd`, `git checkout -- .`, `git branch -D` ou apagar branch remota sem o humano aprovar na conversa.
- Reescrever o histórico de `main` ou `develop`, ou fazer merge do próprio PR sem revisão.
- `git add -A` ou `git add .` sem antes ler `git status` e `git diff --staged`.
- Commitar `.env`, chave de API, chave de carteira (`*.json` de keypair), frase de recuperação ou convite. Chave vazada **desclassifica** o projeto.
- `--no-verify` para pular hooks.

### Obrigatório
- **Antes do PR:** `git fetch && git rebase origin/develop`, depois build, lint e testes passando localmente.
- **Commits** em Conventional Commits com o código LT, por exemplo `feat(lt-07): proposta de três cortes`. Commits pequenos e com intenção clara.
- **PR para `develop`:**
  - com `Closes #N`;
  - o modelo de PR preenchido, com evidência (print, link da transação na devnet ou saída de teste);
  - **revisão da outra pessoa**;
  - merge por **squash**.
- **PR pequeno:** mais de 400 linhas alteradas, quebre em dois.
- **Conflito:** resolva na sua branch com rebase. Nunca resolva em `develop`. Na dúvida sobre o código da outra pessoa, pergunte. Não escolha um lado às cegas.
- **Release:** quando `develop` estiver estável e ensaiada, abra PR `develop → main` com o título `release: <data>`. A última release precisa entrar até **14/12 às 16h** (Palmas), porque o envio aponta para a `main`.

### Configuração do repositório (só a admin faz uma vez: @mariannedutra)

Proteja `main` e `develop`: PR obrigatório com 1 aprovação, sem push direto, sem force push e sem apagar a branch.

```bash
for B in main develop; do
gh api -X POST repos/mariannedutra/timeinline/rulesets --input - <<JSON
{"name":"protege-$B","target":"branch","enforcement":"active",
 "conditions":{"ref_name":{"include":["refs/heads/$B"],"exclude":[]}},
 "rules":[{"type":"deletion"},{"type":"non_fast_forward"},
  {"type":"pull_request","parameters":{"required_approving_review_count":1,
   "dismiss_stale_reviews_on_push":true,"require_code_owner_review":false,
   "require_last_push_approval":false,"required_review_thread_resolution":true}}]}
JSON
done
```

Em **Settings → General → Pull Requests**, deixe só "Allow squash merging" e marque "Automatically delete head branches".

## 4. Regras do produto que nenhum agente pode quebrar

- **Honestidade de rede:** preço, liquidez, histórico e cotação do Jupiter vêm da **mainnet, só leitura**. Depósito, liberação, taxa e Memo acontecem na **devnet**, e a troca é simulada. A interface, o README e o vídeo dizem isso.
- **Servidor decide dinheiro:** o valor é calculado e conferido no servidor. O navegador nunca confirma pagamento, e só o RPC confirma.
- **Chaves só no servidor:** a chave da CoinGecko e a chave do cofre ficam fora do bundle, dos logs e do Git. O `.env.example` só tem valores inofensivos.
- **Crédito à CoinGecko** ao lado de todo preço, liquidez e volatilidade ([guia de atribuição](https://brand.coingecko.com/resources/attribution-guide)).
- **Números do plano:**
  - US$ 300 = 3 × 90 + 30;
  - adicional de US$ 70;
  - taxa de 2% (mínimo de US$ 1);
  - semáforo vermelho com desvio acima de 3%, liquidez abaixo de US$ 50 mil ou margem acima de 50%;
  - margem = max(5%, 2σ√dias).

  Mudar qualquer um desses números exige issue e os dois de acordo.
- **Sem Fiverr, Upwork ou Freelancer.com.** Nenhuma integração com elas.

## 5. Visual: tem que ser apelativo de verdade

Design é critério dos juízes. A demo é julgada nos primeiros segundos.

**Skills recomendadas** (instale só destas fontes):

| Skill | Fonte | Uso |
|---|---|---|
| frontend-design | plugin oficial: `claude plugin install frontend-design@claude-plugins-official` | Direção visual com personalidade, sem cara de template |
| design-taste-frontend | `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"` | Barra anti-"feito por IA" em layout, tipografia e movimento |
| GSAP (core, timeline, react) | `npx skills add https://github.com/greensock/gsap-skills` | Animação do cofre e do medidor com timeline |
| web-design-guidelines | `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines` | Auditoria de acessibilidade e UX antes de cada PR visual |

**Fonte de verdade visual:** [`docs/design-system.md`](docs/design-system.md), com a referência viva em `/design`. Toda tela usa esses tokens e componentes. Mudar um token exige PR revisado pelos dois.

**Voz e idioma:** [`docs/brand-voice.md`](docs/brand-voice.md). Interface, README, vídeo e posts em inglês; docs internos em português.

**Direção visual do produto:**
- **Duas peças-herói:** o **cofre** (linha do tempo cliente → cofre → freelancer, com o adicional recusado se soltando da linha) e o **medidor de risco** do token (ponteiro e semáforo). Elas ocupam o centro da tela, não um canto.
- **Cores de clipe são decoração, não destaque:** `clip-teal`, `clip-rose` e `clip-mango` (rótulos de clipe da timeline da landing) não contam como "cor de destaque". A regra abaixo, "uma cor de destaque forte, só onde há dinheiro se movendo", continua valendo: o ouro segue sendo a única cor de dinheiro, e as cores de clipe nunca marcam dinheiro, semáforo ou texto. (Esclarecimento da LT-39, **precisa da revisão da Marianne**. Detalhes em `docs/design-system.md`.)
- **Animação só para estado real:** cada animação corresponde a uma mudança confirmada pelo servidor. Nunca animar "pago" antes do RPC confirmar.
- **Uma cor de destaque forte, usada só onde há dinheiro se movendo.** Números grandes e legíveis: US$ 300, US$ 294, a taxa.
- **Celular primeiro** (a demo também é vista no X ou no Discord), contraste AA, foco visível e `prefers-reduced-motion` respeitado.
- **Teto de 3 horas de acabamento (LT-18).** Fluxo funcionando vale mais que animação.

## 6. Definição de pronto (para fechar uma issue)

- [ ] Os critérios de aceite da issue estão marcados, com a evidência anexada no PR.
- [ ] Build, lint e testes passam, e nenhuma chave aparece em `git diff`.
- [ ] Houve revisão da outra pessoa, e o merge foi por squash em `develop`.
- [ ] O fluxo principal continua funcionando no deploy de demo.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
