import { cutout } from '../assets/miniatures.js';
import { box, add, group, section, line, plane, point, pi, animateParts } from '../render.js';
import { steam } from '../block.js';
import { distantTank } from '../horizon.js';
import { rowSpec, crownTree } from '../neighbors.js';
import { acrossRoofs } from './across.js';

// The city next to the block: what is seen across the back yards and over
// the roofs, out to where the blocks of horizon.js take over (about 64 m
// out from the middle of Hudson Street). Each side of the street has the
// same plan, mirrored: the backs of the houses on Perry and Charles (built
// in neighbors.js) with their yards between them, and behind those the
// row facing the next street over, whose backs look at the block.
//
// Everything that only shows from a room, a yard or a roof is built in one
// 'aback' section for each side, so that from the street canyon it costs
// no draw at all. The massing stays always drawn, in batches shared with
// the rest of the city.
//
// Night: a window built with `pane()` in the lit share carries the colour
// 0xff00bb, where bb is its own switch point. The ledge shader in
// horizon.js lights it once the shared `lampPower` uniform (moment.js)
// passes that point, so one value lights a growing share of the near city
// as the evening comes on; the painted windows of mode 'city' follow the
// same uniform.

const C = 5.65,
  iron = 0x2c2a29,
  stone = 0xb9a58a,
  tar = 0x3d3936,
  copper = 0x5d7f6c,
  bark = 0x4a3a2e;
const bricks = [0x8f4a36, 0x9c5b45, 0x7d4636, 0xa8705a, 0xb88a6c, 0x8a5a4c, 0x6f4a3f, 0xc49a7a, 0x94604a];
const paints = [0xe5dccb, 0x3b4a44, 0x6b2f2a, 0xd8c7a6, 0x2f3540, 0xc9b89a];
const fabrics = [0xd9cdb5, 0xb9493b, 0x6f7f9a, 0xe8e2d0, 0x8a6a4a, 0xc7a14a, 0x5d6b4e];

