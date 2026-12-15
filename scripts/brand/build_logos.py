"""Gera as variantes de marca a partir de simbolo.svg e mascote.svg.

Antes, gere os SVGs em camadas (ink, gold, cream) das artes aprovadas:
  python scripts/brand/trace_layers.py scripts/brand/src/simbolo-arte.png public/brand/simbolo.svg --crop 250,190,830,830
  python scripts/brand/trace_layers.py scripts/brand/src/mascote-arte.png public/brand/mascote.svg --crop 200,50,830,960

Depois rode `pnpm build` (o next/font baixa a Epilogue para .next/static/media) e:
  python scripts/brand/build_logos.py

Precisa de: fontTools (+brotli), Pillow e `magick` no PATH.
O wordmark vira path (sem <text>), Epilogue 700, tracking -0.03em.
"""
import glob, os, re, subprocess, sys, tempfile
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BRAND = os.path.join(ROOT, "public", "brand")
APP = os.path.join(ROOT, "app")
BLACK, WHITE, TEXT_DARK_BG, TEXT = "#0C0A08", "#FFFFFF", "#F5EFE2", "#0C0A08"
WORD = "timeinline"
TRACK = -0.03  # em


# ---------- símbolo / mascote ----------
def load(name):
    s = open(os.path.join(BRAND, name), encoding="utf-8").read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    paths = re.findall(r"<path .*?/>", s, re.S)
    return vb, paths


def pid(p):
    return re.search(r'id="(\w+)"', p).group(1)


def mono(paths, color):
    out = []
    for p in paths:
        if pid(p) == "ink":
            continue
        out.append(re.sub(r'fill="[^"]+"', f'fill="{color}"', p))
    return out


def bbox(vb, paths):
    """Caixa justa em unidades do viewBox, medida por render."""
    k = 4
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}">{"".join(paths)}</svg>'
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.svg"), os.path.join(d, "a.png")
        open(a, "w", encoding="utf-8").write(svg)
        subprocess.run(["magick", "-background", "none", "-density", str(96 * k), a, b], check=True)
        x0, y0, x1, y1 = Image.open(b).convert("RGBA").getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    return x0 / k, y0 / k, x1 / k, y1 / k


class Art:
    def __init__(self, vb, paths):
        self.paths = paths
        self.x0, self.y0, self.x1, self.y1 = bbox(vb, paths)
        self.w, self.h = self.x1 - self.x0, self.y1 - self.y0

    def place(self, x, y, height):
        s = height / self.h
        return f'<g transform="translate({x - self.x0 * s:.3f} {y - self.y0 * s:.3f}) scale({s:.5f})">{"".join(self.paths)}</g>'


# ---------- wordmark ----------
def find_font():
    for f in glob.glob(os.path.join(ROOT, ".next", "static", "media", "*.woff2")):
        t = TTFont(f)
        if t["name"].getDebugName(1) == "Epilogue" and "fvar" in t and all(ord(c) in t.getBestCmap() for c in WORD):
            return t
    sys.exit("Epilogue não achada em .next/static/media. Rode `pnpm build` antes.")


