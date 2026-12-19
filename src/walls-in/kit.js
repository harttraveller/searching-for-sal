// The kit: what a wall in these houses carries after a century and more of
// tenants. Each piece is drawn on a wall: call it inside onWall(), whose
// frame has x along the wall, y up from the floor and +z out of the
// plaster into the room. Marks go on the shared sheet (sheet.js, one draw
// call a room); the few solid pieces are plain boxes, poles and balls in
// the room's own batches.
import * as T from 'three';
import { shapes, add, box, pole, ball, line, plane, group, pi } from '../render.js';
import { swing } from '../works.js';
import { mark } from './sheet.js';

const off = 0.003; // marks stand this far off the plaster
const nailCol = 0x4a4038,
  brassCol = 0xa9874a;

// Stand on a wall: (x, z) the point of its face in the room's frame,
// 'yaw' the way the face looks (0 = +z, the street side; pi = the hall
// side; pi/2 = +x; -pi/2 = -x).
export function onWall(x, z, yaw, fn) {
  group(x, 0, z, yaw, fn);
}
// A picture rail under the cornice from a to b, with one S-hook left on it.
export function rail(a, b, y, col, hook) {
  box((a + b) / 2, y, 0.011, b - a, 0.038, 0.022, col);
  box((a + b) / 2, y + 0.021, 0.019, b - a, 0.006, 0.01, col);
  if (hook != null) {
    // Bent flat brass hooks over the raised lip and curls back to catch the cord.
    box(hook, y + 0.022, 0.013, 0.009, 0.009, 0.003, brassCol);
    box(hook, y + 0.026, 0.021, 0.009, 0.004, 0.02, brassCol);
    box(hook, y - 0.012, 0.029, 0.009, 0.077, 0.004, brassCol);
    box(hook, y - 0.051, 0.034, 0.009, 0.004, 0.014, brassCol);
    box(hook, y - 0.046, 0.04, 0.009, 0.01, 0.003, brassCol);
    line(hook, y - 0.052, 0.033, hook, y - 0.04, 0.033, 0.003, 0x786645);
    // A length of picture cord still on it, cut.
    line(hook, y - 0.05, 0.033, hook + 0.012, y - 0.2, 0.033, 0.0016, 0x8c7a5e);
  }
}
export function nail(x, y) {
  stub(x, y, 0.024);
}
function stub(x, y, len = 0.022, col = nailCol, r = 0.0026) {
  line(x, y, 0, x, y - 0.004, len, r, col);
  line(x, y - 0.004, len, x, y - 0.0044, len + 0.002, r * 2.2, col);
}
// Where a picture hung for twenty years, and its nail.
export function ghost(x, y, w, h, nailToo = true) {
  mark('ghost', x, y, off, w * 1.1, h * 1.1);
  if (nailToo) stub(x, y + h * 0.42, 0.024);
}
// Three holes filled and painted over, and one not.
export function holes(x, y, seed = 0) {
  const at = [
    [0, 0],
    [0.31, 0.04],
    [0.62, -0.02],
    [0.18, -0.36],
  ];
  for (const [k, [dx, dy]] of at.entries()) mark(k === (seed % 4) ? 'hole' : 'filled', x + dx, y + dy, off, 0.03, 0.03);
}
// Hands round a switch plate, and the plate if asked.
export function bloom(x, y) {
  mark('bloom', x, y, off, 0.26, 0.26);
}
// The edge of a door casing at the latch: hands at 1.1 m, lower for a child.
export function edge(x, z, low = false) {
  mark('streak', x, low ? 0.95 : 1.12, z + off, 0.09, low ? 0.9 : 0.62);
}
export function scuff(x, y, w) {
  mark('scuff', x, y, off, w, w * 0.25);
}
export function chairs(x, w = 1.1) {
  mark('chairs', x, 0.82, off, w, w * 0.12);
}
export function arc(x, y, w) {
  mark('arc', x, y, off, w, w * 0.4);
}
// A leak down the pier beside a window, from the lintel, with blisters.
export function leak(x, y, w = 0.5) {
  mark('leak', x, y, off, w, w * 1.6);
}
// A hairline from a corner at (x, y), up and out to one side ('dir' = ±1).
export function crack(x, y, dir, size = 0.45) {
  if (dir > 0) mark('crack', x + size / 2, y + size / 2, off, size, size, 0, pi / 2);
  else mark('crack', x - size / 2, y + size / 2, off, size, size, 0, -pi / 2, true);
}
// A long crack, filled once and opened again.
export function seam(x, y, w, roll = 0) {
  mark('seam', x, y, off, w, w * 0.29, 0, roll);
}
export function tape(x, y, w, h) {
  mark('tape', x, y, off, w, h);
}
export function patch(x, y, w, h) {
  mark('patch', x, y, off, w, h);
}
// A mantelpiece taken out years ago: centred at x, standing on the floor.
export function mantel(x, w = 1.45, h = 1.0) {
  mark('mantel', x, 0.3 + h / 2, off, w, h);
}
export function sticker(x, y) {
  mark('sticker', x, y, off, 0.055, 0.055, 0, 0.3);
}
// A bell push from when the flats had a maid's bell, painted over.
export function bell(x, y, col) {
  group(x, y, 0, 0, () => {
    ball(0, 0, 0.004, 0.034, 0.034, 0.012, col);
    ball(0, 0, 0.009, 0.014, 0.014, 0.008, col);
  });
  mark('bell', x, y, off + 0.008, 0.05, 0.05);
}
// A gas bracket's stub from before the wiring, capped at head height.
export function gas(x, y, col = 0x3e3a35) {
  shapes.gasStop ??= new T.CylinderGeometry(0.5, 0.5, 1, 6);
  box(x, y, 0.006, 0.05, 0.05, 0.012, col);
  const band = (z, length, r, tint) => line(x, y, z, x, y, z + length, r, tint);
  band(0.012, 0.004, 0.018, 0x695641);
  band(0.016, 0.008, 0.0145, col);
  band(0.024, 0.046, 0.0085, col);
  for (let n = 0; n < 4; n++) band(0.061 + n * 0.002, 0.001, 0.0092, 0x776452);
  band(0.068, 0.004, 0.012, 0x937450);
  add('gasStop', x, y, 0.076, 0.026, 0.01, 0.026, col, 'white', pi / 2);
  band(0.081, 0.001, 0.009, 0x635746);
  for (const s of [-1, 1]) {
    const u = x + s * 0.017, v = y - s * 0.017;
    line(u, v, 0.012, u, v, 0.0136, 0.0035, brassCol);
    box(u, v, 0.0137, 0.0053, 0.0008, 0.0004, nailCol, 'white', 0, 0, s * 0.38);
  }
}
// A phone wire stapled along the top of a skirting and up a casing.
export function wire(points, col = 0xe8e2d2) {
  for (let k = 1; k < points.length; k++) {
    const [a, b, c] = points[k - 1],
      [d, e, f] = points[k];
    line(a, b, c, d, e, f, 0.0022, col);
    // Discrete staples also anchor the run at both sides of a bend.
    const span = Math.hypot(d - a, e - b);
    if (span < 0.08) continue;
    const n = Math.ceil(span / 0.55);
    for (let i = 0; i <= n; i++) {
      const t = (0.022 + (span - 0.044) * i / n) / span;
      const x = a + (d - a) * t, y = b + (e - b) * t, z = c + (f - c) * t;
      box(x, y, z + 0.0023, 0.003, 0.012, 0.0022, 0x716757, 'white', 0, 0, Math.atan2(e - b, d - a));
      for (const s of [-1, 1])
        box(x - s * 0.005 * (e - b) / span, y + s * 0.005 * (d - a) / span, z / 2, 0.002, 0.002, z + 0.003, nailCol);
    }
  }
}
export function thermostat(x, y, col = 0xe6dfcd) {
  box(x, y, 0.014, 0.085, 0.12, 0.028, col);
  box(x, y + 0.02, 0.029, 0.06, 0.03, 0.003, 0x9a8a68);
  pole(x, y - 0.025, 0.03, 0.015, 0.006, 0x8b8273);
  mark('grime', x, y - 0.01, off, 0.2, 0.22);
}
// An outlet, and if 'scorched' the soot up the wall from the time it burned.
export function outlet(x, y, scorched = false, col = 0xe9e2d0) {
  if (!shapes.duplexPlate) {
    const plate = new T.Shape();
    plate.moveTo(-0.035, -0.056);
    plate.lineTo(-0.035, 0.056);
    plate.lineTo(0.035, 0.056);
    plate.lineTo(0.035, -0.056);
    plate.closePath();
    for (const s of [-1, 1]) {
      const center = s * 0.026;
      for (const t of [-1, 1]) {
        const a = t * 0.007,
          b = center + 0.005,
          h = t < 0 ? 0.007 : 0.006;
        const slit = new T.Path();
        slit.moveTo(a - 0.0016, b - h);
        slit.lineTo(a + 0.0016, b - h);
        slit.lineTo(a + 0.0016, b + h);
        slit.lineTo(a - 0.0016, b + h);
        slit.closePath();
        plate.holes.push(slit);
      }
      const ground = new T.Path();
      ground.absarc(0, center - 0.008, 0.0035, 0, pi * 2, false);
      plate.holes.push(ground);
    }
    shapes.duplexPlate = new T.ExtrudeGeometry(plate, {
      depth: 0.005,
      bevelSegments: 2,
      bevelSize: 0.00065,
      bevelThickness: 0.0008,
      curveSegments: 6,
    });
  }
  box(x, y, 0.0015, 0.057, 0.09, 0.002, 0x241f1c);
  add('duplexPlate', x, y, 0.0027, 1, 1, 1, col);
  line(x, y, 0.008, x, y, 0.0093, 0.0032, brassCol);
  box(x, y, 0.00935, 0.0048, 0.0006, 0.0002, 0x483a31, 'white', 0, 0, 0.32);
  if (scorched) mark('scorch', x, y + 0.2, off, 0.15, 0.36);
}
// A notice under two drawing pins.
export function notice(key, x, y, w = 0.21) {
  mark(key, x, y, off, w, w * (key === 'boiler' ? 192 / 224 : 320 / 224));
}
export function chips(x, y, w) {
  mark('chips', x, y, 0.027, w, 0.05);
}
export function rub(x, y, w = 0.3, h = 1.4) {
  mark('rub', x, y, off, w, h);
}
export function grime(x, y, w, h) {
  mark('grime', x, y, off, w, h);
}
// A small framed print on one nail that swings aside on it, and what the
// household keeps behind it: a wall safe let into the plaster ('safe'), or
// the hole the electrician left, with the lath showing and something put
// away in it ('hole').
export function aside(x, y, w, h, map, behind, col = 0x3b2a1d) {
  const top = y + h / 2 + 0.03;
  mark('ghost', x, y, off, w * 1.08, h * 1.08);
  if (behind === 'safe') {
    box(x, y, 0.006, w * 0.7, h * 0.62, 0.012, 0x3c3f3e);
    box(x, y, 0.0125, w * 0.62, h * 0.54, 0.002, 0x4c504e);
    pole(x + w * 0.12, y + 0.01, 0.016, 0.024, 0.008, 0x8d8a7e);
    box(x - w * 0.18, y + 0.01, 0.016, 0.012, 0.05, 0.008, 0x8d8a7e);
  } else {
    box(x, y, 0.001, w * 0.62, h * 0.5, 0.002, 0x1c1714);
    for (let k = 0; k < 3; k++) box(x, y - h * 0.18 + k * h * 0.17, 0.003, w * 0.62, h * 0.06, 0.003, 0x7a5a3a);
    // An envelope pushed in behind the lath.
    box(x + 0.02, y - 0.02, 0.006, w * 0.36, h * 0.2, 0.004, 0xd8cdb0, 'white', 0, 0, 0.15);
  }
  swing(
    x,
    top,
    0.01,
    0.62,
    {
      axis: 'z',
      title: ['Lift the picture aside', 'Let the picture hang'],
      sound: 'paper',
      kind: 'picture',
      time: 0.5,
      reach: 1.6,
    },
    () => {
      box(x, y, 0.012, w, h, 0.018, col, 'wood');
      plane(x, y, 0.0215, w * 0.84, h * 0.84, 0xf4ead6, map, 0, 0, 0, 'sign');
      line(x - w * 0.3, y + h / 2 - 0.01, 0.022, x, top, 0.022, 0.0012, 0x8c7a5e);
      line(x + w * 0.3, y + h / 2 - 0.01, 0.022, x, top, 0.022, 0.0012, 0x8c7a5e);
    },
  );
  stub(x, top, 0.026);
}
