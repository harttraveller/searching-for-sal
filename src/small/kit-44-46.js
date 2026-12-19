import { wrap } from '../assets/minuscule.js';
// What the small places of 44 and 46 Hudson share: one sheet of small
// print for all their papers (one byte a texel, one ink), a lamp the short
// lease would hang, a thread, and the once-only report of a place found.
import { add, group, lettering, plane, textures, ball, pole, line } from '../render.js';
import { egg, every, at } from '../eggs/kit.js';

const cells = new Map(),
  S = 112,
  N = 10; // the edition shader reads a 10 by 10 atlas
// 'aspect' is the label's width over its height; 'paint' draws it in ink on
// a sheet 'w' by 'h' whose area is that of a 240 square.
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The small sheet of 44 and 46 is full: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
function sheet() {
  if (textures.small4446) return;
  lettering(
    'small4446',
    N * S,
    N * S,
    null,
    0x221c1a,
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
        paint(c, w, h);
        c.restore();
      }
    },
    N * N * S * S,
  );
}
// Every cell() must come before the first tag(): the sheet is drawn then.
// A label 'w' wide with its middle at (x, y, z), facing +z before the turns.
export function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No small label called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], 'small4446', rx, yaw, rz, 'edition');
}
export function bottleTag(key, y, r, height) {
  sheet();
  add(wrap('bottleLabel', 1.8), 0, y, 0, r, height, r, 0xece2c8, 'white', 0, 0, 0, 'petal');
  add(
    wrap('bottleInk', 1.68),
    0,
    y,
    0,
    r + 0.0001,
    height * 0.95,
    r + 0.0001,
    cells.get(key)[0],
    'small4446',
    0,
    0,
    0,
    'edition',
  );
}
// The same on a patch of paper. Lying flat: rx = -pi / 2.
export function slip(key, x, y, z, w, paper = 0xeee2c6, yaw = 0, rx = 0, rz = 0, mode) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * 1.08, (w / aspect) * 1.08, paper, 'white', 0, 0, 0, mode);
      tag(key, 0, 0, 0.0004, w);
    },
    1,
    rx,
    rz,
  );
}
// The short lease's lamp: a bead of light in a cut-down chimney (a watch
// crystal on its edge, or a bottle neck) on a wire bail. Under 6 cm, near
// the floor, so it is nobody's room lamp and burns all night.
export function lamp(x, y, z, r = 0.004, hang = 0.012) {
  ball(x, y, z, r * 1.2, r * 1.6, r * 1.2, 0xffd890, 'white', 'glow');
  ball(x, y - r * 0.2, z, r * 2.6, r * 3.4, r * 2.6, 0xe8eef0, 'white', 'glass');
  pole(x, y - r * 1.9, z, r * 1.5, r * 0.8, 0x6a5a3a, 'white', 'alloy');
  if (hang) pole(x, y + r * 1.49, z, r * 0.66, r * 0.72, 0x957447, 'white', 'alloy');
  if (hang) line(x, y + r * 1.7, z, x, y + r * 1.7 + hang, z, 0.0003, 0x2a2622);
}
// The light it throws on the floor: a soft warm disc added over the boards
// ('lightgap' is for the slit under a door seen across a room, and fades
// to nothing within a hand's width of the eye).
export function spill(x, z, w, d = w, tint = 0x3a2a14, yaw = 0) {
  plane(x, 0.0007, z, w, d, tint, 'white', yaw, -Math.PI / 2, 0, 'warmpool');
}
// A thread from one point to another.
export const thread = (x, y, z, X, Y, Z, c = 0xd8d0c0, r = 0.0003) => line(x, y, z, X, Y, Z, r, c, 'pole', 'white', 'petal');
// Reports a place once, the first time a visitor no taller than 'tallest'
// stands within r of (x, z) of the current frame at its floor.
export function found(id, name, sentence, x, y, z, r, tallest = 0.071) {
  const p = at(x, y, z);
  every((s) => {
    if (s.h > tallest || Math.abs(s.feet - p[1]) > 0.05) return;
    if (Math.hypot(s.x - p[0], s.z - p[2]) < r) egg(id, name, sentence);
  });
}
// A small private generator, so nothing here moves the global one.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
