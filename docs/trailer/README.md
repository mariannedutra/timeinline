
## Trilha

Gerada por script, sem serviço pago. Contrato de tempos em `cues.md`.

```bash
python scripts/trailer/gen_music.py
```

Saída (fora do Git): `docs/trailer/out/trailer-music.wav` (48 kHz, estéreo, 46,000 s, pico -1 dBFS) e `trailer-music.mp3` (prévia).
Requer `mido`, `numpy`, FluidSynth, SoX e ffmpeg. Caminhos podem ser trocados por `FLUIDSYNTH`, `SOUNDFONT` e `SOX`.

- **Andamento:** 120 BPM, 4/4, Dó menor, acordes Cm9 · A♭maj7 · Fm9 · G7(♭9), 2 s por acorde.
- **Instrumentos (GM):** Rhodes (Electric Piano 1), Synth Bass 1, Brass Section, Choir Aahs, Tremolo Strings, Glockenspiel e Tubular Bells, bateria no canal 10.
- **Riff de metais:** Sol4 · Si♭4 · Dó5 · Mi♭5, repetido a cada segundo entre 37 s e 41 s.
- **Pós:** reverb leve, EQ, compressão; silêncios duros em 5,6–6,0 s e 35,6–36,0 s aplicados depois do reverb; fade de 43 a 46 s.
- **Licença:** SoundFont GeneralUser GS v2.0, livre para uso, inclusive comercial. Fica fora do repositório.

## Imagem e gravação

As cenas ficam em `app/trailer/` (rota só de dev; em produção dá 404). Uma timeline GSAP pausada controla tudo, e o tempo de cada corte segue `cues.md` (seção "Imagem v2").

```bash
pnpm dev                                        # em outro terminal
node scripts/trailer/render.mjs --fps 2         # prévia (~2,5 min)
node scripts/trailer/render.mjs --fps 30        # final (~35 min), junta docs/trailer/out/trailer-music.wav
node scripts/trailer/render.mjs --format 9x16 --fps 30   # vertical 1080×1920 para Reels (mesmos cortes e música)
```

`--format 16x9` (padrão) ou `9x16`. A saída fica em `docs/trailer/out/timeinline-trailer.mp4` (16:9) ou `timeinline-trailer-9x16.mp4` (fora do Git). A página aceita `?format=9x16`; no vertical, nada essencial fica nos 220 px de cima nem nos 380 px de baixo (zonas seguras do Instagram). Para conferir um instante, abra `http://localhost:3000/trailer?t=12.3`.
