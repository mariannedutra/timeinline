#!/usr/bin/env python3
"""Trilha do trailer LT-48 por script: mido -> MIDI -> FluidSynth -> SoX -> WAV 48 kHz + MP3.

Contrato de tempos: docs/trailer/cues.md (120 BPM, 46,0 s, Do menor).
Uso: python scripts/trailer/gen_music.py
Env: FLUIDSYNTH (exe), SOUNDFONT (.sf2), SOX (exe). Saida: docs/trailer/out/.
"""
import os
import random
import shutil
import subprocess
import sys
import tempfile
import wave

import mido
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "docs", "trailer", "out")
FLUID = os.environ.get("FLUIDSYNTH", "C:/Users/mario/Projects/ascii-medieval/.tools/fluidsynth/fluidsynth-v2.6.1-win10-x64-cpp11/bin/fluidsynth.exe")
SF2 = os.environ.get("SOUNDFONT", "C:/Users/mario/Projects/ascii-medieval/tools/soundfonts/GeneralUser-GS.sf2")
SOX = os.environ.get("SOX") or shutil.which("sox") or "sox"
RATE, DUR, BPM, TPB = 48000, 46.0, 120, 480
TPS = TPB * BPM / 60  # ticks por segundo = 960

RHODES, BASS, BRASS, CHOIR, STR, GLOCK, TUBE, DRUM = 0, 1, 2, 3, 4, 5, 6, 9
PROGS = {RHODES: (4, 100), BASS: (38, 100), BRASS: (61, 105), CHOIR: (52, 100),
         STR: (44, 100), GLOCK: (9, 90), TUBE: (14, 95)}
KICK, SNARE, HAT, CRASH, TOM_LO, TOM_HI = 36, 38, 42, 49, 41, 45

# Cm9 · Abmaj7 · Fm9 · G7b9: (voicing Rhodes, fundamental do baixo)
CHORDS = [((63, 67, 70, 74), 36), ((60, 63, 67, 72), 44), ((56, 60, 63, 67), 41), ((59, 62, 65, 68), 43)]
CM = (60, 63, 67, 72)
RIFF = [(0.0, 67, 0.2), (0.25, 70, 0.2), (0.5, 72, 0.2), (0.75, 75, 0.25)]  # G Bb C Eb

rng = random.Random(48)
ev = {}  # canal -> [(seg, msg)]


def note(ch, t, dur, pitch, vel, jit=0.0):
    t += rng.uniform(-jit, jit) if jit else 0
    t = max(0.0, t)
    v = max(1, min(127, int(vel)))
    ev.setdefault(ch, []).append((t, mido.Message("note_on", channel=ch, note=pitch, velocity=v)))
    ev[ch].append((t + dur, mido.Message("note_off", channel=ch, note=pitch, velocity=0)))


def chord(ch, t, dur, pitches, vel):
    for p in pitches:
        note(ch, t, dur, p, vel, jit=0.006)


def groove(t0, end=None, mode="groove", cut=None):
    """Um compasso (2 s). mode 'snare4' = caixa em toda batida. cut=(a,b): sem bateria entre a e b."""
    end = end or t0 + 2.0
    ci = CHORDS[int(round((t0 - GROOVE_START[t0]) / 2)) % 4]
    ok = lambda t: t < end - 1e-6
    drum_ok = lambda t: ok(t) and not (cut and cut[0] < t < cut[1])
    # bateria
    for t, p, v in ([(t0, KICK, 112)] + ([(t0 + 0.75, KICK, 78), (t0 + 1.75, KICK, 68)] if mode == "groove" else [])):
        if drum_ok(t): note(DRUM, t, 0.2, p, v, jit=0.004 if t != t0 else 0)
    snares = [1.0] if mode == "groove" else [0.0, 0.5, 1.0, 1.5]
    for o in snares:
        if drum_ok(t0 + o) and not (o == 0 and t0 in HARD): note(DRUM, t0 + o, 0.2, SNARE, 108 if mode == "groove" else 100, jit=0.004)
    for i in range(16):
        t = t0 + i * 0.125 + (0.04 if i % 2 else 0)  # swing
        if mode == "snare4" and i % 2: continue
        if drum_ok(t): note(DRUM, t, 0.1, HAT, 88 if i % 4 == 0 else 66 if i % 2 == 0 else 42, jit=0.004)
    # Rhodes
    if ok(t0): chord(RHODES, t0, min(1.2, end - t0), ci[0], 78)
    if ok(t0 + 1.25): chord(RHODES, t0 + 1.25, min(0.6, end - t0 - 1.25), ci[0], 56)
    # baixo
    for o, d, p, v in [(0, 0.7, ci[1], 105), (1.25, 0.35, ci[1], 85), (1.75, 0.2, ci[1] + 7, 75)]:
        if ok(t0 + o): note(BASS, t0 + o, min(d, end - t0 - o), p, v)


