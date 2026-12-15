"""Vetoriza o ciclo de corrida do Rei do Cofre (6 quadros) em 3 camadas e gera components/ui/runnerPaths.ts.
uso: python scripts/brand/trace_runner.py
"""
import os, re, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "scripts", "brand", "src", "rato-correndo.png")
OUT = os.path.join(ROOT, "components", "ui", "runnerPaths.ts")
K = 4          # superamostragem antes do potrace
PAD = 6
a = np.asarray(Image.open(SRC).convert("RGBA")).astype(int)
op = a[..., 3] >= 128
lab, n = ndi.label(op, np.ones((3, 3)))
size = ndi.sum(op, lab, range(1, n + 1))
big = [i + 1 for i in range(n) if size[i] > 2000]
op = np.isin(lab, big)  # tira poeira; peças finas encostam no corpo e ficam
lab, n = ndi.label(op, np.ones((3, 3)))
assert n == 6, n
objs = ndi.find_objects(lab)
objs.sort(key=lambda s: s[1].start)

rgb = a[..., :3]
dist = lambda c: ((rgb - np.array(c)) ** 2).sum(-1)
d_gold, d_cream = dist((0xC9, 0xA4, 0x5A)), dist((0xF3, 0xE6, 0xC4))
d_ink = dist((0x0C, 0x0A, 0x08))
cls = np.argmin(np.stack([d_ink, d_gold, d_cream]), 0)

# âncora X: centro da coroa (linhas do topo) ; Y original preservado = linha de base comum
y0 = min(s[0].start for s in objs) - PAD
y1 = max(s[0].stop for s in objs) + PAD
anchors, boxes = [], []
for s in objs:
    sub = op[s] & (lab[s] > 0)
    top = np.where(sub.any(1))[0][0]
    xs = np.where(sub[top:top + 25].any(0))[0]
    cx = s[1].start + (xs.min() + xs.max()) / 2
    anchors.append(cx); boxes.append(s)
half = max(max(c - s[1].start, s[1].stop - c) for c, s in zip(anchors, boxes)) + PAD
W = int(np.ceil(2 * half)); H = y1 - y0
print("canvas", W, H)

def trace(mask):
    with tempfile.TemporaryDirectory() as d:
        bmp, svg = os.path.join(d, "m.bmp"), os.path.join(d, "m.svg")
        Image.fromarray(np.where(mask, 0, 255).astype(np.uint8)).convert("1").save(bmp)
        subprocess.run(["potrace", bmp, "-b", "svg", "--flat", "-t", "80", "-a", "1.334", "-O", "3", "-o", svg], check=True)
        t = open(svg, encoding="utf-8").read()
    g = re.search(r"<g transform=\"([^\"]+)\"[^>]*>(.*?)</g>", t, re.S)
    # potrace usa Y invertido, escala 0.1 e unidades de 1/10 px: converto para px absolutos
    toks = re.findall(r"[MmCcLlZz]|-?\d+(?:\.\d+)?", " ".join(re.findall(r' d="([^"]+)"', g.group(2))))
    out, i, cmd = [], 0, ""
    ny = {"M": 1, "C": 3, "L": 1, "m": 1, "c": 3, "l": 1}
    hh = mask.shape[0]
    while i < len(toks):
        if toks[i] in "MmCcLlZz":
            cmd = toks[i]; out.append(cmd); i += 1
            if cmd in "Zz": continue
        for _ in range(ny[cmd]):
            x, y = float(toks[i]), float(toks[i + 1]); i += 2
            if cmd.isupper():
                out.append(f"{fmt(x * 0.1 / K)} {fmt((hh * 10 - y) * 0.1 / K)}")
            else:
                out.append(f"{fmt(x * 0.1 / K)} {fmt(-y * 0.1 / K)}")
    return " ".join(out)

def fmt(v):
    s = f"{v:.1f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s

def up(m):
    f = ndi.zoom(m.astype(float), K, order=1)
    return ndi.gaussian_filter(f, K * 1.2) > 0.5

DROP: set[int] = set()  # os 6 quadros completam o galope; tirar quadros deixa só 2 poses alternando
frames = []
for i, (cx, s) in enumerate(zip(anchors, boxes)):
    if i in DROP: continue
    x0 = int(round(cx - half))
    canvas_op = np.zeros((H, W), bool); canvas_c = np.zeros((H, W), int)
    xa, xb = max(x0, 0), min(x0 + W, a.shape[1])
    # só este rato, sem vazar o vizinho
    mine = (lab == lab[s][lab[s] > 0][0]) & op
    canvas_op[:, xa - x0:xb - x0] = mine[y0:y0 + H, xa:xb]
    canvas_c[:, xa - x0:xb - x0] = cls[y0:y0 + H, xa:xb]
    ink = ndi.binary_fill_holes(canvas_op)
    gold = canvas_op & (canvas_c == 1)
    cream = canvas_op & (canvas_c == 2)
    gold = ndi.binary_opening(gold | cream, iterations=1) & ~cream  # cream por cima
    frames.append({k: trace(up(m)) for k, m in (("ink", ink), ("gold", gold | cream), ("cream", cream))})

def ts(f):
    return "  { ink: %s, gold: %s, cream: %s },\n" % tuple('"%s"' % f[k] for k in ("ink", "gold", "cream"))

with open(OUT, "w", encoding="utf-8", newline="\n") as o:
    o.write("// Gerado por scripts/brand/trace_runner.py. Não edite.\n")
    o.write(f'export const RUNNER_VIEWBOX = "0 0 {W} {H}";\n')
    o.write("export const frames: { ink: string; gold: string; cream: string }[] = [\n")
    o.writelines(ts(f) for f in frames)
    o.write("];\n")
print(OUT, os.path.getsize(OUT), "bytes")
