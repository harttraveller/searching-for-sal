import { pinProfile, wickLight } from '../assets/minuscule.js';
import { cutout } from '../assets/miniatures.js';
// What the small places of 45 and 47 Hudson share: one sheet for all their
// papers (one byte a texel), a lamp, a line of light, a found-once report,
// and a test for whether the visitor is standing in a place.
//
// Every builder here draws in the frame of the storey it is called from
// (x along the street, z negative into the house, y up from the floor).
import { add, ball, box, group, lettering, line, plane, pole, solid, textures } from '../render.js';
import { write } from '../handwriting.js';
import { at, egg, every } from '../eggs/kit.js';

export const pi = Math.PI;
const cells = new Map(),
  S = 120,
  N = 10; // Matched to the edition shader.
// 'aspect' is the paper's width over its height; 'paint' draws it in white
// on a sheet w by h whose area is that of a 240 square.
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The 45/47 sheet is full: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
function sheet() {
  if (textures.sm4547Sheet) return;
  lettering(
    'sm4547Sheet',
    N * S,
    N * S,
    null,
    0x241e1a,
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
// The ink of a paper w wide, its middle at (x, y, z), facing +z before the turns.
export function ink(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No 45/47 paper called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], 'sm4547Sheet', rx, yaw, rz, 'edition');
}
// The same on its paper. Lying flat on the floor: rx = -pi / 2.
export function paper(key, x, y, z, w, tint = 0xf0e4c6, yaw = 0, rx = 0, rz = 0) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * 1.06, (w / aspect) * 1.06, tint);
      ink(key, 0, 0, 0.0004, w);
    },
    1,
    rx,
    rz,
  );
}
// Writing on a cell, in a named hand.
export const pen = (who) => (c, text, x, y, px, width, extra = {}) => write(c, text, x, y, { who, px, width, leading: px * 1.22, ...extra });
export function rows(c, list, x, y, font, px, lead = 1.25, align = 'left') {
  c.font = font.replace('#', px);
  c.textAlign = align;
  list.forEach((r, k) => c.fillText(r, x, y + k * px * lead));
  c.textAlign = 'left';
}

// A light the short lease burns: a grain-of-wheat bulb, a wick in a watch
// crystal. Small enough that the house's lamps never take it for one of
// theirs (illumination.js counts a glow piece of 6 cm or more as a lamp).
export function flame(x, y, z, r = 0.003, color = 0xffc46a) {
  wickLight(x, y, z, r, color);
}
// A line of light where a board stops short of the floor or a gap opens:
// how a lit place is seen from a dark room. A thin glowing strip, w long,
// h tall, facing +z before the turn.
export function crack(x, y, z, w, h, yaw = 0, color = 0xffb862) {
  const slot = cutout(
    'boardCrack',
    [
      [-0.5, 0],
      [-0.36, -0.26],
      [-0.13, -0.23],
      [0, -0.5],
      [0.21, -0.36],
      [0.45, -0.32],
      [0.5, 0.11],
      [0.29, 0.27],
      [0.13, 0.23],
      [-0.06, 0.4],
      [-0.17, 0.27],
      [-0.46, 0.19],
    ],
    0.0001,
  );
  add(slot, x, y, z, w, 1, h, color, 'white', pi / 2, yaw, 0, 'glow');
}
// A thread from a to b, thin as cotton.
export function thread(a, b, color = 0xd8ccb0, r = 0.0004) {
  line(a[0], a[1], a[2], b[0], b[1], b[2], r, color, 'pole');
}
// A nail driven into a board, from its head at a along to b.
export function nail(a, b) {
  line(...a, ...b, 0.0005, 0x5a5650, pinProfile(), 'white', 'metal');
  const len = Math.hypot(...b.map((n, k) => n - a[k])) || 1;
  line(...a, ...a.map((n, k) => n + ((b[k] - n) * 0.00054) / len), 0.00135, 0x817c72, 'pole', 'white', 'metal');
}
// Painted lamplight (mode 'warmpool', as yards/pools.js): a soft disc
// added over what is under it, stronger after dark. On a floor or a level
// top; on a wall facing +z before the turn.
export function pool(x, y, z, w, d, tint = 0x6a4418, yaw = 0) {
  plane(x, y + 0.0012, z, w, d, tint, 'white', yaw, -pi / 2, 0, 'warmpool');
}
export function wallPool(x, y, z, w, h, tint = 0x5a3a16, yaw = 0) {
  plane(x, y, z, w, h, tint, 'white', yaw, 0, 0, 'warmpool');
}