function generator(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
let r = generator(1);
const pick = (xs) => xs[Math.floor(r() * xs.length)];
const between = (a, b) => a + (b - a) * r();
const ledge = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => box(x, y, z, w, h, d, c, 'white', ry, rx, rz, 'ledge');

// A pane for the switched share of windows: daylight glass by day, lit by
// lampPower after its own switch point.
const nightPane = () => 0xff0000 | (12 + Math.floor(r() * 236));

// One window on a wall plane z = 0 facing +z, centre (x, y).
function window(x, y, w, h, trim) {
  ledge(x, y, 0.02, w + 0.12, h + 0.1, 0.05, 0x29241f);
  const roll = r();
  // Lit only after dark, each by its own switch point (the ledge shader).
  if (roll < 0.07)
    ledge(x, y, 0.046, w - 0.05, h - 0.07, 0.03, (pick([0, 1, 2]), 0xff0000 | (12 + (Math.floor(roll * 1e5) % 236))));
  else ledge(x, y, 0.046, w - 0.05, h - 0.07, 0.03, roll < 0.52 ? nightPane() : pick([0x353d45, 0x2f363e, 0x404852]));
  for (const s of [-1, 1]) ledge(x + s * (w * 0.5 + 0.017), y, 0.075, 0.071, h + 0.079, 0.062, trim);
  ledge(x, y, 0.071, 0.029, h - 0.055, 0.028, trim);
  ledge(x, y + h / 2 - 0.022, 0.086, w, 0.065, 0.079, trim);
  ledge(x, y + 0.04 * h, 0.066, w - 0.05, 0.05, 0.02, trim);
  if (r() < 0.45) ledge(x + (r() < 0.5 ? -1 : 1) * w * 0.26, y + 0.05, 0.062, w * 0.42, h - 0.14, 0.01, pick(fabrics));
  ledge(x, y - h / 2 - 0.06, 0.08, w + 0.22, 0.09, 0.17, stone);
  ledge(x, y + h / 2 + 0.081, 0.052, w + 0.18, 0.137, 0.103, stone);
  ledge(x, y + h / 2 + 0.156, 0.079, w + 0.24, 0.049, 0.179, 0xd5c1ac);
  const extra = r();
  if (extra < 0.12) {
    // A window air conditioner, its back hanging out over the yard.
    ledge(x, y - h / 2 + 0.25, 0.22, 0.62, 0.4, 0.5, pick([0xc9c6bd, 0xa9a69c, 0xdedad0]));
    ledge(x, y - h / 2 + 0.25, 0.475, 0.56, 0.32, 0.01, 0x55524c);
  } else if (extra < 0.2) {
    ledge(x, y - h / 2 + 0.05, 0.25, w + 0.1, 0.2, 0.28, 0x5a3f2c);
    for (let k = 0; k < 4; k++)
      add(
        'ball',
        x + (k - 1.5) * w * 0.27,
        y - h / 2 + 0.25,
        0.25,
        0.32,
        0.26,
        0.26,
        pick([0x6f8a3a, 0xc2602a, 0x9c3a2a, 0x7a8f45]),
        'white',
        0,
        0,
        0,
        'ledge',
      );
  }
}

// The iron stair down the back of a house: a platform at every storey
// above the first, stairs between them, a drop ladder over the yard.
function escape(x, span, base, storeys, storey) {
  for (let k = 1; k < storeys; k++) {
    const y = base + k * storey - 0.05;
    ledge(x, y, 0.62, span, 0.06, 1.16, iron);
    ledge(x, y + 0.95, 1.2, span, 0.05, 0.05, iron);
    ledge(x, y + 0.48, 1.2, span, 0.03, 0.03, iron);
    for (const s of [-1, 1]) {
      ledge(x + (s * span) / 2, y + 0.95, 0.62, 0.05, 0.05, 1.16, iron);
      ledge(x + (s * span) / 2, y + 0.47, 1.2, 0.05, 0.95, 0.05, iron);
    }
    const n = Math.round(span / 0.32);
    for (let j = 1; j < n; j++) ledge(x - span / 2 + (j * span) / n, y + 0.47, 1.2, 0.02, 0.92, 0.02, iron);
    // The flight down to the platform below runs the other way each storey.
    const t = k % 2 ? 1 : -1,
      a = x + t * (span / 2 - 0.45),
      b = x - t * (span / 2 - 1.45);
    if (k > 1) {
      for (const z of [0.36, 0.86]) line(a, y + 0.03, z, b, y - storey + 0.08, z, 0.03, iron, 'box', 'white', 'ledge');
      for (let j = 1; j < 8; j++) {
        const f = j / 8;
        ledge(a + (b - a) * f, y + 0.03 + (0.05 - storey) * f, 0.61, 0.2, 0.025, 0.5, iron);
      }
    } else {
      for (const s of [-1, 1]) ledge(b + s * 0.22, y - 1.1, 1.05, 0.04, 2.2, 0.04, iron);
      for (let j = 0; j < 7; j++) ledge(b, y - 0.15 - j * 0.3, 1.05, 0.44, 0.025, 0.03, iron);
    }
    // Keep the sequence of neighbourhood draws stable. Pots and chairs
    // occupy the short landing beyond the stair, clear of its stringers.
    const pot = r() < 0.5,
      planted = r() < 0.4,
      px = x - t * (span / 2 - 0.27);
    if (pot || planted) {
      add('cap', px, y + 0.176, 0.32, 0.31, 0.298, 0.31, 0xa65a36, 'white', pi, 0, 0, 'ledge');
      add('pole', px, y + 0.309, 0.32, 0.34, 0.045, 0.34, 0xc77850, 'white', 0, 0, 0, 'ledge');
      add('pole', px, y + 0.332, 0.32, 0.294, 0.01, 0.294, 0x433329, 'white', 0, 0, 0, 'ledge');
    }
    if (planted) {
      const green = pick([0x6c8a3b, 0x8a9a44, 0xb5652a]);
      for (const s of [-1, 0, 1])
        add('ball', px + s * 0.109, y + (s ? 0.436 : 0.493), 0.32 + s * 0.044,
          0.19, 0.342, 0.277, green, 'white', 0, 0, -s * 0.89, 'ledge');
    }
    if (r() < 0.25) {
      const paint = pick(paints), backPaint = pick(paints);
      const cx = x - t * (span / 2 - 0.4);
      ledge(cx, y + 0.46, 0.86, 0.42, 0.04, 0.4, paint);
      ledge(cx, y + 0.78, 1.052, 0.42, 0.18, 0.035, backPaint);
      for (const s of [-1, 1]) {
        ledge(cx + s * 0.178, y + 0.244, 0.688, 0.03, 0.434, 0.03, iron);
        ledge(cx + s * 0.178, y + 0.38, 1.052, 0.03, 0.706, 0.03, iron);
      }
    }
  }
}

// The back of a house, on the wall plane z = 0 facing +z (the wall itself is
// built by the caller). Windows per storey, a fire escape, sometimes a
// kitchen extension at the foot.
function back(width, base, storeys, storey, trim, wall, deep = 3) {
  const bays = width > 7.5 ? 3 : 2,
    pitch = width / bays,
    extension = r() < 0.55,
    escapeBay = r() < 0.5 ? 0 : bays - 1;
  for (let k = 0; k < storeys; k++) {
    for (let b = 0; b < bays; b++) {
      if (k === 0 && extension) continue;
      const x = (b - (bays - 1) / 2) * pitch;
      window(x, base + k * storey + 1.55, Math.min(1.05, pitch * 0.5), 1.65, trim);
    }
  }
  if (r() < 0.82 && storeys > 2) {
    const x = (escapeBay - (bays - 1) / 2) * pitch * 0.8;
    escape(x, Math.min(width - 0.6, pitch * 1.7), base, storeys, storey);
  }
  if (extension) {
    const ew = width * between(0.5, 0.75),
      eh = base + between(2.8, 3.4),
      ex = (r() < 0.5 ? -1 : 1) * (width - ew) * 0.5,
      ed = between(2.2, deep);
    box(ex, eh / 2, ed / 2, ew, eh, ed, wall, 'fieldRed');
    ledge(ex, eh + 0.06, ed / 2, ew + 0.1, 0.14, ed + 0.1, tar);
    ledge(ex, eh + 0.2, ed + 0.02, ew + 0.12, 0.14, 0.08, stone);
    group(0, 0, ed + 0.001, 0, () => window(ex, eh * 0.52, Math.min(1.4, ew * 0.45), 1.5, trim));
    add('pole', ex + ew * 0.3, eh + 0.6, ed * 0.4, 0.12, 1.2, 0.12, 0x6c6a66, 'white', 0, 0, 0, 'ledge');
    if (r() < 0.5) ledge(ex - ew * 0.2, eh + 0.25, ed * 0.5, 1.0, 0.3, 0.9, 0x8ea4a8, 0, -0.3);
  }
  // Pipes and wires run down the back.
  const px = (r() - 0.5) * width * 0.9;
  ledge(px, (base + storeys * storey) / 2, 0.08, 0.09, base + storeys * storey, 0.09, 0x58544f);
  if (r() < 0.6) line(-width / 2, base + storeys * storey - 0.8, 0.1, width * 0.2, base + storeys * storey - 1.5, 4, 0.012, 0x1d1c1b, 'box', 'white', 'ledge');
}

// What stands on a flat roof with corners (−w/2, zA) and (w/2, zB), top at H.
function roofTop(w, zA, zB, H, wall, opts = {}) {
  const d = zB - zA,
    zc = (zA + zB) / 2;
  // Parapet and its coping.
  const p = opts.parapet ?? between(0.45, 1.0);
  for (const s of [-1, 1]) {
    ledge(s * (w / 2 - 0.12), H + p / 2, zc, 0.24, p, d, wall);
    ledge(0, H + p / 2, s > 0 ? zB - 0.12 : zA + 0.12, w, p, 0.24, wall);
    ledge(s * (w / 2 - 0.12), H + p + 0.03, zc, 0.32, 0.06, d + 0.06, stone);
    ledge(0, H + p + 0.03, s > 0 ? zB - 0.12 : zA + 0.12, w + 0.06, 0.06, 0.32, stone);
  }
  ledge(0, H + 0.02, zc, w - 0.3, 0.04, d - 0.3, pick([tar, 0x48433f, 0x55504a, 0x6a645c]));
  if (r() < 0.5)
    ledge((r() - 0.5) * w * 0.5, H + 0.045, zc + (r() - 0.5) * d * 0.5, between(1, 3), 0.01, between(1, 3), 0x8d8880);
  // Chimney stacks along the party walls, pots on top.
  const stacks = 1 + Math.floor(r() * 3);
  for (let k = 0; k < stacks; k++) {
    const x = (r() < 0.5 ? -1 : 1) * (w / 2 - 0.45),
      z = zA + d * between(0.2, 0.8),
      h = between(1.1, 2.6);
    box(x, H + h / 2, z, 0.62, h, between(0.7, 1.5), wall, 'fieldRed');
    ledge(x, H + h + 0.05, z, 0.72, 0.1, 1.0, stone);
    for (let j = 0; j < 2; j++)
      add('pole', x, H + h + 0.3, z + (j - 0.5) * 0.4, 0.18, 0.45, 0.18, 0x9a5236, 'white', 0, 0, 0, 'ledge');
    if (opts.smoke && k === 0) steam.push([point(x, H + h + 0.62, z), 1.9]);
  }
  // The stair bulkhead.
  if (r() < 0.7) {
    const bx = (r() - 0.5) * (w - 3),
      bz = zA + d * between(0.25, 0.7);
    box(bx, H + 1.4, bz, 2.1, 2.8, 2.7, wall, 'fieldRed');
    for (const t of [-1, 1]) {
      ledge(bx + t * 0.52, H + 1.11, bz + 1.388, 0.078, 2.182, 0.1, tar);
      ledge(bx + t * 1.06, H + 1.721, bz, 0.063, 0.745, 0.827, iron);
      for (let n = 0; n < 5; n++) ledge(bx + t * 1.097, H + 1.43 + n * 0.14, bz, 0.079, 0.063, 0.743, stone);
    }
    ledge(bx, H + 2.211, bz + 1.392, 1.267, 0.123, 0.308, tar);
    ledge(bx, H + 2.85, bz, 2.3, 0.12, 2.9, tar);
    ledge(bx, H + 1.05, bz + 1.36, 0.9, 2.05, 0.04, pick([0x5f2c25, 0x2f3a36, 0x6d6a62]));
    if (r() < 0.5) {
      add('pole', bx + 0.7, H + 3.6, bz, 0.05, 1.6, 0.05, 0x777068, 'white', 0, 0, 0, 'ledge');
      ledge(bx + 0.7, H + 4.1, bz, 0.04, 0.04, 1.3, 0x777068);
      ledge(bx + 0.7, H + 3.8, bz, 0.04, 0.04, 0.9, 0x777068);
    }
  }
  // The tank on its legs, on the taller houses.
  if (opts.tank) {
    const x = between(-0.5, 0.5) * (w - 4),
      z = zA + d * between(0.3, 0.7);
    const turn = Math.sin(z * 17 + x) * 0.87;
    group(
      x,
      H,
      z,
      turn,
      () => {
        distantTank(0, 0, 0, true);
        // Five staves to each face of the decagonal tank. Iron rims
        // overlap the ends of the boards, the cap is standing seam.
        for (let i = 0; i < 10; i++)
          group(0, 0, 0, ((i + 0.5) * pi) / 5, () => {
            for (let k = -2; k <= 2; k++)
              ledge(
                k * 0.207,
                4.653,
                1.598,
                0.204,
                3.615,
                0.024,
                [0x856f54, 0x88745a, 0x715f4d, 0x776354][(i + k + 2) % 4],
              );
            line(0, 6.477, 1.811, 0, 7.184, 0.183, 0.026, 0x322c27, 'box', 'white', 'ledge');
          });
        for (const s of [-1, 1]) ledge(s * 0.187, 4.56, 1.766, 0.037, 4.058, 0.04, iron);
        for (let i = 0; i < 14; i++) ledge(0, 2.615 + i * 0.301, 1.771, 0.402, 0.028, 0.029, iron);
        for (const y of [2.891, 6.245]) for (const s of [-1, 1]) ledge(s * 0.187, y, 1.64, 0.031, 0.039, 0.29, iron);
      },
      0.949 + 0.059 * Math.cos(z * 7),
    );
  }
  // Vents, a skylight, a dish.
  for (let k = 0, n = 1 + Math.floor(r() * 4); k < n; k++) {
    const x = (r() - 0.5) * (w - 1),
      z = zA + d * r(),
      h = between(0.4, 1.3);
    add('pole', x, H + h / 2, z, 0.16, h, 0.16, pick([0x8a8781, 0x6b6964, 0x9d9a92]), 'white', 0, 0, 0, 'ledge');
    if (r() < 0.6) add('cap', x, H + h + 0.08, z, 0.34, 0.16, 0.34, 0x6b6964, 'white', 0, 0, 0, 'ledge');
  }
  if (r() < 0.45) {
    const x = (r() - 0.5) * (w - 2),
      z = zA + d * r();
    ledge(x, H + 0.25, z, 1.3, 0.5, 1.6, 0x4a4542);
    ledge(x, H + 0.55, z, 1.2, 0.08, 1.5, 0x9fb2b8, 0, 0.25);
  }
  if (r() < 0.2) {
    const x = (r() - 0.5) * (w - 2),
      z = zA + d * r();
    add('pole', x, H + 0.6, z, 0.06, 1.2, 0.06, 0x6e6b66, 'white', 0, 0, 0, 'ledge');
    add('ball', x, H + 1.25, z + 0.1, 0.7, 0.7, 0.15, 0xd8d6cf, 'white', 0.4, 0, 0, 'ledge');
  }
  if (opts.deck) {
    // A neighbour's roof deck: boards, planters, chairs round a table.
    const x = (r() - 0.5) * (w - 5),
      z = zA + d * between(0.3, 0.7);
    ledge(x, H + 0.12, z, 4.2, 0.12, 3.6, 0x8a6a4c);
    for (let j = -4; j <= 4; j++) ledge(x + j * 0.47, H + 0.185, z, 0.02, 0.005, 3.6, 0x6a4e38);
    for (const s of [-1, 1]) {
      ledge(x + s * 1.95, H + 0.45, z, 0.4, 0.55, 3.4, 0x6d4f39);
      for (let j = 0; j < 4; j++)
        add(
          'ball',
          x + s * 1.95,
          H + 0.85,
          z + (j - 1.5) * 0.85,
          0.6,
          0.55,
          0.75,
          pick([0x5f7d3a, 0x7a8d3f, 0xb8652c, 0xa33f2c]),
          'white',
          0,
          0,
          0,
          'ledge',
        );
    }
    add('pole', x, H + 0.55, z, 0.7, 0.04, 0.7, 0x2e2c2a, 'white', 0, 0, 0, 'ledge');
    add('pole', x, H + 0.37, z, 0.05, 0.36, 0.05, 0x2e2c2a, 'white', 0, 0, 0, 'ledge');
    const chair = pick(fabrics);
    for (let j = 0; j < 3; j++) {
      const a = j * 2.1 + r(),
        cx = x + 0.85 * Math.sin(a),
        cz = z + 0.85 * Math.cos(a);
      group(cx, H + 0.18, cz, a, () => {
        ledge(0, 0.25, 0, 0.45, 0.04, 0.45, chair);
        ledge(0, 0.48, 0.22, 0.45, 0.48, 0.04, chair, 0, -0.2);
      });
    }
    if (r() < 0.6) {
      add('pole', x + 0.05, H + 1.2, z, 0.04, 2.1, 0.04, 0xd9d2c0, 'white', 0, 0, 0, 'ledge');
      add('cap', x + 0.05, H + 2.2, z, 2.2, 0.35, 2.2, pick([0xc9472f, 0xe8e0c8, 0x2f5a4a]), 'white', 0, 0, 0, 'ledge');
    }
  }
  // Tar seams, and a puddle left by the shower at three.
  for (let k = 1; k < 4; k++) ledge(-w / 2 + (k * w) / 4, H + 0.046, zc, 0.04, 0.01, d - 0.6, 0x2a2725);
  if (r() < 0.6)
    ledge(
      (r() - 0.5) * w * 0.5,
      H + 0.048,
      zc + (r() - 0.5) * d * 0.5,
      between(0.8, 1.8),
      0.004,
      between(0.5, 1.2),
      0x8d97a3,
    );
  const odd = r();
  if (odd < 0.16) {
    // A pigeon coop of lath and wire with its landing board.
    const x = (r() - 0.5) * (w - 3),
      z = zA + d * between(0.25, 0.75);
    ledge(x, H + 0.85, z, 2.4, 1.5, 1.5, 0x8a7a5e);
    ledge(x, H + 1.66, z, 2.6, 0.1, 1.7, 0x4e4741, 0, 0.12);
    ledge(x, H + 0.95, z + 0.76, 2.3, 0.85, 0.01, 0x52504c);
    for (let k = -3; k <= 3; k++) ledge(x + k * 0.34, H + 0.85, z + 0.77, 0.04, 1.5, 0.03, 0xd8d2c2);
    ledge(x, H + 0.5, z + 1.0, 2.2, 0.04, 0.45, 0x8a7a5e);
  } else if (odd < 0.34) {
    // A clothes line between two posts.
    const z = zA + d * between(0.3, 0.7),
      span = Math.min(w - 2, 5);
    for (const s of [-1, 1]) add('pole', (s * span) / 2, H + 1, z, 0.06, 2, 0.06, 0x6e6b66, 'white', 0, 0, 0, 'ledge');
    line(-span / 2, H + 1.9, z, span / 2, H + 1.86, z, 0.008, 0xc9c2b2, 'box', 'white', 'ledge');
    for (let k = 0, n = Math.floor(span / 0.9); k < n; k++)
      plane(-span / 2 + (k + 0.6) * 0.9, H + 1.55, z, 0.5, 0.6 + 0.2 * r(), pick(fabrics), 'white', 0, 0, 0, 'linen');
  } else if (odd < 0.42) {
    // A weathervane: a cockerel in sheet iron on a pole.
    const x = (r() - 0.5) * (w - 2),
      z = zA + d * r();
    add('pole', x, H + 1.5, z, 0.04, 3, 0.04, 0x2a2827, 'white', 0, 0, 0, 'ledge');
    ledge(x, H + 2.6, z, 0.9, 0.02, 0.02, 0x2a2827);
    ledge(x, H + 2.6, z, 0.02, 0.02, 0.9, 0x2a2827);
    ledge(x, H + 3.05, z, 0.02, 0.4, 0.55, 0x2a2827, 0.6);
  }
  if (opts.flag) {
    add('pole', w / 2 - 0.6, H + 2.3, zA + 0.8, 0.07, 4.6, 0.07, 0xd8d3c4, 'white', 0, 0, 0, 'ledge');
    // Mode linen sways in the vertex shader: a flag that moves for nothing.
    plane(w / 2 - 0.6, H + 3.95, zA + 1.5, 1.4, 0.9, 0xc63a2e, 'white', pi / 2, 0, 0, 'linen');
  }
}

// A back yard between z = 0 (the wall) and z = depth, x across ±w/2.
function yard(w, depth, seedTree) {
  ledge(0, 0.0, depth / 2, w, 0.06, depth, pick([0x6b6358, 0x7b6f60, 0x5a564f, 0x6e5d4a]));
  for (const s of [-1, 1]) {
    ledge(s * w * 0.5, 0.9, depth / 2, 0.05, 1.8, depth, pick([0x6b5440, 0x5d4a3a, 0x7a6a58]));
    for (let j = 0; j < depth / 2.4; j++) ledge(s * w * 0.5, 0.95, 0.5 + j * 2.4, 0.1, 1.9, 0.1, 0x4a3a2c);
  }
  const what = r();
  if (what < 0.35) {
    // A line of washing from the wall to a post.
    const x = (r() - 0.5) * w * 0.5;
    ledge(x, 1.2, depth - 0.6, 0.08, 2.4, 0.08, 0x5a5048);
    line(x, 2.35, depth - 0.6, x + 0.3, 3.2, 0.1, 0.008, 0xbcb6aa, 'box', 'white', 'ledge');
    for (let j = 0; j < 5; j++) {
      const f = (j + 0.6) / 6;
      plane(x + 0.3 * f, 2.35 + 0.85 * (1 - f) - 0.32, (depth - 0.6) * (1 - f) + 0.1 * f, 0.5, 0.6, pick(fabrics), 'white', pi / 2, 0, 0, 'linen');
    }
  } else if (what < 0.65) {
    ledge(-w * 0.2, 0.45, depth * 0.6, 0.9, 0.04, 0.9, 0x3e3b38);
    for (let j = 0; j < 2; j++) {
      ledge(-w * 0.2 + (j - 0.5) * 1.2, 0.25, depth * 0.6, 0.4, 0.04, 0.4, 0x2d2b29);
      ledge(-w * 0.2 + (j - 0.5) * 1.2, 0.45, depth * 0.6 + 0.2, 0.4, 0.4, 0.03, 0x2d2b29);
    }
  } else {
    // A shed against the back fence.
    ledge(w * 0.25, 1.05, depth - 1.1, 1.8, 2.1, 1.8, pick([0x6f7a6a, 0x8c6a4a, 0xa69a82]));
    ledge(w * 0.25, 2.15, depth - 1.1, 2.0, 0.08, 2.0, 0x3b3a38, 0, 0.12);
  }
  for (let k = 0; k < 3; k++)
    add('ball', (r() - 0.5) * w * 0.8, 0.3, depth * r(), between(0.5, 1.1), between(0.4, 0.8), between(0.5, 1.1), pick([0x617a35, 0x8b8a3a, 0xa8642a, 0x55702f]), 'white', 0, 0, 0, 'ledge');
  if (seedTree) group(0, 0, depth * 0.55, 0, () => crownTree(0, 0, seedTree, 'ball', 0.85), between(1.55, 1.95));
}

// The row facing the next street over: its backs look at the block across
// the yards. Measured from the middle of Hudson Street, the backs stand at
// `rearAt`, the fronts at 57.
function row(side, detail) {
  const toward = side < 0 ? pi / 2 : -pi / 2;
  // z from, z to, the back's distance out, which end faces a cross street.
  const lots = [
    [-19.7, -14.6, 48.9, -1],
    [-14.6, -9.0, 48.9, 0],
    [-9.0, -2.9, 41.9, 0],
    [-2.9, 3.2, 41.9, 0],
    [3.2, 8.6, 48.9, 0],
    [8.6, 13.8, 48.9, 1],
    // Across Perry and Charles, the corners of the next blocks.
    [-46.4, -35.5, 48.9, 1],
    [29.6, 40.5, 48.9, -1],
  ];
  for (const [index, [za, zb, rearAt, end]] of lots.entries()) {
    // Each house draws its own numbers, so the massing (always drawn) and
    // the detail (in the side's 'aback' section) can be built apart.
    r = generator(9001 + index * 131 + (side + 1) * 977);
    const width = zb - za,
      zc = (za + zb) / 2,
      depth = 57 - rearAt,
      middle = rearAt < 45,
      storeys = middle ? 5 + Math.floor(r() * 2) : 4 + Math.floor(r() * 2),
      storey = 3.05,
      base = 0.9,
      H = base + storeys * storey + 0.2,
      wall = pick(bricks),
      trim = pick(paints);
    group(C + side * rearAt, 0, zc, toward, () => {
      if (!detail) {
        box(0, H / 2, -depth / 2, width, H, depth, wall, 'fieldRed');
        box(0, H / 2, -depth - 0.04, width - 0.1, H - 0.2, 0.06, wall, 'white', 0, 0, 0, 'city');
        if (end) {
          // The corner onto Perry or Charles shows its painted side.
          const s = end * (side < 0 ? -1 : 1);
          box(s * (width / 2 + 0.03), H / 2, -depth / 2, 0.06, H - 0.2, depth - 0.2, wall, 'white', 0, 0, 0, 'city');
        }
        ledge(0, H + 0.05, -depth / 2, width + 0.2, 0.2, depth + 0.2, 0x4e4540);
        return;
      }
      // The corner houses' backs stand against the houses on Perry and Charles.
      if (middle) back(width, base, storeys, storey, trim, wall, 2);
      roofTop(width, -depth, 0, H + 0.15, wall, {
        tank: r() < (middle ? 0.8 : 0.35),
        deck: r() < 0.25,
        smoke: index === 2 && side < 0,
        flag: index === 4 && side > 0,
      });
      ledge(0, H - 0.2, 0.12, width, 0.3, 0.24, stone);
    });
  }
}

// What neighbors.js builds on the cross streets, given rear windows, fire
// escapes, yards and roof furniture here.
function crossBacks(side, lane, inner, k) {
  const sign = Math.sign(lane),
    j = inner ? -sign : sign,
    hint = lane < 0 ? 2 : 0,
    key = 11 + 3 * side + 5 * j + hint + k,
    spec = rowSpec(key);
  group(C + side * (31.491 + k * 6.933), 0, lane + j * 7.645, j > 0 ? pi : 0, () => {
    roofTop(6.9, -10.9, 0.1, spec.h + 0.19, spec.wall, {
      parapet: 0.35,
      tank: (key + k) % 4 === 1,
      deck: inner && (key % 5 === 3 || (k === 1 && side > 0)),
      smoke: inner && k === 2 && side > 0,
    });
    // The third house's back is against the row on the next street.
    if (!inner || k === 2) return;
    group(0, 0, -10.92, pi, () => {
      back(6.9, spec.y, spec.stories, 3.152, spec.paint, spec.wall, 2.6);
      // The yards of Perry and Charles meet in a fence half way.
      yard(6.9, lane < 0 ? 6.06 : 6.07, k === 1 ? 7 + side : side > 0 ? 12 : 0);
    });
  });
}

// The ground goes on in every direction: a slab under everything outside
// the block, below the streets and grounds built elsewhere, so no gap
// between them can open onto nothing.
function ground() {
  const y = -0.4,
    t = 0.16,
    color = 0x4b4540;
  const span = 820;
  ledge(-22.1 - span / 2, y, 0, span, t, span * 2, color);
  ledge(33.45 + span / 2, y, 0, span, t, span * 2, color);
  ledge(5.675, y, -23.25 - span / 2, 55.6, t, span, color);
  ledge(5.675, y, 17.25 + span / 2, 55.6, t, span, color);
  for (const side of [-1, 1]) {
    // Pavement from the end of the cross-street sidewalks to the corners
    // of the next row, and the corner by the block left open before.
    for (const [z0, z1] of [
      [-23.99, -19.6],
      [13.7, 18.08],
      [-35.49, -31.22],
      [25.32, 29.59],
    ])
      box(C + side * 52.94, -0.107, (z0 + z1) / 2, 8.11, 0.195, z1 - z0, 0xab9a87, 'stone');
    box(C + side * 28.975, -0.107, -21.22, 2.45, 0.195, 3.24, 0xab9a87, 'stone');
    // The next street over runs between the row and the blocks beyond.
    ledge(C + side * 60.4, -0.16, -3, 6.6, 0.08, 31, 0x47423e);
    for (const s of [-1, 1]) ledge(C + side * (60.4 + s * 2.9), -0.07, -3, 1.2, 0.14, 31, 0x9a8d7f);
    for (let j = 0; j < 4; j++) {
      const z = -15 + j * 7.4 + r() * 2,
        x = C + side * 59.1,
        c = pick([0x302d2b, 0x8c7474, 0x273947, 0xb7c1c2, 0x5a2a26]);
      ledge(x, 0.55, z, 1.75, 0.75, 4.4, c);
      ledge(x, 1.15, z - 0.2, 1.6, 0.55, 2.4, c);
      ledge(x, 1.15, z - 0.2, 1.62, 0.4, 2.0, 0x2b3036);
    }
  }
}

// A brick church tower with a copper spire, rising over the roofs to the
// south-west, and a school's long front to the north-east.
function landmarks() {
  group(C - 47, 0, 74, 0.21, () => {
    box(0, 11, 0, 5.6, 22, 5.6, 0x8c4f3c, 'fieldRed');
    for (const y of [6.5, 14.2, 21.9]) ledge(0, y, 0, 5.9, 0.3, 5.9, 0xc9b597);
    for (let s = 0; s < 4; s++)
      group(0, 0, 0, (s * pi) / 2, () => {
        ledge(0, 18.6, 2.81, 1.3, 3.2, 0.06, 0x221d1b);
        ledge(0, 20.3, 2.83, 1.5, 0.25, 0.1, 0xc9b597);
        ledge(0, 10.5, 2.81, 0.8, 2.2, 0.06, 0x2a2523);
        for (const t of [-1, 1]) add('pole', t * 2.5, 22.9, 2.5, 0.4, 1.7, 0.4, 0xc9b597, 'white', 0, 0, 0, 'ledge');
      });
    ledge(0, 22.415, 0, 4.969, 0.904, 4.969, 0x734034);
    ledge(0, 22.91, 0, 5.221, 0.212, 5.221, copper);
    add('tankCap', 0, 27.6, 0, 4.6, 9.4, 4.6, copper, 'white', 0, pi / 4, 0, 'ledge');
    add('pole', 0, 33.2, 0, 0.08, 1.8, 0.08, 0xc9a04a, 'white', 0, 0, 0, 'ledge');
    box(0, 7.5, -12, 9, 15, 18, 0x8c4f3c, 'fieldRed');
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const z = -19.59 + j * 3.041;
        ledge(s * 4.58, 6.92, z - 1.27, 0.48, 13.84, 0.49, 0x804937);
        ledge(s * 4.64, 13.754, z - 1.27, 0.568, 0.431, 0.64, stone);
        ledge(s * 4.512, 8.423, z, 0.074, 7.147, 1.731, 0x252730);
        for (const h of [4.861, 8.417, 12.05]) ledge(s * 4.579, h, z, 0.15, 0.138, 1.962, stone);
        ledge(s * 4.551, 8.423, z, 0.09, 7.123, 0.107, stone);
      }
    }
    ledge(0, 14.91, -12, 9.498, 0.357, 18.435, stone);
    add('tankCap', 0, 16.2, -12, 9.4, 2.6, 18.4, 0x4c4542, 'white', 0, 0, 0, 'ledge');
  });
  group(C + 52, 0, -66, -0.06, () => {
    box(0, 10, 0, 34, 20, 16, 0xb39070, 'white', 0, 0, 0, 'city');
    ledge(0, 20.25, 0, 34.6, 0.5, 16.6, 0x8a7560);
    for (let j = -6; j <= 6; j++) ledge(j * 2.6, 10, 8.04, 0.5, 20, 0.12, 0xc8b393);
    for (let k = 1; k < 5; k++) ledge(0, k * 4.1, 8.06, 34, 0.35, 0.16, 0xc8b393);
    for (const s of [-1, 1]) {
      for (let t = -2; t <= 2; t++) ledge(17.031 * s, 10, t * 3.613, 0.234, 20, 0.431, 0xc8b393);
      for (let k = 1; k < 5; k++) ledge(17.05 * s, k * 4.1, 0, 0.197, 0.35, 16, 0xc8b393);
      ledge(s * 10, 21, 0, 4, 1.216, 6, tar);
      for (let i = 0; i < 2; i++)
        add('pole', s * 10, 21.68, i * 2.8 - 1.4, 2.4, 0.266, 2.4, iron, 'white', 0, 0, 0, 'ledge');
    }
    ledge(0, 22, 0, 6, 3.5, 5, 0xa08568);
    ledge(0, 23.779, 0, 6.393, 0.289, 5.429, tar);
  });
}

