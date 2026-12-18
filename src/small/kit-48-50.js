// What the small places of 48 and 50 Hudson share: one sheet for their
// papers, the short lease's thimble lamp and the light it leaks, a
// playing card hung as a door, a thread, a path worn in the dust, and the
// once-only report of a place found.
//
// Everything is built in the frame of the group it is called in (the
// building's frame lifted to a floor: x = u, z = -depth, y above the
// boards), as static instances, one to a small thing, so the engine drops
// them from far away. Ornaments that a small visitor should not bump into
// are drawn in 'porcelain' or 'petal', which are no fine contacts.
import { add, ball, box, group, lettering, line, pi, plane, point, pole, ring as torus, textures } from '../render.js';
import { write } from '../handwriting.js';
import { worked } from '../works.js';
import { on } from '../feats.js';

// One thickness for every ring, so they share one shape and one batch.
export const hoop = (x, y, z, r, c, rx = 0, ry = 0, mode) => torus(x, y, z, r, r * 0.15, c, rx, ry, mode);

// ---- The sheet ---------------------------------------------------------------
// One byte a texel, one ink; a paper is its ink laid over a patch of plain
// paper drawn as its own plane, in 'edition' mode, the cell riding in the
// colour (as the halls' and the shops' sheets do).
const cells = new Map(),
  S = 128,
  N = 8;
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The 48–50 sheet is full: ' + key);
  if (textures.sl4850Sheet) throw Error('The 48–50 sheet is drawn already: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
// A paper in someone's hand, wrapped to the cell; '|' breaks a line.
export function note(key, who, text, aspect = 0.75, px = 26, tool = '') {
  cell(key, aspect, (c, w) => write(c, text, w * 0.07, px * 1.2, { who, px, width: w * 0.86, color: '#ffffff', tool }));
}
// Printed matter (a tin's lid, a box's label): centred lines of type.
export function printed(key, text, aspect, px, face = 'Georgia', weight = 'bold') {
  cell(key, aspect, (c, w, h) => {
    const lines = text.split('|');
    c.font = `${weight} ${px}px ${face}`;
    c.textAlign = 'center';
    lines.forEach((t, i) => c.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.15 + px * 0.35));
  });
}
function sheet() {
  if (textures.sl4850Sheet) return;
  lettering(
    'sl4850Sheet',
    N * S,
    N * S,
    null,
    0x241d19,
    (c) => {
      for (const [i, aspect, paint] of cells.values()) {
        const w = 240 * Math.sqrt(aspect),
          h = 240 / Math.sqrt(aspect);
        c.save();
        c.translate((i % N) * S, Math.floor(i / N) * S);
        c.scale(S / w, S / h);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        c.fillStyle = c.strokeStyle = '#ffffff';
        paint(c, w, h);
        c.restore();
      }
    },
    N * N * S * S,
  );
}
// The ink of a paper, 'w' wide, its middle at (x, y, z), facing +z.
export function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No 48–50 paper called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], 'sl4850Sheet', rx, yaw, rz, 'edition');
}
// The same on its patch of paper. Lying flat: rx = -pi / 2.
export function slip(key, x, y, z, w, paper = 0xf0e6cc, yaw = 0, rx = 0, rz = 0) {
  const [, aspect] = cells.get(key);
  group(x, y, z, yaw, () => {
    plane(0, 0, 0, w * 1.08, (w / aspect) * 1.08, paper);
    tag(key, 0, 0, 0.0005, w);
  }, 1, rx, rz);
}

// ---- Light ---------------------------------------------------------------------
// A thimble that holds oil, a wick of cotton thread and its flame, the
// lamp of the short lease. Below half a metre a glow joins no lamp of the
// flat's, so it burns at three in the morning as at five in the afternoon.
export function thimble(x, y, z, s = 1, brass = 0xc9c2b0) {
  group(x, y, z, 0, () => {
    add('cap', 0, 0.009, 0, 0.017, 0.018, 0.017, brass, 'white', pi, 0, 0, 'alloy');
    // The dimples, as a band of darker metal near the top.
    hoop(0, 0.0165, 0, 0.0079, 0x8c8678, pi / 2, 0, 'alloy');
    pole(0, 0.0186, 0, 0.0075, 0.0006, 0x3a2a12, 'white', 'porcelain');
    pole(0, 0.0205, 0, 0.0007, 0.004, 0xe8dcc0, 'white', 'porcelain');
    add('jewel', 0, 0.0245, 0, 0.0028, 0.0062, 0.0028, 0xffc35a, 'white', 0, 0, 0, 'glow');
  }, s);
}
// The soft disc a small lamp throws on the boards round it: strong after
// dark, faint by day ('warmpool' gains with the hour).
export function pool(x, z, r, tint = 0xffb45c, y = 0.0009) {
  plane(x, y, z, 2 * r, 2 * r, tint, 'white', 0, -pi / 2, 0, 'warmpool');
}
// A line of light leaking from a gap 'w' long, on the floor in front of
// it, its middle at (x, z), running along yaw.
export function seam(x, z, w, yaw = 0, deep = 0.06, tint = 0xffc070) {
  group(x, 0.0011, z, yaw, () => plane(0, 0, deep / 2, w, deep, tint, 'white', 0, -pi / 2, 0, 'lightgap'));
}

