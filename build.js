// Builds fonts/lore-pixel.otf from the grids in glyphs.js.   npm run build
// One pixel = 100 font units, so the em is 10 pixels: set font-size to 10x the pixel size
// you want on screen and every pixel lands on a whole screen pixel.
import opentype from 'opentype.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { GLYPHS, ALIAS } from './glyphs.js';
import { parse, outline } from './outline.js';

const U = 100;

function toPath(contours) {
  const path = new opentype.Path();
  for (const pts of contours) {
    path.moveTo(pts[0][0] * U, pts[0][1] * U);
    pts.slice(1).forEach(p => path.lineTo(p[0] * U, p[1] * U));
    path.close();
  }
  return path;
}

const glyphFor = (ch, g) => new opentype.Glyph({
  name: 'u' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'),
  unicode: ch.codePointAt(0), advanceWidth: (g.width + 1) * U, path: toPath(outline(g))
});

// The missing-glyph box: a 5x7 rectangle with a hole in it.
const notdef = toPath([[[0, 0], [5, 0], [5, 7], [0, 7]], [[1, 6], [4, 6], [4, 1], [1, 1]]]);

const glyphs = [
  new opentype.Glyph({ name: '.notdef', unicode: 0, advanceWidth: 6 * U, path: notdef }),
  new opentype.Glyph({ name: 'space', unicode: 32, advanceWidth: 4 * U, path: new opentype.Path() }),
  new opentype.Glyph({ name: 'nbsp', unicode: 160, advanceWidth: 4 * U, path: new opentype.Path() })
];
const made = {};
for (const [ch, def] of Object.entries(GLYPHS)) glyphs.push(glyphFor(ch, made[ch] = parse(def)));
for (const [ch, src] of Object.entries(ALIAS)) {
  if (!made[src]) throw new Error(`alias ${ch} points at ${src}, which has no glyph`);
  glyphs.push(glyphFor(ch, made[src]));
}

const font = new opentype.Font({
  familyName: 'Lore Pixel', styleName: 'Regular', unitsPerEm: 1000, ascender: 800, descender: -200,
  designer: 'Spencer Lore', glyphs
});
mkdirSync('fonts', { recursive: true });
writeFileSync('fonts/lore-pixel.otf', Buffer.from(font.toArrayBuffer()));
console.log(`Lore Pixel: ${glyphs.length} glyphs -> fonts/lore-pixel.otf`);
