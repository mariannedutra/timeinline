# Kit de marca (LT-41)

Peças de divulgação em inglês, geradas por `scripts/brand/kit.mjs` a partir de `public/brand/` (só variantes aprovadas) e dos tokens de `app/globals.css`. Frases de `docs/brand-voice.md`.

| Peça | Tamanho |
|---|---|
| Avatar X | 400×400 |
| Banner X | 1500×500 |
| Post de lançamento | 1080×1080 |
| Card Discord (embed/Open Graph) | 1200×630 |

- `svg/`: fonte editável (texto vivo). `png/`: prévia. `timeinline-kit.figcraft`: arquivo do FigCraft.
- **Fontes** (Epilogue, JetBrains Mono, Sedgwick Ave Display, todas OFL, as mesmas do app): `powershell -ExecutionPolicy Bypass -File fonts/install_fonts.ps1 -Dir fonts`. Reabra o app ou rode "Rescan installed fonts".
- **FigCraft:** abrir `timeinline-kit.figcraft`.
- **Figma:** o `.figcraft`/`.fig` não abre no Figma. No Figma desktop: arquivo novo > Plugins > Development > Import plugin from manifest > `figma-plugin/manifest.json` > rodar > escolher a pasta `svg/`.
- **Regerar:** `node scripts/brand/kit.mjs` (precisa do Chrome; `CHROME=<caminho>` se não for o padrão), depois
  `node ~/.claude/skills/brand-kit-figcraft/scripts/figcraft_pack.mjs svg timeinline-kit.figcraft --fonts fonts --cols 2 --name "Timeinline Kit"` dentro desta pasta.
