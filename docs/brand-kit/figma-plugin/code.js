// Monta o kit no arquivo aberto: uma página por rede, uma linha rotulada por tipo de peça, cada SVG vira um quadro editável.
figma.showUI(__html__, { width: 380, height: 260 });

const pages = {}, cur = {};
let labelFont = null;

async function font() {
  if (labelFont) return labelFont;
  for (const f of [{ family: 'Bricolage Grotesque', style: 'ExtraBold' }, { family: 'Inter', style: 'Bold' }]) {
    try { await figma.loadFontAsync(f); return (labelFont = f); } catch (e) { /* tenta a próxima */ }
  }
}

function page(name) {
  if (!pages[name]) {
    const p = figma.createPage();
    p.name = name;
    pages[name] = p;
    cur[name] = { y: 0, row: null, x: 0, h: 0 };
  }
  return pages[name];
}

figma.ui.onmessage = async (m) => {
  if (m.type === 'svg') {
    try {
      const p = page(m.page), c = cur[m.page];
      if (c.row !== m.row) {
        if (c.row !== null) c.y += c.h + 220;
        const t = figma.createText();
        t.fontName = await font();
        t.fontSize = 120;
        t.characters = m.row;
        t.name = '— ' + m.row;
        p.appendChild(t);
        t.x = 0; t.y = c.y;
        c.y += 220; c.x = 0; c.h = 0; c.row = m.row;
      }
      const n = figma.createNodeFromSvg(m.svg);
      n.name = m.name;
      p.appendChild(n);
      n.x = c.x; n.y = c.y;
      c.x += n.width + 80; c.h = Math.max(c.h, n.height);
      figma.ui.postMessage({ type: 'ok' });
    } catch (e) {
      figma.ui.postMessage({ type: 'erro', msg: `${m.name}: ${e.message || e}` });
    }
  } else if (m.type === 'fim') {
    // apaga a "Page 1" vazia que todo arquivo novo traz
    for (const p of figma.root.children) if (!Object.values(pages).includes(p) && p.children.length === 0 && figma.root.children.length > 1) {
      if (figma.currentPage === p) await figma.setCurrentPageAsync(Object.values(pages)[0]);
      p.remove();
    }
    const first = Object.values(pages)[0];
    if (first) await figma.setCurrentPageAsync(first);
    figma.notify(`Kit importado: ${m.total} peças em ${Object.keys(pages).length} páginas.`);
  }
};
