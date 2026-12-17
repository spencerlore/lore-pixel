import test from 'node:test';
import assert from 'node:assert/strict';
import { GLYPHS, ALIAS } from '../glyphs.js';
import { parse, outline, area, ROWS } from '../outline.js';

const trace = ch => outline(parse(GLYPHS[ch]));
const ink = g => g.grid.flat().filter(Boolean).length;

test('glyphs start at the cap line unless told otherwise', () => {
  assert.equal(parse(GLYPHS.A).grid[0].some(Boolean), true);
  const a = parse(GLYPHS.a);
  assert.equal(a.grid[0].some(Boolean) || a.grid[1].some(Boolean), false);
  assert.equal(a.grid[2].some(Boolean), true);
  assert.equal(a.width, 4);
  assert.equal(a.grid.length, ROWS);
});

test('separate shapes get separate contours', () => {
  assert.equal(trace('L').length, 1);
  assert.equal(trace('T').length, 1);
  assert.equal(trace('i').length, 2);
  assert.equal(trace(':').length, 2);
});

test('outsides run counter-clockwise, holes clockwise', () => {
  assert.deepEqual(outline(parse('###/#.#/###')).map(area), [9, -1]);
  // '#' and '@' are the only glyphs with a fully enclosed hole. The bowl of an O is not one:
  // its strokes meet only at their corners.
  const holed = Object.keys(GLYPHS).filter(ch => trace(ch).some(pts => area(pts) < 0));
  assert.deepEqual(holed, ['#', '@']);
  assert.ok(trace('O').every(pts => area(pts) > 0));
});

test('pixels that touch at a corner keep separate outlines', () => {
  const c = outline(parse('#./.#'));
  assert.equal(c.length, 2);
  assert.deepEqual(c.map(area), [1, 1]);
  assert.ok(c.every(pts => pts.length === 4));
});

// If the outlines are right, outsides minus holes is exactly the number of inked pixels.
test('every glyph encloses exactly its ink', () => {
  for (const [ch, def] of Object.entries(GLYPHS)) {
    const g = parse(def);
    const total = outline(g).reduce((sum, pts) => sum + area(pts), 0);
    assert.equal(total, ink(g), `glyph ${ch}`);
  }
});

test('contours hold corners only, and every side is horizontal or vertical', () => {
  for (const [ch, def] of Object.entries(GLYPHS)) {
    for (const pts of outline(parse(def))) {
      pts.forEach((p, n) => {
        const q = pts[(n + 1) % pts.length], r = pts[(n + 2) % pts.length];
        assert.ok((p[0] === q[0]) !== (p[1] === q[1]), `glyph ${ch}: slanted or empty side`);
        assert.ok((p[0] === q[0]) !== (q[0] === r[0]), `glyph ${ch}: two sides in a row go the same way`);
      });
    }
  }
});

test('rows are never wider than the glyph and use only # and .', () => {
  for (const [ch, def] of Object.entries(GLYPHS)) {
    const body = def.indexOf('|') === 1 && def.length > 2 ? def.slice(2) : def;
    assert.match(body, /^[#./]+$/, `glyph ${ch}`);
    const widths = new Set(body.split('/').map(r => r.length));
    assert.equal(widths.size, 1, `glyph ${ch} has ragged rows`);
  }
});

test('every alias points at a glyph', () => {
  for (const [ch, src] of Object.entries(ALIAS)) assert.ok(GLYPHS[src], `${ch} -> ${src}`);
});
