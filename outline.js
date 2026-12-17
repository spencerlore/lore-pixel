// Turns a glyph grid into outlines. Nothing here knows about font files.

export const ROWS = 9;      // cap line down to the bottom of the descenders
export const BASELINE = 6;  // row 6 sits on the baseline

// 'N|rows' starts N rows below the cap line; without the prefix the glyph starts at the top.
export function parse(def) {
  let start = 0, body = def;
  if (def.indexOf('|') === 1 && def.length > 2) { start = Number(def[0]); body = def.slice(2); }
  const rows = body.split('/');
  const width = Math.max(...rows.map(r => r.length));
  const grid = [];
  for (let j = 0; j < ROWS; j++) {
    const r = rows[j - start] ?? '';
    grid.push(Array.from({ length: width }, (_, i) => r[i] === '#'));
  }
  return { grid, width };
}

// Traces the true outline of the pixel shape: one contour per outer edge (counter-clockwise)
// and one per hole (clockwise), as lists of [x, y] corners in pixels, y up from the baseline.
// Nothing overlaps, which Windows' text renderer requires; a glyph built from one rectangle
// per pixel comes out hollow at body sizes.
export function outline({ grid, width }) {
  const filled = (i, j) => j >= 0 && j < ROWS && i >= 0 && i < width && grid[j][i];
  const edges = new Map(); // "x,y" -> edges that start there
  const add = (x0, y0, x1, y1) => {
    const k = `${x0},${y0}`;
    if (!edges.has(k)) edges.set(k, []);
    edges.get(k).push({ x: x1, y: y1, dx: x1 - x0, dy: y1 - y0, used: false });
  };
  // Every side of a pixel that faces empty space is an edge, walked with the ink on the left.
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < width; i++) {
    if (!grid[j][i]) continue;
    const yb = BASELINE - j;
    if (!filled(i, j + 1)) add(i, yb, i + 1, yb);
    if (!filled(i + 1, j)) add(i + 1, yb, i + 1, yb + 1);
    if (!filled(i, j - 1)) add(i + 1, yb + 1, i, yb + 1);
    if (!filled(i - 1, j)) add(i, yb + 1, i, yb);
  }
  const contours = [];
  for (const [key, list] of edges) {
    for (const first of list) {
      if (first.used) continue;
      const pts = [key.split(',').map(Number)];
      let e = first;
      while (!e.used) {
        e.used = true;
        pts.push([e.x, e.y]);
        const next = (edges.get(`${e.x},${e.y}`) || []).filter(n => !n.used);
        if (!next.length) break;
        // Where two pixels touch only at a corner, turn left to stay on the same pixel. The
        // two outlines never cross; at most a contour touches itself at that corner.
        e = next.find(n => n.dx === -e.dy && n.dy === e.dx) || next[0];
      }
      pts.pop(); // the walk ends back at the start
      contours.push(pts.filter((p, n) => {
        const a = pts[(n + pts.length - 1) % pts.length], b = pts[(n + 1) % pts.length];
        return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]);
      }));
    }
  }
  return contours;
}

// Shoelace area: positive for a counter-clockwise contour, negative for a hole.
export function area(pts) {
  let a = 0;
  pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; });
  return a / 2;
}
