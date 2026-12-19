import { box, add, group, line, plane, pi } from '../render.js';

// The corner houses across Perry and Charles from Hudson Street: the first
// thing a visitor sees over the barriers, and straight below from the
// ends of our roofs. skyline.js places them (and still builds their shop
// bays, their fire escape and their tank or bulkhead); this builds the
// brick, the windows, the cornice and the parapet in their place, and
// remembers each house so that what stands on its roof can be built in
// the 'aback' sections of city/near.js (seen from a roof, never drawn
// from the street).
//
// The fronts use mode 'ledge', the shader of the near city, so that they
// follow the hour with it: dark glass by day, and the switched panes
// (colour 0xff00bb, see near.js) lit once lampPower passes bb.
// Nothing here calls the global rand(): each house carries its own numbers.

export const acrossLots = [];

const iron = 0x262423,
  stone = 0xc2ab8c,
  reveal = 0x1d1a18;
const trims = [0xe3dccb, 0x2f3a36, 0x5d2a25, 0x2a2f38, 0xd2c3a2];
const blinds = [0xe9e1cc, 0xd8c8a3, 0xb9b1a0, 0x9a7a62, 0xf1ecdc, 0x6f7f8a];
const glass = [0x2c333b, 0x363e47, 0x262c33, 0x3c434b];