// Pigeons wheeling over the next row: one turning mechanism for the flock.
function flock(x, y, z) {
  const q = generator(77);
  animateParts(
    x,
    y,
    z,
    (m, t) => {
      m.makeRotationY(t * 0.52);
      m.setPosition(0, 1.4 * Math.sin(t * 0.37), 0);
    },
    () => {
      for (let k = 0; k < 15; k++) {
        const a = k * 0.41 + q() * 0.3,
          R = 6.5 + q() * 4.5;
        group(x + R * Math.sin(a), y + q() * 2.8, z + R * Math.cos(a), a + pi / 2, () => {
          add('ball', 0, 0, 0, 0.121, 0.098, 0.291, 0x4b4a52, 'white', -0.07, 0, 0, 'ledge');
          add('pebble', 0, 0.023, 0.142, 0.082, 0.081, 0.09, 0x2b2b38, 'white', 0, 0, 0, 'ledge');
          add('cap', 0, 0.02, 0.193, 0.031, 0.044, 0.028, 0xb39176, 'white', pi / 2, 0, 0, 'ledge');
          const tail = cutout(
            'pigeonFan',
            [
              [-0.04, 0.091],
              [-0.069, 0.222],
              [0.07, 0.217],
              [0.04, 0.091],
            ],
            0.012,
          );
          add(tail, 0, -0.023, 0, 1, 1, 1, 0x323137, 'white', -0.09, pi, 0, 'ledge');
          for (const s of [-1, 1]) {
            const wing = cutout(
              'pigeonWing' + s,
              [
                [0.028, 0.072],
                [0.161, 0.114],
                [0.234, 0.088],
                [0.354, 0.012],
                [0.429, -0.096],
                [0.33, -0.052],
                [0.391, -0.119],
                [0.295, -0.078],
                [0.318, -0.123],
                [0.167, -0.061],
                [0.03, -0.09],
              ].map(([x, z]) => [s * x, z]),
              0.011,
            );
            add(
              wing,
              0,
              0,
              0,
              1,
              1,
              1,
              k % 2 ? 0x696974 : 0x48474e,
              'white',
              0.037,
              0,
              s * (0.51 * Math.sin(k * 2.3) + 0.122 * q()),
              'ledge',
            );
          }
        });
      }
    },
    140,
  );
}

export function nearCity() {
  r = generator(4417);
  ground();
  for (const side of [-1, 1]) {
    row(side, false);
    section(0, side < 0, 'aback', () => {
      row(side, true);
      r = generator(5113 + side * 71);
      for (const lane of [-27.6, 21.7])
        for (let k = 0; k < 3; k++) {
          crossBacks(side, lane, true, k);
          crossBacks(side, lane, false, k);
        }
      acrossRoofs(side);
      // The fence where the yards of Perry and Charles meet.
      ledge(C + side * 34.95, 0.9, -2.95, 13.9, 1.8, 0.06, 0x5d4a3a);
      for (let j = 0; j < 6; j++) ledge(C + side * (28.3 + j * 2.7), 0.95, -2.95, 0.1, 1.9, 0.1, 0x4a3a2c);
      if (side < 0) {
        flock(C - 49, 24.5, -4);
        landmarks();
      }
      // Street trees on the next street over, turning.
      for (let j = 0; j < 4; j++)
        group(C + side * 58.3, 0, -15 + j * 8.3, 0, () => crownTree(0, 0, 3 + j + side), 1.25);
    });
  }
}