GROOVE_START = {}  # compasso -> inicio do ciclo de acordes (6 s ou 36 s)
for t in range(6, 36, 2): GROOVE_START[float(t)] = 6.0
for t in range(36, 42, 2): GROOVE_START[float(t)] = 36.0
HARD = {14.0, 22.0}  # compassos cuja primeira batida e golpe especial (feito a parte)

# --- Abertura fria 0-5.6: Rhodes sozinho + relogio de chimbal
for t0, ci, extra in [(0, 0, 1.25), (2, 1, 1.25), (4, 2, None)]:
    chord(RHODES, t0, 1.6, CHORDS[ci][0], 62)
    if extra: chord(RHODES, t0 + extra, 0.5, CHORDS[ci][0], 44)
chord(RHODES, 5.0, 0.5, CHORDS[3][0], 52)  # G7b9 antes do silencio
for k in range(23):
    note(DRUM, k * 0.25, 0.1, HAT, 36 + (10 if k % 2 == 0 else 0), jit=0.003)

# --- 6.0 impacto
note(DRUM, 6.0, 0.3, KICK, 127); note(DRUM, 6.0, 1.5, CRASH, 118)
note(BASS, 6.0, 1.4, 24, 127)
chord(BRASS, 6.0, 0.4, CM, 118)

for t in range(6, 36, 2):
    if t >= 32: continue
    groove(float(t), mode="snare4" if t >= 28 else "groove", cut=(26.0, 26.5) if t == 26 else None)

# acentos
note(DRUM, 14.0, 0.3, SNARE, 127); note(DRUM, 14.0, 0.3, KICK, 120)          # 14.0 caixa forte
for i, p in enumerate((84, 88, 91, 96)): note(GLOCK, 16.0 + i * 0.5, 0.45, p, 62)  # sinos
for t in (20.5, 21.0, 21.5): note(DRUM, t, 0.3, TOM_LO, 100)                  # moedas
note(DRUM, 22.0, 0.4, TOM_LO, 127); note(DRUM, 22.0, 0.4, TOM_HI, 120); note(DRUM, 22.0, 0.3, KICK, 127)
note(DRUM, 26.0, 0.3, SNARE, 127); note(DRUM, 26.0, 0.3, KICK, 127)           # golpe seco; groove sem bateria ate 26.5

# --- Subida 32-35.6: cordas tremolo + rufo acelerando
for i, p in enumerate((55, 58, 60, 63, 67, 70, 72)):
    t = 32.0 + i * 0.5
    d = 0.52 if i < 6 else 0.55
    for q in (p, p - 12): note(STR, t, d, q, 55 + i * 10)
note(BASS, 32.0, 3.5, 36, 100)
note(DRUM, 32.0, 0.3, KICK, 110)
t, step, n = 32.0, 0.5, 0
while t < 35.5:
    note(DRUM, t, 0.1, SNARE, min(124, 45 + n * 5)); t += step; step = max(0.045, step * 0.88); n += 1

