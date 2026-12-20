import { wickLight, dustTrack } from '../assets/minuscule.js';
import { loft } from '../assets/profiles.js';
import { cutout } from '../assets/miniatures.js';
// What the small places of 49 and 51 Hudson share: one sheet for their
// papers, the east side's lamp (a brass lipstick case for a fount, the
// glass of a burnt-out tree light for a chimney), the light it throws, a
// thread, a path worn in the dust, and the once-only report of a place
// found.
//
// Everything is built in the frame of the group it is called in (the
// building's frame lifted to a floor: x = u, z = -depth, y above the
// boards), as static instances, one to a small thing, so the engine drops
// them from far away. Ornaments a small visitor should walk through or
// past are drawn in 'petal', 'porcelain' or 'alloy', which are no fine
// contacts.
import { add, ball, box, group, lettering, line, pi, plane, point, pole, ring as torus, textures } from '../render.js';
import { write } from '../handwriting.js';
import { worked } from '../works.js';
import { on } from '../feats.js';

// One thickness for every ring, so they share one shape and one batch.
export const hoop = (x, y, z, r, c, rx = 0, ry = 0, mode) => torus(x, y, z, r, r * 0.15, c, rx, ry, mode);

// ---- The sheet ---------------------------------------------------------------
// One byte a texel, one ink: a ten by ten atlas in 'edition' mode, the
// cell's number riding in the colour. A paper is its ink laid over a
// patch of plain paper drawn as its own plane.
const cells = new Map(),
  S = 112,
  N = 10,
  name = 'sl4951Sheet';
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The 49–51 sheet is full: ' + key);
  if (textures[name]) throw Error('The 49–51 sheet is drawn already: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
// A paper in someone's hand, wrapped to the cell; '|' breaks a line.
export function note(key, who, text, aspect = 0.75, px = 26, tool = '') {
  cell(key, aspect, (c, w, h) => {
    const paint = (size, fitting) =>
      write(c, text, w * 0.07, size * 1.2, { who, px: size, width: w * 0.86, color: '#ffffff', tool, fitting });
    c.save();
    c.beginPath();
    c.rect(0, 0, 0, 0);
    c.clip();
    let size = px;
    while (size > 8 && paint(size, true).bottom + size * 0.42 > h) size--;
    c.restore();
    paint(size);
  });
}
// Printed matter: centred lines of type, '|' between lines; a line that
// starts with '*' is set larger.
export function printed(key, text, aspect, px, face = 'Georgia', weight = 'bold') {
  cell(key, aspect, (c, w, h) => {
    const lines = text.split('|');
    c.textAlign = 'center';
    const size = (t) => (t.startsWith('*') ? px * 1.45 : px);
    const total = lines.reduce((a, t) => a + size(t) * 1.18, 0);
    let y = (h - total) / 2;
    for (const t of lines) {
      const s = size(t);
      y += s * 1.18;
      c.font = `${weight} ${Math.round(s)}px ${face}`;
      c.fillText(t.replace(/^\*/, ''), w / 2, y - s * 0.22, w * 0.92);
    }
  });
}
function sheet() {
  if (textures[name]) return;
  lettering(
    name,
    N * S,
    N * S,
    null,
    0x201a16,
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
  if (!entry) throw Error('No 49–51 paper called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], name, rx, yaw, rz, 'edition');
}
// The same on its patch of paper. Lying flat: rx = -pi / 2.
export function slip(key, x, y, z, w, paper = 0xf0e6cc, yaw = 0, rx = 0, rz = 0) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * 1.08, (w / aspect) * 1.08, paper, 'white', 0, 0, 0, 'petal');
      tag(key, 0, 0, 0.0005, w);
    },
    1,
    rx,
    rz,
  );
}

