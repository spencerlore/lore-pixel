// Reads the built font back in. Run `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import opentype from 'opentype.js';
import { GLYPHS, ALIAS } from '../glyphs.js';
import { setText, toTerminal, toSVG } from '../text.js';

const file = 'fonts/lore-pixel.otf';
const skip = !existsSync(file) && 'font not built';

test('the built font has every glyph on a ten-pixel em', { skip }, () => {
  const buf = readFileSync(file);
  const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  assert.equal(font.unitsPerEm, 1000);
  assert.equal(font.names.fontFamily.en, 'Lore Pixel');
  for (const ch of [...Object.keys(GLYPHS), ...Object.keys(ALIAS)]) {
    assert.notEqual(font.charToGlyph(ch).index, 0, `missing ${ch}`);
  }
  assert.equal(font.charToGlyph('A').advanceWidth, 600);
  assert.equal(font.charToGlyph('i').advanceWidth, 200);
  assert.equal(font.charToGlyph(' ').advanceWidth, 400);
  // Every coordinate sits on the pixel grid.
  for (const cmd of font.charToGlyph('g').path.commands) {
    if ('x' in cmd) assert.ok(cmd.x % 100 === 0 && cmd.y % 100 === 0);
  }
});

test('say sets text as rows of pixels', () => {
  const rows = setText('Hi');
  assert.equal(rows.length, 9);
  assert.equal(rows[0].length, 6 + 2);
  assert.equal(toTerminal(rows).split('\n').length, 5);
  assert.match(toSVG(rows), /^<svg [^>]*viewBox="0 0 9 11"/);
  assert.throws(() => setText('é'), /no glyph/);
});
