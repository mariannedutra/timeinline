"""Vetoriza arte chapada em camadas (ink, gold, cream) com potrace.
uso: python trace_layers.py entrada.png saida.svg [--crop x0,y0,x1,y1]
"""
import re, subprocess, sys, tempfile, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
if "--crop" in sys.argv:
    box = tuple(int(v) for v in sys.argv[sys.argv.index("--crop") + 1].split(","))
    img = img.crop(box)
a = np.asarray(img).astype(int)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
lum = (R * 299 + G * 587 + B * 114) // 1000
sat = a.max(-1) - a.min(-1)

cream = (lum > 200) & (sat < 90) & (sat > 25)
gold = (lum > 110) & (sat >= 70) & (R > G) & (G > B) & ~cream
white_bg = lum > 235
fig = gold | cream
fig = ndi.binary_opening(fig, iterations=1)
# contorno: figura engordada pela espessura do traço, buracos preenchidos
ink = ndi.binary_fill_holes(ndi.binary_dilation(ndi.binary_closing(fig, iterations=6), iterations=9))
if white_bg.mean() > 0.3:  # fundo claro: o traço é o que não é fundo
    ink = ndi.binary_fill_holes(~white_bg & ndi.binary_dilation(fig, iterations=12)) | ink & ~white_bg

h, w = fig.shape

def trace(mask, alpha=1):
    with tempfile.TemporaryDirectory() as d:
        bmp, svg = os.path.join(d, "m.bmp"), os.path.join(d, "m.svg")
        Image.fromarray(np.where(mask, 0, 255).astype(np.uint8)).convert("1").save(bmp)
        subprocess.run(["potrace", bmp, "-b", "svg", "--flat", "-t", "8", "-a", "1.0", "-O", "0.4", "-o", svg], check=True)
        t = open(svg, encoding="utf-8").read()
    g = re.search(r"<g transform=\"([^\"]+)\"[^>]*>(.*?)</g>", t, re.S)
    d = " ".join(re.findall(r' d="([^"]+)"', g.group(2)))
    return g.group(1), d

layers = []
for name, mask in (("ink", ink), ("gold", gold & ~ndi.binary_erosion(np.zeros_like(gold))), ("cream", cream)):
    if mask.sum() < 200:
        continue
    tf, d = trace(mask)
    fill = {"ink": "#0C0A08", "gold": "#C9A45A", "cream": "#F3E6C4"}[name]
    layers.append(f'  <path id="{name}" fill="{fill}" transform="{tf}" d="{d}"/>')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">
{chr(10).join(layers)}
</svg>
'''
open(out, "w", encoding="utf-8").write(svg)
print(out, w, h, [l.split('"')[1] for l in layers], os.path.getsize(out), "bytes")
