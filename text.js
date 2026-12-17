// Sets a line of text as pixels, straight from the grids, without going through the font file.
import { GLYPHS, ALIAS } from './glyphs.js';
import { parse, ROWS } from './outline.js';

// One row of booleans per pixel row, the glyphs side by side with a one-pixel gap.
export function setText(text) {
  const rows = Array.from({ length: ROWS }, () => []);
  for (const ch of text) {
    if (ch === ' ') { rows.forEach(r => r.push(false, false, false, false)); continue; }
    const def = GLYPHS[ch] ?? GLYPHS[ALIAS[ch]];
    if (!def) throw new Error(`no glyph for "${ch}"`);
    const { grid } = parse(def);
    rows.forEach((r, j) => r.push(...grid[j], false));
  }
  return rows;
}

// Two pixel rows per line of terminal text, using half blocks.
export function toTerminal(rows) {
  const lines = [];
  for (let j = 0; j < rows.length; j += 2) {
    const top = rows[j], bottom = rows[j + 1] ?? [];
    lines.push(top.map((t, i) => t ? (bottom[i] ? '█' : '▀') : (bottom[i] ? '▄' : ' ')).join('').trimEnd());
  }
  return lines.join('\n');
}

export function toSVG(rows, ink = '#2E3440') {
  let rects = '';
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (!row[i]) continue;
      let e = i; while (row[e]) e++;
      rects += `<rect x="${i + 1}" y="${j + 1}" width="${e - i}" height="1"/>`;
      i = e;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rows[0].length + 1} ${ROWS + 2}" shape-rendering="crispEdges" fill="${ink}">${rects}</svg>\n`;
}