// ---- Light ---------------------------------------------------------------------
// The east side's lamp: an empty brass lipstick case holds the oil, a
// cotton wick comes up through a collar cut from a bottle cap, and the
// chimney is the glass of a burnt-out tree light with its base snapped
// off. Low on the boards a glow joins no lamp of the flat's, so it burns
// at three in the morning as at five in the afternoon.
export function lamp(x, y, z, s = 1) {
  group(
    x,
    y,
    z,
    0,
    () => {
      pole(0, 0.0135, 0, 0.0072, 0.027, 0xc8a24e, 'white', 'alloy');
      hoop(0, 0.0012, 0, 0.0076, 0x8e7032, pi / 2, 0, 'alloy');
      hoop(0, 0.021, 0, 0.0074, 0x8e7032, pi / 2, 0, 'alloy');
      pole(0, 0.0278, 0, 0.0058, 0.0016, 0x9a2a22, 'white', 'porcelain');
      pole(0, 0.0295, 0, 0.0007, 0.003, 0xe8dcc0, 'white', 'porcelain');
      wickLight(0, 0.0325, 0, 0.0013, 0xffc35a);
      const chimney = loft(
        'bulbChimney',
        [
          [0, 5.2],
          [4, 6.4],
          [10, 6.5],
          [15, 4.8],
          [20, 3.6],
          [22, 4.2],
          [22, 3.7],
          [20, 3.25],
          [15, 4.4],
          [10, 6.1],
          [4, 6.1],
          [0, 4.8],
        ],
        18,
      );
      add(chimney, 0, 0.0278, 0, 0.001, 0.001, 0.001, 0xcddbe0, 'white', 0, 0, 0, 'glass');
      torus(0, 0.0498, 0, 0.004, 0.00032, 0x99877a, pi / 2, 0, 'glass');
    },
    s,
  );
}
// The soft disc a small lamp throws on the boards round it: strong after
// dark, faint by day ('warmpool' gains with the hour).
export function pool(x, z, r, tint = 0x6a4418, y = 0.0009) {
  plane(x, y, z, 2 * r, 2 * r, tint, 'white', 0, -pi / 2, 0, 'warmpool');
}
// The same light on a wall behind the lamp, facing +z.
export function wash(x, y, z, r, tint = 0x5a3a16, yaw = 0) {
  plane(x, y, z, 2 * r, 2 * r, tint, 'white', yaw, 0, 0, 'warmpool');
}
// A line of light leaking from a gap 'w' long, on the floor in front of
// it, its middle at (x, z), running along yaw.
export function seam(x, z, w, yaw = 0, deep = 0.06, tint = 0xffc070) {
  group(x, 0.0011, z, yaw, () => plane(0, 0, deep / 2, w, deep, tint, 'white', 0, -pi / 2, 0, 'lightgap'));
}

// ---- Found things --------------------------------------------------------------
// A length of thread between two points.
export function thread(x0, y0, z0, x1, y1, z1, col = 0x9a2a24, r = 0.00025, mode = 'petal') {
  line(x0, y0, z0, x1, y1, z1, r, col, 'pole', 'white', mode);
}
// A hole in a skirting board, its dark mouth facing +z, 'w' wide and 'h'
// high, gnawed at the edges, with a lip of crumbs before it.
export function mouth(x, z, w, h, yaw = 0) {
  group(x, 0, z, yaw, () => {
    const border = [
      [-0.5, 0],
      [-0.45, 0.21],
      [-0.46, 0.56],
      [-0.39, 0.67],
      [-0.38, 0.78],
      [-0.21, 0.91],
      [-0.14, 0.88],
      [0.04, 1],
      [0.14, 0.94],
      [0.32, 0.88],
      [0.37, 0.73],
      [0.42, 0.69],
      [0.43, 0.41],
      [0.49, 0.35],
      [0.5, 0],
    ];
    const mouthShape = cutout('gnawedOpening', border, 0.0002);
    add(mouthShape, 0, 0, 0.0012, w * 1.09, 1, h * 1.07, 0x976f49, 'white', -pi / 2, 0, 0, 'petal');
    add(mouthShape, 0, 0, 0.0016, w, 1, h, 0x150e09, 'white', -pi / 2, 0, 0, 'petal');
    for (let k = 0; k < 5; k++)
      ball((k - 2) * w * 0.2, 0.0012, 0.01 + (k % 2) * 0.006, 0.0035, 0.002, 0.003, 0xcdbb98, 'white', 'petal');
  });
}
// A path worn through the dust along the foot of a wall: dust either side
// of a strip the width of small feet, from (x0, z0) to (x1, z1).
export function worn(x0, z0, x1, z1, wide = 0.032, dust = 0x7a7064) {
  const len = Math.hypot(x1 - x0, z1 - z0),
    yaw = Math.atan2(x1 - x0, z1 - z0);
  group((x0 + x1) / 2, 0.0004, (z0 + z1) / 2, yaw, () => {
    dustTrack(len, wide, dust);
  });
}

// ---- Being found ---------------------------------------------------------------
// A place a visitor goes into says so once, when a visitor no taller than
// 'size' stands within r of a point of the current group at its floor.
const told = new Set(),
  watched = [];
let listening = false;
export function found(x, y, z, r, size, id, title, sentence) {
  const p = point(x, y, z);
  watched.push({ x: p.x, y: p.y, z: p.z, r, size, id, title, sentence });
  if (listening) return;
  listening = true;
  on('tick', (s) => {
    for (const w of watched) {
      if (told.has(w.id) || s.h > w.size + 0.001) continue;
      if (Math.abs(s.feet - w.y) > 0.25 || Math.hypot(s.x - w.x, s.z - w.z) > w.r) continue;
      tell(w.id, w.title, w.sentence);
    }
  });
}
// The same for a thing worked by hand.
export function tell(id, title, sentence) {
  if (told.has(id)) return;
  told.add(id);
  worked.listen?.('egg', { id, name: title, line: sentence });
}
export { pi };