class Word:
    """timeinline como path, com altura-de-letra-alta = 1 unidade antes de escalar."""

    def __init__(self):
        f = instancer.instantiateVariableFont(find_font(), {"wght": 700})
        gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
        self.asc = self._bounds(gs[cmap[ord("l")]])[3]  # altura da letra alta
        self.glyphs, x = [], 0.0
        for ch in WORD:
            g = gs[cmap[ord(ch)]]
            self.glyphs.append((g, x))
            x += g.width + TRACK * upm
        self.width = x - TRACK * upm  # sem tracking depois da última
        # tira o sidebearing esquerdo do 't' e o direito do 'e' para a caixa ficar justa
        self.lsb = self._bounds(self.glyphs[0][0])[0]
        self.rsb = self.glyphs[-1][0].width - self._bounds(self.glyphs[-1][0])[2]
        self.width -= self.lsb + self.rsb

    @staticmethod
    def _bounds(g):
        from fontTools.pens.boundsPen import BoundsPen
        p = BoundsPen(None)
        g.draw(p)
        return p.bounds

    def svg(self, x, y_base, height, color):
        """Desenha com a letra mais alta medindo `height`; y_base = linha de base."""
        s = height / self.asc
        out = []
        for g, gx in self.glyphs:
            pen = SVGPathPen(None, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
            g.draw(TransformPen(pen, (s, 0, 0, -s, x + (gx - self.lsb) * s, y_base)))
            out.append(pen.getCommands())
        return f'<path fill="{color}" d="{"".join(out)}"/>'

    def w_for(self, height):
        return self.width * height / self.asc


# ---------- composição ----------
def svg_doc(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" width="{w:.0f}" height="{h:.0f}">{body}</svg>\n'


def write(path, text):
    open(path, "w", encoding="utf-8").write(text)


def horizontal(sym, word, color):
    H = 100.0
    th = H * 0.58  # altura da letra alta: o corpo do texto cabe sob a coroa
    gap = 0.35 * H
    ww = word.w_for(th)
    base = (H + th) / 2  # texto centralizado na vertical (sem descendentes)
    return svg_doc(sym.w * H / sym.h + gap + ww, H, sym.place(0, 0, H) + word.svg(sym.w * H / sym.h + gap, base, th, color))


def vertical(sym, word, color):
    H = 100.0
    sw = sym.w * H / sym.h
    ww = sw * 1.3
    th = ww / word.w_for(1)
    gap = 0.22 * H
    W = max(sw, ww)
    return svg_doc(W, H + gap + th, sym.place((W - sw) / 2, 0, H) + word.svg((W - ww) / 2, H + gap + th, th, color))


def icon_svg(sym, size=512, radius=0.22, fill=0.72, rounded=True):
    r = size * radius if rounded else 0
    h = size * fill
    if sym.w > sym.h:
        h = h * sym.h / sym.w
    sw = sym.w * h / sym.h
    return svg_doc(size, size, f'<rect width="{size}" height="{size}" rx="{r:.2f}" fill="{BLACK}"/>' + sym.place((size - sw) / 2, (size - h) / 2, h))


def png(svg_path, out, px):
    subprocess.run(["magick", "-background", "none", "-density", "384", svg_path, "-resize", f"{px}x{px}", out], check=True)


def main():
    svb, sp = load("simbolo.svg")
    mvb, mp = load("mascote.svg")
    word = Word()
    for name, vb, paths in (("simbolo", svb, sp), ("mascote", mvb, mp)):
        for tag, c in (("preto", BLACK), ("branco", WHITE)):
            m = mono(paths, c)
            a = Art(vb, m)
            write(os.path.join(BRAND, f"{name}-{tag}.svg"), svg_doc(a.w, a.h, a.place(0, 0, a.h)))
    # d dos paths do mascote para o componente React (mantém os ids ink/gold/cream)
    d = lambda p: " ".join(re.search(r' d="([^"]*)"', p).group(1).split())
    ts = "".join(f'export const {pid(p)} = "{d(p)}";\n' for p in mp)
    write(os.path.join(ROOT, "components", "ui", "mascotPaths.ts"), "// Gerado por scripts/brand/build_logos.py. Não edite.\n" + ts)
    sym = Art(svb, sp)
    mono_b, mono_w = Art(svb, mono(sp, BLACK)), Art(svb, mono(sp, WHITE))
    for tag, art, col in (("escuro", sym, TEXT_DARK_BG), ("claro", sym, TEXT), ("preto", mono_b, BLACK), ("branco", mono_w, WHITE)):
        write(os.path.join(BRAND, f"logo-horizontal-{tag}.svg"), horizontal(art, word, col))
    for tag, col in (("escuro", TEXT_DARK_BG), ("claro", TEXT)):
        write(os.path.join(BRAND, f"logo-vertical-{tag}.svg"), vertical(sym, word, col))
    write(os.path.join(APP, "icon.svg"), icon_svg(sym))
    with tempfile.TemporaryDirectory() as d:
        sq = os.path.join(d, "sq.svg")
        write(sq, icon_svg(sym, rounded=False))  # iOS aplica a máscara dele
        png(sq, os.path.join(APP, "apple-icon.png"), 180)
        png(os.path.join(APP, "icon.svg"), os.path.join(BRAND, "avatar.png"), 400)


main()