// ---- Found things --------------------------------------------------------------
// A playing card stood up as a door, 6.4 by 8.9 cm, hung from two pins on
// its left edge and standing open by 'open' radians about it. Its face to
// +z when shut. Static: the way through is always open.
export function cardDoor(x, z, yaw, open = 1.1, face = 0xf2ede2, back = 0x7a2a26) {
  group(x, 0, z, yaw, () => {
    group(-0.032, 0, 0, open, () => {
      box(0.032, 0.0448, 0, 0.064, 0.089, 0.0006, face, 'white', 0, 0, 0, 'petal');
      plane(0.032, 0.0448, -0.0004, 0.06, 0.085, back, 'white', pi, 0, 0, 'petal');
      plane(0.032, 0.0448, 0.0004, 0.054, 0.079, 0xe6e0d2, 'white', 0, 0, 0, 'petal');
      // A pull of knotted thread.
      ball(0.058, 0.044, 0.003, 0.003, 0.003, 0.003, 0x7a1e1a, 'white', 'petal');
    });
    // The pins it hangs on, driven into the jamb.
    for (const y of [0.015, 0.075]) {
      add('pole', -0.032, y, 0, 0.0012, 0.03, 0.0012, 0xc7c9c9, 'white', pi / 2, 0, 0, 'alloy');
      ball(-0.032, y, 0.016, 0.0034, 0.0034, 0.0034, 0x2f5a8e, 'white', 'porcelain');
    }
  });
}
// A length of thread between two points.
export function thread(x0, y0, z0, x1, y1, z1, col = 0x9a2a24, r = 0.00025) {
  line(x0, y0, z0, x1, y1, z1, r, col, 'pole', 'white', 'petal');
}
// A path worn through the dust along the foot of a wall: the dust either
// side of a strip the width of small feet, from (x0, z0) to (x1, z1).
export function worn(x0, z0, x1, z1, wide = 0.035, dust = 0xb9b2a4) {
  const len = Math.hypot(x1 - x0, z1 - z0),
    yaw = Math.atan2(x1 - x0, z1 - z0);
  group((x0 + x1) / 2, 0.0004, (z0 + z1) / 2, yaw, () => {
    for (const s of [-1, 1]) plane((s * (wide + 0.03)) / 2, 0, 0, 0.03, len, dust, 'white', 0, -pi / 2, 0, 'petal');
    // Fluff caught at the edges.
    for (let k = 0; k < Math.floor(len / 0.09); k++) {
      const t = -len / 2 + 0.05 + k * 0.09,
        s = k % 2 ? 1 : -1;
      ball(s * (wide / 2 + 0.006 + 0.004 * (k % 3)), 0.0012, t, 0.007, 0.0022, 0.009, 0xc8c2b6, 'white', 'petal');
    }
  });
}

// ---- Being found ---------------------------------------------------------------
// Each place a visitor goes into says so once, when a visitor no taller
// than 'size' stands within r of its middle (a point of the current group,
// at the height of its floor).
const told = new Set(),
  watched = [];
let listening = false;
export function found(x, y, z, r, size, id, name, sentence) {
  const p = point(x, y, z);
  watched.push({ x: p.x, y: p.y, z: p.z, r, size, id, name, sentence });
  if (listening) return;
  listening = true;
  on('tick', (s) => {
    for (const w of watched) {
      if (told.has(w.id) || s.h > w.size + 0.001) continue;
      if (Math.abs(s.feet - w.y) > 0.25 || Math.hypot(s.x - w.x, s.z - w.z) > w.r) continue;
      told.add(w.id);
      worked.listen?.('egg', { id: w.id, name: w.name, line: w.sentence });
    }
  });
}
// The same for a thing worked by hand.
export function tell(id, name, sentence) {
  if (told.has(id)) return;
  told.add(id);
  worked.listen?.('egg', { id, name, line: sentence });
}
export { pi };