// The place a visitor stands in, as a world box made from two corners in
// the current frame and a span of heights above the floor, and the sizes
// it is for. found() reports it once when a visitor of that size is there.
export function region(a, b, sizes = [0.07, 0.008], top = 0.2, base = 0) {
  const p = at(a[0], base, a[1]),
    q = at(b[0], base, b[1]);
  return {
    x0: Math.min(p[0], q[0]),
    x1: Math.max(p[0], q[0]),
    z0: Math.min(p[2], q[2]),
    z1: Math.max(p[2], q[2]),
    y0: p[1] - 0.05,
    y1: p[1] + top,
    sizes,
  };
}
export const around = (x, z, r, sizes, top, base) => region([x - r, z - r], [x + r, z + r], sizes, top, base);
export function within(s, r) {
  return (
    s.x > r.x0 &&
    s.x < r.x1 &&
    s.z > r.z0 &&
    s.z < r.z1 &&
    s.feet > r.y0 &&
    s.feet < r.y1 &&
    r.sizes.some((h) => Math.abs(s.h - h) < h * 0.2)
  );
}
export function found(r, id, name, sentence) {
  let done = false;
  every((s) => {
    if (done || !within(s, r)) return;
    done = true;
    egg(id, name, sentence);
  });
}
export { at, egg, every };
// A point of a group's frame (u, v) in its parent's, the group at (x, z)
// turned by yaw, as [x, z].
export function at2(x, z, yaw, u, v) {
  return [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)];
}

// A boxed chase: a casing of painted matchboard from the floor to the
// ceiling, standing out from a wall, round whatever rises in it (a flue, a
// riser). In the frame of group(x, 0, z, yaw): the wall it stands on is at
// local z = 0, the casing fills x -w/2 … w/2 and z 0 … d, the room is +z.
// Its bottom board stops a few millimetres short of the boards, so a light
// inside draws a line under it; at 'door' (local x) the board is cut away,
// 'gap' wide and 9 cm high, for a 7 cm visitor to walk in. Full-size and
// 34 cm visitors are kept out; 7 cm and 8 mm visitors walk under the solid,
// which starts above their heads, and are held by the low boards.
export function chase(x, z, yaw, { w = 0.3, d = 0.24, high = 2.98, door = 0, gap = 0.07, paint = 0xe6dbc3, glow = true } = {}) {
  group(x, 0, z, yaw, () => {
    const t = 0.016,
      low = 0.12,
      lift = 0.004;
    solid(0, (0.4 + high) / 2, d / 2, w, high - 0.4, d);
    // Above the low boards: three faces, a bead at each corner.
    box(0, (low + high) / 2, d - t / 2, w, high - low, t, paint);
    for (const s of [-1, 1]) {
      box((s * (w - t)) / 2, (low + high) / 2, d / 2, t, high - low, d - 0.002, paint);
      pole((s * w) / 2, (low + high) / 2, d, 0.004, high - low, paint);
    }
    // The low boards, which small visitors meet: the front one in two
    // pieces either side of the door, a lintel over it.
    const a = -w / 2,
      b = door - gap / 2,
      c = door + gap / 2,
      e = w / 2;
    if (b - a > 0.004) box((a + b) / 2, (low + lift) / 2, d - t / 2, b - a, low - lift, t, paint);
    if (e - c > 0.004) box((c + e) / 2, (low + lift) / 2, d - t / 2, e - c, low - lift, t, paint);
    box(door, 0.105, d - t / 2, gap + 0.002, 0.03, t, paint);
    for (const s of [-1, 1]) box((s * (w - t)) / 2, (low + lift) / 2, d / 2, t, low - lift, d - 0.002, paint);
    // Its own skirting, a quarter round at the foot, worn at the door.
    box(0, low + 0.004, d + 0.002, w + 0.006, 0.008, 0.006, 0xd2c4a6);
    // The line of light under it, and the worn sill of the door.
    if (glow) {
      crack(0, lift / 2, d + 0.0005, w - 0.02, lift, 0, 0xd87a34);
      for (const s of [-1, 1]) crack((s * (w - t)) / 2 + s * 0.0085, lift / 2, d / 2, d - 0.03, lift, (s * pi) / 2, 0xd87a34);
    }
    plane(door, 0.0006, d + 0.012, gap * 1.3, 0.03, 0x9a8a72, 'white', 0, -pi / 2);
  });
}