function generator(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const ledge = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => box(x, y, z, w, h, d, c, 'white', ry, rx, rz, 'ledge');

// One double-hung window on the wall plane z = 0, facing +z.
function sash(r, x, y, w, h, trim, hood) {
  const pick = (xs) => xs[Math.floor(r() * xs.length)];
  ledge(x, y, 0.012, w + 0.16, h + 0.14, 0.03, reveal);
  // Half the panes are switched: dark glass by day, lit after dusk.
  ledge(x, y, 0.03, w, h, 0.02, r() < 0.55 ? 0xff0000 | (10 + Math.floor(r() * 240)) : pick(glass));
  ledge(x, y + 0.03 * h, 0.047, w + 0.02, 0.055, 0.02, trim);
  ledge(x, y, 0.047, 0.04, h, 0.016, trim);
  for (const s of [-1, 1]) ledge(x + (s * (w + 0.02)) / 2, y, 0.047, 0.05, h + 0.02, 0.02, trim);
  // A blind pulled part way down, or curtains drawn to the sides.
  const b = r();
  if (b < 0.45) {
    const drop = h * (0.18 + 0.5 * r());
    ledge(x, y + h / 2 - drop / 2, 0.04, w - 0.04, drop, 0.008, pick(blinds));
  } else if (b < 0.65) for (const s of [-1, 1]) ledge(x + s * w * 0.36, y + 0.04, 0.04, w * 0.24, h - 0.1, 0.008, pick(blinds));
  // Sill and lintel in brownstone; on the parlour floor a moulded hood.
  ledge(x, y - h / 2 - 0.08, 0.075, w + 0.26, 0.09, 0.15, stone);
  if (hood) {
    ledge(x, y + h / 2 + 0.14, 0.05, w + 0.3, 0.2, 0.1, stone);
    ledge(x, y + h / 2 + 0.27, 0.09, w + 0.42, 0.07, 0.18, stone);
  } else ledge(x, y + h / 2 + 0.11, 0.04, w + 0.22, 0.2, 0.08, stone);
  // Now and then an air conditioner or a box of geraniums gone over.
  const e = r();
  if (e < 0.1) {
    ledge(x, y - h / 2 + 0.22, 0.2, 0.64, 0.4, 0.42, pick([0xcdc9bf, 0xb2aea4, 0xdedad0]));
    ledge(x, y - h / 2 + 0.22, 0.415, 0.58, 0.3, 0.01, 0x54514b);
  } else if (e < 0.17) {
    ledge(x, y - h / 2 + 0.02, 0.2, w, 0.18, 0.2, 0x4b3324);
    for (let k = 0; k < 3; k++)
      add('ball', x + (k - 1) * w * 0.3, y - h / 2 + 0.15, 0.2, 0.3, 0.22, 0.22, pick([0x7a3a28, 0x6b7a35, 0xa4472e]), 'white', 0, 0, 0, 'ledge');
  }
}

// A row of windows along a front `width` wide, storeys from `first`.
function front(r, width, bays, first, storey, top, trim) {
  const pitch = width / bays;
  for (let k = 0; ; k++) {
    const y = first + k * storey + 1.5;
    if (y + 1.2 > top) break;
    for (let b = 0; b < bays; b++) sash(r, (b - (bays - 1) / 2) * pitch, y, Math.min(1.05, pitch * 0.46), 1.72 - 0.08 * k, trim, k === 0);
    // A string course of brownstone at each floor line.
    ledge(0, first + k * storey + 0.05, 0.03, width, 0.12, 0.06, stone);
  }
  // The sign band over the shops, with its own small cornice.
  ledge(0, first - 0.12, 0.06, width, 0.36, 0.12, trim);
  ledge(0, first + 0.07, 0.13, width + 0.04, 0.06, 0.26, trim);
  // The roof cornice: frieze, brackets and a deep projecting lid.
  ledge(0, top - 0.32, 0.05, width, 0.5, 0.1, trim);
  ledge(0, top + 0.03, 0.27, width + 0.36, 0.16, 0.54, trim);
  ledge(0, top - 0.1, 0.24, width + 0.2, 0.06, 0.46, trim);
  for (let x = -width / 2 + 0.3; x <= width / 2 - 0.25; x += 0.86) ledge(x, top - 0.22, 0.2, 0.12, 0.34, 0.36, trim);
}

// Called from skyline.js for the first house past each crossing, in place
// of its painted tower. (x, z) is the centre of a 15 by 10.8 m house,
// dir which crossing (−1 Perry, 1 Charles), s which side of Hudson.
export function acrossCorner(x, z, dir, s, h, colour) {
  const r = generator(7741 + (dir + 1) * 53 + (s + 1) * 19);
  const trim = trims[Math.floor(r() * trims.length)];
  // The brick of the house. Not mode 'lit': its shader takes anything
  // this close to the rows for the inside of a flat (no sun, the flat's
  // lamps at night), so the house is lit as the near city is.
  colour = [0x8f4a36, 0x9c5b45, 0x7d4636, 0xa8705a][dir + 1 + (s + 1) / 2];
  ledge(x, h / 2, z, 15, h, 10.8, colour);
  // Header courses and a darker band of soot under the cornice.
  for (let y = 4.2; y < h - 1; y += 1.05) ledge(x, y, z, 15.02, 0.05, 10.82, colour - 0x0c0806);
  ledge(x, h - 0.9, z, 15.01, 0.8, 10.81, colour - 0x16100c);
  // The front on the cross street, toward the block.
  group(x, 0, z - dir * 5.4, dir < 0 ? 0 : pi, () => front(r, 15, 5, 3.42, 3.17, h, trim));
  // The front on Hudson Street.
  group(x - s * 7.5, 0, z, (-s * pi) / 2, () => front(r, 10.8, 3, 3.42, 3.17, h, trim));
  // The two plain sides keep a few windows of their own, in the side
  // wall over the neighbours' roofs.
  group(x + s * 7.5, 0, z, (s * pi) / 2, () => {
    for (let k = 0; 3.42 + k * 3.17 + 2.7 < h; k++) sash(r, 0, 3.42 + k * 3.17 + 1.5, 0.8, 1.5, trim, false);
  });
  group(x, 0, z + dir * 5.404, dir > 0 ? 0 : pi, () => {
    for (const u of [-5.56, -1.84, 1.84, 5.56]) {
      ledge(u + 0.93, h / 2, 0.075, 0.127, h, 0.145, 0x483c34);
      for (let y = 4.926; y < h - 1.3; y += 3.17) sash(r, u, y, 1.072, 1.804, trim, false);
    }
    ledge(0, h - 0.29, 0.127, 15.046, 0.28, 0.259, trim);
    ledge(0, h - 0.082, 0.187, 15.18, 0.161, 0.388, stone);
  });
  for (const t of [-1, 1]) {
    ledge(x + t * 7.318, h + 0.11, z, 0.329, 0.232, 10.79, colour);
    ledge(x, h + 0.111, z + t * 5.232, 14.335, 0.231, 0.331, colour);
  }
  acrossLots.push({ x, z, h, dir, s, colour, trim, seed: 991 + (dir + 1) * 7 + (s + 1) * 3 });
}

// What stands on those roofs: built inside the 'aback' section of the
// side (from city/near.js), so it is drawn only from a roof or a room.
export function acrossRoofs(side) {
  for (const lot of acrossLots) if (lot.s === side) roof(lot);
}

function roof({ x, z, h, dir, s, colour, seed }) {
  const r = generator(seed);
  const between = (a, b) => a + (b - a) * r();
  const W = 15,
    D = 10.8,
    p = 0.75;
  group(x, h, z, 0, () => {
    // Parapet in brick with a stone coping all round.
    for (const t of [-1, 1]) {
      ledge(t * (W / 2 - 0.15), p / 2, 0, 0.3, p, D, colour);
      ledge(0, p / 2, t * (D / 2 - 0.15), W - 0.6, p, 0.3, colour);
      ledge(t * (W / 2 - 0.15), p + 0.04, 0, 0.42, 0.08, D + 0.1, stone);
      ledge(0, p + 0.04, t * (D / 2 - 0.15), W + 0.1, 0.08, 0.42, stone);
    }
    // Tar, patched and seamed.
    ledge(0, 0.02, 0, W - 0.5, 0.04, D - 0.5, 0x403b37);
    for (let k = 0; k < 5; k++)
      ledge(
        between(-5.5, 5.5),
        0.045,
        between(-3.8, 3.8),
        between(0.8, 3.2),
        0.012,
        between(0.6, 2.4),
        [0x2e2b29, 0x57524c, 0x4a4540, 0x6b665e][k % 4],
        between(-0.3, 0.3),
      );
    for (let k = -3; k <= 3; k++) ledge(k * 1.9, 0.05, 0, 0.04, 0.012, D - 0.6, 0x2a2725);
    // A puddle left from the shower at three.
    ledge(between(-4, 4), 0.055, between(-3, 3), between(1, 2), 0.004, between(0.6, 1.2), 0x8d97a3);
    // Skylight with wired glass, hipped.
    const kx = between(-5, -1) * s,
      kz = between(-2.5, 2.5);
    ledge(kx, 0.25, kz, 1.4, 0.5, 2.0, 0x5b4a3c);
    for (const t of [-1, 1]) {
      ledge(kx + t * 0.343, 0.679, kz, 0.795, 0.04, 2.029, 0x93a3a6, 0, 0, -t * 0.55);
      for (let k = -2; k <= 2; k++)
        ledge(kx + t * 0.343, 0.712, kz + k * 0.493, 0.826, 0.05, 0.046, 0x3a3532, 0, 0, -t * 0.55);
    }
    ledge(kx, 0.928, kz, 0.087, 0.069, 2.122, 0x4a4036);
    ledge(kx, 0.082, kz, 1.74, 0.11, 2.19, 0x262222);
    // Chimney breast on the party wall, clay pots and a cowl.
    const cz = between(-3, 3),
      ch = between(1.6, 2.6);
    ledge(s * (W / 2 - 0.5), ch / 2, cz, 0.7, ch, 1.3, colour);
    ledge(s * (W / 2 - 0.5), ch + 0.05, cz, 0.82, 0.1, 1.42, stone);
    for (const t of [-1, 1])
      add('pole', s * (W / 2 - 0.5), ch + 0.32, cz + t * 0.32, 0.2, 0.46, 0.2, 0xa0573a, 'white', 0, 0, 0, 'ledge');
    add('cap', s * (W / 2 - 0.5), ch + 0.68, cz + 0.32, 0.34, 0.26, 0.34, 0x5a5550, 'white', 0, 0, 0, 'ledge');
    // Vent stacks with mushroom caps.
    for (let k = 0; k < 3; k++) {
      const vx = between(-6, 6),
        vz = between(-4, 4),
        vh = between(0.5, 1.2);
      ledge(vx, 0.102, vz, 0.394, 0.14, 0.391, 0x5b5350);
      add('pole', vx, 0.212, vz, 0.251, 0.126, 0.251, 0x928b81, 'white', 0, 0, 0, 'ledge');
      add('pole', vx, vh / 2, vz, 0.12, vh, 0.12, 0x7d7a74, 'white', 0, 0, 0, 'ledge');
      add('cap', vx, vh + 0.06, vz, 0.28, 0.12, 0.28, 0x66635e, 'white', 0, 0, 0, 'ledge');
    }
    // A television aerial, guyed, leaning a little.
    const ax = between(1, 5) * -s,
      az = between(-3, 3);
    add('pole', ax, 1.6, az, 0.05, 3.2, 0.05, 0x8b877e, 'white', 0.04, 0, 0, 'ledge');
    for (const [y, w] of [
      [2.9, 1.6],
      [2.55, 1.2],
      [2.25, 0.9],
    ])
      ledge(ax, y, az, w, 0.03, 0.03, 0x8b877e);
    for (const t of [-1, 1]) line(ax, 2.3, az, ax + t * 1.1, 0.05, az + 0.9, 0.006, 0x6b6760, 'box', 'white', 'ledge');
    // And each roof one thing of its own.
    const what = dir + 1 + (s + 1) / 2;
    if (what === 0) {
      // A pigeon coop of lath and wire, with its landing board.
      group(between(-3, 3), 0, -dir * 2.6, 0, () => {
        ledge(0, 0.9, 0, 2.6, 1.6, 1.6, 0x8a7a5e);
        ledge(0, 1.78, 0, 2.8, 0.1, 1.8, 0x4e4741, 0, 0.12);
        for (let k = -3; k <= 3; k++) ledge(k * 0.37, 0.9, 0.81, 0.04, 1.6, 0.03, 0xd8d2c2);
        ledge(0, 1.0, 0.82, 2.5, 0.9, 0.01, 0x52504c);
        ledge(0, 0.55, 1.1, 2.4, 0.04, 0.5, 0x8a7a5e);
        for (let k = 0; k < 5; k++)
          add(
            'ball',
            -0.9 + k * 0.45 + 0.1 * r(),
            0.65,
            1.05 + 0.1 * r(),
            0.13,
            0.12,
            0.24,
            [0x4f4e58, 0x6c6a70, 0xc8c2b6][k % 3],
            'white',
            0,
            0,
            0,
            'ledge',
          );
      });
    } else if (what === 1) {
      // A roof garden: a bench, tomato cages gone brown, a deck chair.
      group(between(-2, 2), 0, -dir * 2.4, 0, () => {
        for (let k = 0; k < 4; k++) {
          const tx = -2 + k * 1.1;
          ledge(tx, 0.22, 0, 0.7, 0.44, 0.7, 0x6d4f39);
          for (let j = 0; j < 3; j++)
            add('pole', tx, 0.85, 0, 0.42 - j * 0.08, 0.02, 0.42 - j * 0.08, 0x7a7a74, 'white', 0, 0, 0, 'ledge');
          add('cap', tx, 0.95, 0, 0.5, 0.9, 0.5, [0x6a5a32, 0x7d6a3a, 0x5a4b2c][k % 3], 'white', 0, 0, 0, 'ledge');
        }
        ledge(0.2, 0.42, -1.3, 1.8, 0.06, 0.45, 0x7a5a3e);
        for (const t of [-1, 1]) ledge(0.2 + t * 0.8, 0.2, -1.3, 0.06, 0.4, 0.4, 0x2d2b29);
        group(2.6, 0, -0.6, 0.6, () => {
          ledge(0, 0.3, 0, 0.55, 0.03, 0.9, 0x3a3a38, 0, -0.35);
          ledge(0, 0.32, 0.04, 0.5, 0.02, 0.85, 0x2f6a8a, 0, -0.35);
          ledge(0, 0.62, -0.45, 0.5, 0.6, 0.02, 0x2f6a8a, 0, 0.5);
        });
      });
    } else if (what === 2) {
      // A clothes line between two posts, and a satellite dish on the parapet.
      const lz = -dir * 2.2;
      for (const t of [-1, 1]) add('pole', t * 3.2, 1.0, lz, 0.06, 2.0, 0.06, 0x6e6b66, 'white', 0, 0, 0, 'ledge');
      line(-3.2, 1.9, lz, 3.2, 1.85, lz, 0.008, 0xc9c2b2, 'box', 'white', 'ledge');
      for (let k = 0; k < 6; k++)
        plane(
          -2.6 + k * 1.0,
          1.55,
          lz,
          0.55,
          0.65 + 0.2 * r(),
          [0xe8e2d0, 0x6f7f9a, 0xb9493b, 0xd9cdb5][k % 4],
          'white',
          0,
          0,
          0,
          'linen',
        );
      add('pole', -s * 6.6, 1.1, dir * 4.4, 0.05, 0.7, 0.05, 0x6e6b66, 'white', 0, 0, 0, 'ledge');
      add('ball', -s * 6.6, 1.45, dir * 4.3, 0.75, 0.75, 0.16, 0xdad7cf, 'white', 0.5, 0.6, 0, 'ledge');
    } else {
      // A telescope on its tripod by the parapet, pointed at the river.
      group(-s * 4.5, 0, -dir * 3.6, s * 0.9, () => {
        for (let k = 0; k < 3; k++) {
          const a = (k * 2 * pi) / 3;
          line(0, 1.1, 0, 0.42 * Math.sin(a), 0.0, 0.42 * Math.cos(a), 0.018, 0x2a2928, 'box', 'white', 'ledge');
        }
        add('pole', 0, 1.3, 0, 0.13, 1.1, 0.13, 0xe4e0d6, 'white', 1.15, 0, 0, 'ledge');
        add('pole', 0, 1.53, 0.48, 0.16, 0.06, 0.16, 0x2a2928, 'white', 1.15, 0, 0, 'ledge');
      });
      // A deck chair somebody left out, facing west.
      group(s * 2, 0, dir * 1.8, s * 1.3, () => {
        ledge(0, 0.3, 0, 0.55, 0.03, 0.9, 0x3a3a38, 0, -0.35);
        ledge(0, 0.32, 0.04, 0.5, 0.02, 0.85, 0xc9472f, 0, -0.35);
        ledge(0, 0.62, -0.45, 0.5, 0.6, 0.02, 0xc9472f, 0, 0.5);
      });
    }
  });
}