# --- 36.0 impacto maior + groove com riff de metais
note(DRUM, 36.0, 0.3, KICK, 127); note(DRUM, 36.0, 2.0, CRASH, 127)
note(BASS, 36.0, 1.8, 24, 127)
chord(BRASS, 36.0, 0.45, CM + (75,), 127)
chord(CHOIR, 36.0, 2.0, (55, 60, 63, 67, 72), 112)
groove(36.0, mode="groove"); groove(38.0); groove(40.0, end=41.0)
for t in (37.0, 38.0, 39.0, 40.0):
    for o, p, d in RIFF: note(BRASS, t + o, d, p, 112)

# --- Cartao final: um acorde de Rhodes + sino
chord(RHODES, 41.0, 4.9, CHORDS[0][0] + (48,), 72)
note(TUBE, 41.0, 4.9, 72, 85); note(TUBE, 41.0, 4.9, 79, 50)


def write_midi(path):
    mid = mido.MidiFile(ticks_per_beat=TPB)
    meta = mido.MidiTrack()
    meta.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM)))
    meta.append(mido.MetaMessage("end_of_track", time=int(48 * TPS)))
    mid.tracks.append(meta)
    for ch, evs in ev.items():
        tr = mido.MidiTrack()
        if ch in PROGS:
            tr.append(mido.Message("program_change", channel=ch, program=PROGS[ch][0]))
            tr.append(mido.Message("control_change", channel=ch, control=7, value=PROGS[ch][1]))
        tr.append(mido.Message("control_change", channel=ch, control=91, value=0))  # reverb fica no SoX
        last = 0
        for s, m in sorted(evs, key=lambda e: (e[0], e[1].type == "note_on")):
            tk = round(s * TPS)
            tr.append(m.copy(time=tk - last)); last = tk
        mid.tracks.append(tr)
    mid.save(path)


def read(path):
    with wave.open(path) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768
        return a.reshape(-1, w.getnchannels())


def db(x): return 20 * np.log10(max(np.sqrt(np.mean(x ** 2)), 1e-9))


def main():
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        mid, raw, fx = (os.path.join(tmp, n) for n in ("t.mid", "raw.wav", "fx.wav"))
        write_midi(mid)
        subprocess.run([FLUID, "-ni", "-r", str(RATE), "-g", "0.7", "-R", "0", "-C", "0", "-F", raw, SF2, mid],
                       check=True, stdout=subprocess.DEVNULL)
        subprocess.run([SOX, raw, fx, "gain", "-3", "reverb", "18", "50", "35", "100", "8", "-2",
                        "highpass", "35", "equalizer", "250", "1q", "-2", "treble", "-1.5", "7000",
                        "compand", "0.02,0.2", "-70,-70,-60,-60,-30,-24,0,-12", "0"], check=True)
        a = read(fx)
    n = int(DUR * RATE)
    a = a[:n] if len(a) >= n else np.vstack([a, np.zeros((n - len(a), 2))])
    for lo, hi in ((5.6, 6.0), (35.6, 36.0)):  # silencio duro apos o reverb
        i0, i1 = int(lo * RATE), int(hi * RATE)
        r = int(0.003 * RATE)
        a[i0 - r:i0] *= np.linspace(1, 0, r)[:, None]
        a[i0:i1] = 0
    f0 = int(43.0 * RATE)
    a[f0:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n - f0)))[:, None]  # fade 43-46 s
    a *= 10 ** (-1 / 20) / np.max(np.abs(a))  # pico a -1 dBFS
    wav = os.path.join(OUT, "trailer-music.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-q:a", "2",
                    os.path.join(OUT, "trailer-music.mp3")], check=True)
    win = lambda lo, hi: db(a[int(lo * RATE):int(hi * RATE)])
    print(f"duracao: {len(a) / RATE:.3f} s")
    for lo, hi in ((5.65, 5.95), (35.65, 35.95), (6.0, 6.3), (36.0, 36.3)):
        print(f"RMS {lo}-{hi}: {win(lo, hi):.1f} dBFS")
    assert win(5.65, 5.95) < -60 and win(35.65, 35.95) < -60 and win(6.0, 6.3) > -30 and win(36.0, 36.3) > -30


if __name__ == "__main__":
    sys.exit(main())
