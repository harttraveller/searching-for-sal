import { loft } from '../assets/profiles.js';
import { cutout } from '../assets/miniatures.js';
// What the floors of the flats are built from. All in the room's own frame:
// y is height above the boards, metres. Small things are one static
// instance each, so the size cull drops them from far away; the decals of
// a whole flat are one welded mesh in mode 'scar' (one draw call).
import * as T from 'three';
import { add, ball, box, line, pole, ring, shapes, pi, group, plane } from '../render.js';
import { cellUV, cells, floorsSheet } from './sheet.js';

const { sin, cos } = Math;

// ---- decals ---------------------------------------------------------------
let quads = [];
export function decal(cell, x, z, w, d, yaw = 0, lift = 0.001) {
  quads.push([cells[cell] ?? cell, x, z, w, d, yaw, lift]);
}
export function laid(name) {
  if (!quads.length) return;
  const n = quads.length,
    position = new Float32Array(n * 12),
    uv = new Float32Array(n * 8),
    normal = new Float32Array(n * 12),
    index = [];
  quads.forEach(([c, x, z, w, d, yaw, lift], k) => {
    const [u0, v0, u1, v1] = cellUV(c);
    const cy = cos(yaw),
      sy = sin(yaw);
    const corner = [
      [-1, -1, u0, v0],
      [1, -1, u1, v0],
      [1, 1, u1, v1],
      [-1, 1, u0, v1],
    ];
    corner.forEach(([a, b, u, v], i) => {
      const lx = (a * w) / 2,
        lz = (-b * d) / 2;
      position.set([x + lx * cy + lz * sy, lift, z - lx * sy + lz * cy], k * 12 + i * 3);
      normal.set([0, 1, 0], k * 12 + i * 3);
      uv.set([u, v], k * 8 + i * 2);
    });
    const o = k * 4;
    index.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(position, 3));
  g.setAttribute('normal', new T.BufferAttribute(normal, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  shapes[name] = g;
  add(name, 0, 0, 0, 1, 1, 1, 0xffffff, floorsSheet(), 0, 0, 0, 'scar');
  quads = [];
}

// ---- dust ----------------------------------------------------------------
const fluff = [0x6f6961, 0x7d776e, 0x5f5952, 0x8a837a, 0x67605a, 0x746a5e];
// A drift of dust and hair where nobody sweeps: felted grey clumps, many
// small, a few large, fibres standing out of them, long hairs and threads
// through it, and a dark bed of grime under it.
export function drift(x, z, size, r, hair = 0x3a2d24, along = 0) {
  decal('blot', x, z, size * 1.6, size * 1.2, along);
  const n = 8 + Math.round(size * 110);
  for (let i = 0; i < n; i++) {
    const a = r(0, 2 * pi),
      d = Math.sqrt(r(0, 1)) * 0.55 * size;
    const big = i < n * 0.15;
    const w = (big ? r(0.012, 0.03) : r(0.002, 0.009)) * (0.6 + size * 3);
    const h = w * r(0.25, 0.6) * (1 - d / size);
    add('pebble', x + cos(a) * d * 1.3, h * 0.3, z + sin(a) * d * 0.8, w, h + 0.0006, w * r(0.6, 1.2), fluff[i % 6], 'white', r(-0.3, 0.3), r(0, 6.28), r(-0.3, 0.3), 'fur');
  }
  // Fibres standing out of the felt.
  for (let i = 0; i < 6 + size * 60; i++) {
    const a = r(0, 2 * pi),
      d = r(0, 0.5) * size;
    const px = x + cos(a) * d * 1.3,
      pz = z + sin(a) * d * 0.8;
    const l = r(0.004, 0.014);
    line(px, 0.0008, pz, px + r(-1, 1) * l, r(0.002, 0.007), pz + r(-1, 1) * l, 0.00005, i % 4 ? 0x9a948a : 0x5a5048, 'twig', 'white', 'fur');
  }
  for (let i = 0; i < 3 + size * 16; i++) {
    const a = r(0, 2 * pi),
      l = r(0.04, 0.18);
    const x0 = x + r(-0.5, 0.5) * size,
      z0 = z + r(-0.4, 0.4) * size;
    const bend = r(-0.4, 0.4);
    let px = x0,
      pz = z0;
    for (let k = 1; k <= 4; k++) {
      const t = k / 4,
        b = a + bend * t * 3;
      const nx = px + (cos(b) * l) / 4,
        nz = pz + (sin(b) * l) / 4;
      line(px, 0.0008 + 0.0025 * sin(t * pi), pz, nx, 0.0008 + 0.0025 * sin((t + 0.25) * pi), nz, 0.00007, i % 3 ? hair : 0x8b8070, 'twig', 'white', 'fur');
      px = nx;
      pz = nz;
    }
  }
}
// A crumb or a grain of grit on the open boards, one to four millimetres:
// what a broom leaves. One static instance, so the size cull drops it from
// across the room.
const grains = [0xc9a66b, 0xe0c48e, 0x8a8378, 0x5a5048, 0xb8b0a2, 0x3a3028, 0xd8c7a0];
export function grain(x, z, r) {
  const w = r(0.0012, 0.004);
  add('pebble', x, w * 0.28, z, w, w * r(0.45, 0.9), w * r(0.7, 1.4), grains[Math.floor(r(0, 7))], 'white', r(0, 3), r(0, 6.28), 0);
}
// A tuft: what rolls about the open floor between sweepings.
export function tuft(x, z, r, hair = 0x3a2d24) {
  for (let i = 0; i < 7; i++) {
    const w = r(0.002, 0.007);
    add('pebble', x + r(-0.006, 0.006), w * 0.2, z + r(-0.006, 0.006), w, w * r(0.4, 0.8), w, fluff[i % 6], 'white', r(0, 3), r(0, 6), 0, 'fur');
  }
  for (let i = 0; i < 4; i++) {
    const a = r(0, 6.28),
      l = r(0.006, 0.03);
    line(x, 0.002, z, x + cos(a) * l, r(0.0005, 0.004), z + sin(a) * l, 0.00005, i ? 0x8a8278 : hair, 'twig', 'white', 'fur');
  }
}
// Felt of dust packed into an open joint between two boards, along +z of
// the turn 'along' (the joint runs that way), broken where a broom caught it.
export function felt(x, z, len, along, r) {
  decal('felt', x, z, 0.01, len, along);
  const parts = Math.max(1, Math.round(len / 0.035));
  for (let k = 0; k < parts; k++) {
    if (r() < 0.3) continue;
    const t = (k + 0.5) / parts - 0.5;
    const px = x + sin(along) * t * len + r(-0.0004, 0.0004),
      pz = z + cos(along) * t * len;
    add('pebble', px, 0.0001, pz, r(0.0012, 0.0024), r(0.0005, 0.0012), (len / parts) * r(0.5, 1.1), fluff[k % 6], 'white', 0, along + r(-0.05, 0.05), 0, 'fur');
  }
}

// ---- what falls into a joint -------------------------------------------------
const steel = 0xb9bcbd;
export const fallen = {
  pin(x, z, a, r) {
    const head = [0xb8312a, 0xe8e0c8, 0x2a5a9a, steel][Math.floor(r(0, 4))];
    add('pole', x, 0.0004, z, 0.0006, 0.028, 0.0006, steel, 'white', pi / 2, a, 0, 'alloy');
    ball(x + sin(a) * 0.014, 0.0011, z + cos(a) * 0.014, 0.0024, 0.0024, 0.0024, head, 'white', head === steel ? 'alloy' : 'porcelain');
  },
  needle(x, z, a) {
    // On end in the joint, leaning, its eye up.
    group(x, 0, z, a, () => {
      add('pole', 0, 0.012, 0, 0.0007, 0.032, 0.0007, steel, 'white', 0.38, 0, 0, 'alloy');
      ring(0, 0.026, 0.0062, 0.0009, 0.0002, steel, 0.38, 0, 'alloy');
    });
  },
  sequin(x, z, a, r) {
    const c = [0xd9b45a, 0xc9ced6, 0x2f8f8a, 0xa8324a][Math.floor(r(0, 4))];
    add('pole', x, 0.0002, z, 0.004, 0.0003, 0.004, c, 'white', r(-0.15, 0.15), a, 0, 'alloy');
  },
  rice(x, z, a, r) {
    add('ball', x, 0.0008, z, 0.0018, 0.0016, 0.0056, 0xf2ead8, 'white', 0, a + r(-0.3, 0.3), 0, 'porcelain');
  },
  bead(x, z, a, r) {
    const c = [0x2f6fae, 0xc23b36, 0x3b9a62, 0xe0b23a][Math.floor(r(0, 4))];
    ball(x, 0.0014, z, 0.003, 0.0028, 0.003, c, 'white', 'bottleglass');
  },
  staple(x, z, a) {
    group(x, 0.0003, z, a, () => {
      box(0, 0, 0, 0.0127, 0.0005, 0.0005, steel, 'white', 0, 0, 0, 'alloy');
      for (const s of [-1, 1]) box(s * 0.0063, 0.0003, 0.0022, 0.0005, 0.0005, 0.0045, steel, 'white', 0, 0.35, 0, 'alloy');
    });
  },
  flake(x, z, a, r) {
    const c = [0xd2602a, 0xc9a23c, 0x7a9a3a][Math.floor(r(0, 3))];
    add('box', x, 0.0002, z, r(0.003, 0.006), 0.0002, r(0.002, 0.005), c, 'white', r(-0.2, 0.2), a, 0, 'petal');
  },
  string(x, z, a) {
    // A guitar string's cut end: a bronze curl with its ball end.
    const bronze = 0xc8964c;
    let px = x,
      pz = z;
    for (let k = 1; k <= 8; k++) {
      const b = a + k * 0.55,
        nx = px + sin(b) * 0.009,
        nz = pz + cos(b) * 0.009;
      line(px, 0.0006, pz, nx, 0.0006 + 0.0012 * (k % 2), nz, 0.00035, bronze, 'pole', 'white', 'alloy');
      px = nx;
      pz = nz;
    }
    ring(x, 0.0012, z, 0.0013, 0.0005, 0x9a6a2a, pi / 2, 0, 'alloy');
  },
  lead(x, z, a) {
    add('pole', x, 0.00035, z, 0.0007, 0.018, 0.0007, 0x2b2b2e, 'white', pi / 2, a, 0, 'alloy');
  },
  wax(x, z, a, r) {
    // A candle-wax drop: a splash, a raised rim, gone milky.
    add('pole', x, 0.0004, z, r(0.008, 0.013), 0.0008, r(0.007, 0.011), 0xefe6d2, 'white', 0, a, 0, 'porcelain');
    ball(x + 0.002, 0.0009, z, 0.004, 0.0016, 0.004, 0xf6efe0, 'white', 'porcelain');
  },
  crumb(x, z, a, r) {
    add('pebble', x, 0.0009, z, r(0.002, 0.004), r(0.0015, 0.0025), r(0.002, 0.004), 0xc89a5c, 'white', 0, a, 0, 'petal');
  },
  thread(x, z, a, r) {
    const c = [0xa8324a, 0x2a4a8a, 0x3a7a3a, 0xe2d4b0][Math.floor(r(0, 4))];
    let px = x,
      pz = z;
    for (let k = 1; k <= 6; k++) {
      const b = a + r(-0.8, 0.8),
        nx = px + sin(b) * 0.012,
        nz = pz + cos(b) * 0.012;
      line(px, 0.0003, pz, nx, 0.0003, nz, 0.00018, c, 'twig', 'white', 'fur');
      px = nx;
      pz = nz;
    }
  },
};

// ---- one lost thing in a drift, per household ---------------------------------
const brass = 0xc8a25a;
export const lost = {
  tag(x, z, a) {
    // A dog's licence tag, face down, its split ring still on it.
    add('pole', x, 0.0006, z, 0.024, 0.0012, 0.03, 0xb8b4a8, 'white', 0, a, 0, 'alloy');
    ring(x + sin(a) * 0.017, 0.0008, z + cos(a) * 0.017, 0.006, 0.0008, steel, pi / 2, 0, 'alloy');
  },
  marble(x, z) {
    ball(x, 0.008, z, 0.016, 0.016, 0.016, 0x3f8f9a, 'white', 'bottleglass');
    ball(x, 0.008, z, 0.006, 0.012, 0.004, 0xe8a23a, 'white', 'porcelain');
  },
  lensCap(x, z, a) {
    add('cap', x, 0.007, z, 0.062, 0.014, 0.062, 0x1b1a1a, 'white', pi, a, 0, 'lit');
  },
  clip(x, z, a) {
    // A stainless film clip, its jaws open.
    group(x, 0.004, z, a, () => {
      for (const s of [-1, 1]) box(s * 0.004, 0, 0, 0.0012, 0.006, 0.05, 0xc9ccc9, 'white', 0, 0, s * 0.12, 'alloy');
      ring(0, 0.002, -0.026, 0.006, 0.0012, 0xc9ccc9, 0, 0, 'alloy');
    });
  },
  cap(x, z, a) {
    // A ginger ale cap, crimped, green and white.
    add('pole', x, 0.003, z, 0.029, 0.006, 0.029, 0x2f7a43, 'white', 0, a, 0, 'alloy');
    add('pole', x, 0.0062, z, 0.018, 0.0003, 0.018, 0xe8e6df, 'white', 0, a, 0, 'alloy');
  },
  peg(x, z, a) {
    // A wooden clothes peg, sprung apart.
    group(x, 0.004, z, a, () => {
      for (const s of [-1, 1]) box(s * 0.004, 0, 0, 0.007, 0.008, 0.072, 0xd8b27a, 'wood', 0, s * 0.05, 0, 'lit');
      ring(0, 0.0, -0.004, 0.006, 0.0012, steel, 0, pi / 2, 'alloy');
    });
  },
  thimble(x, z, a) {
    add('cap', x, 0.009, z, 0.017, 0.018, 0.017, 0xc8c4b8, 'white', pi / 2, a, 0, 'alloy');
  },
  tubeCap(x, z, a) {
    add('cap', x, 0.006, z, 0.016, 0.012, 0.016, 0xd8d3c4, 'white', pi / 2, a, 0, 'porcelain');
    add('ball', x + 0.006 * sin(a), 0.002, z + 0.006 * cos(a), 0.01, 0.003, 0.012, 0x2a5aa8, 'white', 0, a, 0, 'porcelain');
  },
  nozzle(x, z, a) {
    // A piping tip, star end, a fleck of buttercream dried in it.
    add('cap', x, 0.007, z, 0.02, 0.028, 0.02, 0xd8dad8, 'white', pi / 2, a, 0, 'alloy');
    ball(x + sin(a) * 0.012, 0.004, z + cos(a) * 0.012, 0.006, 0.004, 0.006, 0xf3e9cf, 'white', 'porcelain');
  },
  acorn(x, z, a) {
    ball(x, 0.007, z, 0.013, 0.013, 0.019, 0x9a6a32, 'white', 'petal');
    add('cap', x + sin(a) * 0.007, 0.007, z + cos(a) * 0.007, 0.016, 0.007, 0.016, 0x6a4e2e, 'white', pi / 2, a, 0, 'petal');
  },
  wheel(x, z, a) {
    // A clock's centre wheel, brass, forty teeth too small to count.
    ring(x, 0.0008, z, 0.013, 0.0012, brass, pi / 2, 0, 'alloy');
    for (let k = 0; k < 4; k++) {
      const b = a + (k * pi) / 2;
      line(x, 0.0008, z, x + sin(b) * 0.012, 0.0008, z + cos(b) * 0.012, 0.0009, brass, 'pole', 'white', 'alloy');
    }
    add('pole', x, 0.002, z, 0.004, 0.004, 0.004, brass, 'white', 0, 0, 0, 'alloy');
  },
  grommet(x, z) {
    ring(x, 0.0012, z, 0.009, 0.0024, brass, pi / 2, 0, 'alloy');
  },
  button(x, z, a) {
    add('pole', x, 0.0016, z, 0.022, 0.003, 0.022, 0xb89a4a, 'white', 0, a, 0, 'alloy');
    ring(x, 0.0034, z, 0.007, 0.0008, 0x8a7030, pi / 2, 0, 'alloy');
  },
  chalk(x, z, a) {
    add('box', x, 0.002, z, 0.038, 0.004, 0.03, 0x4a6aa8, 'white', 0, a, 0, 'lit');
  },
  endpin(x, z) {
    add('pole', x, 0.008, z, 0.026, 0.016, 0.026, 0x1d1c1c, 'white', 0, 0, 0, 'lit');
  },
  hairpin(x, z, a) {
    group(x, 0.0004, z, a, () => {
      for (const s of [-1, 1]) add('pole', s * 0.0012, 0, 0, 0.0007, 0.05, 0.0007, 0x2a2624, 'white', pi / 2, s * 0.03, 0, 'alloy');
      ring(0, 0, 0.025, 0.0013, 0.0004, 0x2a2624, pi / 2, 0, 'alloy');
    });
  },
  washers(x, z, a, r) {
    // Red key felts from the piano, the kind under the front rail.
    for (let k = 0; k < 4; k++)
      add('pole', x + r(-0.02, 0.02), 0.001, z + r(-0.02, 0.02), 0.011, 0.002, 0.011, 0x9a2a2a, 'white', r(-0.2, 0.2), 0, 0, 'fur');
  },
  tack(x, z, a) {
    add('cap', x, 0.004, z, 0.011, 0.008, 0.011, 0xc23a2a, 'white', 0, a, 0, 'porcelain');
    add('pole', x + sin(a) * 0.005, 0.0012, z + cos(a) * 0.005, 0.0012, 0.012, 0.0012, steel, 'white', pi / 2, a, 0, 'alloy');
  },
  pencil(x, z, a) {
    // A yellow pencil, sharpened at both ends, chewed in the middle.
    add('pole', x, 0.0036, z, 0.0072, 0.17, 0.0072, 0xe7b62a, 'white', pi / 2, a, 0, 'lit');
    for (const s of [-1, 1])
      add('cap', x + s * sin(a) * 0.092, 0.0036, z + s * cos(a) * 0.092, 0.0072, 0.016, 0.0072, 0xd8b88a, 'white', (s * pi) / 2, a, 0, 'lit');
  },
  spool(x, z, a) {
    // An empty typewriter ribbon spool, tin, its hub square-holed.
    add('pole', x, 0.0006, z, 0.05, 0.0012, 0.05, 0x8f9091, 'white', 0, a, 0, 'alloy');
    add('pole', x, 0.004, z, 0.014, 0.008, 0.014, 0x6d6e6f, 'white', 0, a, 0, 'alloy');
    ring(x, 0.0014, z, 0.019, 0.0016, 0x1a1a1c, pi / 2, 0, 'lit');
  },
  stub(x, z, a) {
    floorsSheet();
    add('plane', x, 0.0006, z, 0.06, 0.06, 1, cells.stub, 'floorsKit', -pi / 2, a, 0, 'edition');
  },
  gel(x, z, a) {
    // An offcut of lighting gel, curling.
    add('plane', x, 0.0015, z, 0.07, 0.05, 1, 0xd2306a, 'white', -pi / 2 + 0.06, a, 0, 'bottleglass');
  },
  film(x, z, a) {
    // Four frames cut from a release print, edge code and all.
    add('box', x, 0.0003, z, 0.035, 0.0003, 0.076, 0x5a3a1a, 'white', 0, a, 0, 'bottleglass');
  },
  peel(x, z, a, r) {
    // A tangerine's peel in one piece, the way Clara takes it off.
    let b = a;
    for (let k = 0; k < 9; k++) {
      b += 0.7;
      const d = 0.006 + k * 0.0022;
      add('box', x + sin(b) * d, 0.0022, z + cos(b) * d, 0.012, 0.0025, 0.018, 0xe07a22, 'white', 0.15, b, 0.2, 'petal');
    }
  },
  receipt(x, z, a) {
    floorsSheet();
    add('plane', x, 0.0008, z, 0.07, 0.07, 1, cells.receipt, 'floorsKit', -pi / 2 + 0.04, a, 0, 'edition');
  },
  list(x, z, a) {
    floorsSheet();
    add('plane', x, 0.0008, z, 0.09, 0.09, 1, cells.list, 'floorsKit', -pi / 2 + 0.03, a, 0, 'edition');
  },
};

// ---- what people leave on the floor, full size ---------------------------------
export const left = {
  shoe(x, z, a, c = 0x2b211c, tilt = 0) {
    group(x, 0, z, a, () => {
      group(
        0,
        0,
        0,
        0,
        () => {
          add('cushion', 0, 0.011, 0.005, 0.1, 0.022, 0.285, 0x16120f, 'white', 0, 0, 0, 'lit');
          add('cushion', 0, 0.045, 0.045, 0.094, 0.07, 0.2, c, 'white', 0.05, 0, 0, 'lit');
          add('upholstery', 0, 0.055, -0.085, 0.088, 0.085, 0.09, c, 'white', 0, 0, 0, 'lit');
          add('cushion', 0, 0.088, -0.045, 0.062, 0.012, 0.09, 0x0c0a09, 'white', 0, 0, 0, 'lit');
          box(0, 0.016, -0.118, 0.07, 0.03, 0.045, 0x16120f);
        },
        1,
        0,
        tilt,
      );
    });
  },
  // Shoes kicked off: one upright, one on its side and turned.
  shoes(x, z, a, c) {
    left.shoe(x, z, a, c);
    group(x + 0.19, 0, z + 0.14, a + 1.9, () => left.shoe(0, 0.045, 0, c, 1.35));
  },
  clogs(x, z, a) {
    for (const [dx, dz, b] of [
      [0, 0, 0],
      [0.15, 0.2, 2.6],
    ])
      group(x + dx, 0, z + dz, a + b, () => {
        const sole = cutout(
          'clogFoot',
          [
            [0, -0.14],
            [0.028, -0.133],
            [0.043, -0.108],
            [0.04, -0.068],
            [0.039, -0.026],
            [0.05, 0.021],
            [0.054, 0.083],
            [0.048, 0.114],
            [0.031, 0.132],
            [0.005, 0.14],
            [-0.022, 0.138],
            [-0.044, 0.121],
            [-0.054, 0.092],
            [-0.053, 0.028],
            [-0.041, -0.024],
            [-0.042, -0.102],
            [-0.031, -0.128],
          ],
          1,
        );
        add(sole, 0, 0.019, 0, 1, 0.022, 1, 0xd8cfc0);
        add(sole, 0, 0.015, 0, 1.01, 0.006, 1.01, 0x947c65);
        for (const [d, r] of [
          [-0.095, 0.29],
          [0.077, 0.36],
        ])
          add(sole, 0, 0, d, 0.94, 0.019, r, 0x5e4939);
        add(
          loft(
            'clogVamp',
            [
              [-0.027, 0.041, 0.037],
              [-0.016, 0.045, 0.044],
              [0.038, 0.052, 0.048],
              [0.091, 0.051, 0.034],
              [0.119, 0.042, 0.025],
              [0.133, 0.028, 0.018],
              [0.138, 0],
              [0.132, 0],
              [0.128, 0.025, 0.015],
              [0.11, 0.039, 0.022],
              [0.076, 0.048, 0.035],
              [0.029, 0.047, 0.042],
              [-0.018, 0.041, 0.039],
              [-0.027, 0.038, 0.033],
              [-0.027, 0.041, 0.037],
            ],
            24,
          ),
          0,
          0.055,
          0,
          1,
          0.99,
          1,
          0x2f5f8a,
          'white',
          pi / 2,
        );
        for (const t of [-1, 1]) line(0.044 * t, 0.053, -0.016, 0.05 * t, 0.053, -0.016, 0.008, 0xcda764);
        ring(0, 0.053, -0.018, 0.043, 0.0029, 0x254868);
      });
  },
  slippers(x, z, a) {
    for (const [dx, dz, b] of [
      [0, 0, 0.2],
      [0.12, 0.3, -0.9],
    ])
      group(x + dx, 0, z + dz, a + b, () =>
        add('cushion', 0, 0.025, 0, 0.1, 0.05, 0.27, 0x7a2f35, 'velvet', 0, 0, 0, 'lit'),
      );
  },
  pointe(x, z, a) {
    // Pointe shoes, ribbons trailing across the boards.
    for (const [dx, dz, b] of [
      [0, 0, 0.3],
      [0.09, 0.08, 0.5],
    ])
      group(x + dx, 0, z + dz, a + b, () => {
        add('cushion', 0, 0.03, 0, 0.075, 0.06, 0.23, 0xe8b8a8, 'white', 0, 0, 0, 'lit');
        for (let k = 0; k < 6; k++)
          box(
            0.05 + k * 0.03,
            0.001,
            0.03 + 0.02 * sin(k),
            0.03,
            0.0015,
            0.018,
            0xf0c4b4,
            'white',
            k * 0.2,
            0,
            0,
            'petal',
          );
      });
  },
  bag(x, z, a, c = 0x5a3a24) {
    // A shoulder bag set down by the door, slumped, its strap on the floor.
    group(x, 0, z, a, () => {
      add('upholstery', 0, 0.13, 0, 0.36, 0.26, 0.13, c, 'white', 0.12, 0, 0, 'lit');
      add('upholstery', 0, 0.245, 0.03, 0.34, 0.05, 0.1, c, 'white', -0.4, 0, 0, 'lit');
      let px = -0.17,
        pz = 0.04;
      for (let k = 1; k <= 7; k++) {
        const nx = -0.17 - k * 0.06,
          nz = 0.04 + 0.12 * sin(k * 0.7);
        line(px, 0.003, pz, nx, 0.003, nz, 0.012, 0x2a1f18, 'box');
        px = nx;
        pz = nz;
      }
    });
  },
  basket(x, z, a, r, cloth = [0xe8e2d4, 0x8aa0b8, 0xc85a4a, 0xf1ece0]) {
    // A washing basket, half folded: a pile in it, two folded on the boards.
    group(x, 0, z, a, () => {
      for (let k = 0; k < 18; k++) {
        const b = (k / 18) * 2 * pi;
        box(sin(b) * 0.25, 0.13, cos(b) * 0.18, 0.09, 0.26, 0.012, 0xc4a06a, 'wood', b, 0, 0, 'lit');
      }
      box(0, 0.006, 0, 0.48, 0.012, 0.34, 0xb8945e, 'wood');
      for (let k = 0; k < 4; k++)
        add(
          'quilt',
          r(-0.06, 0.06),
          0.2 + k * 0.035,
          r(-0.04, 0.04),
          0.38,
          0.05,
          0.26,
          cloth[k % cloth.length],
          'white',
          r(-0.15, 0.15),
          r(-0.3, 0.3),
          r(-0.15, 0.15),
          'lit',
        );
      for (let k = 0; k < 2; k++)
        add(
          'quilt',
          0.42,
          0.018 + k * 0.034,
          0.05,
          0.3,
          0.034,
          0.24,
          cloth[(k + 1) % cloth.length],
          'white',
          0,
          0.1 * k,
          0,
          'lit',
        );
    });
  },
  cable(points, c = 0xe6e2da) {
    // A charger's lead across the boards, with its plug end.
    for (let k = 1; k < points.length; k++) {
      const [x0, z0] = points[k - 1],
        [x1, z1] = points[k];
      line(x0, 0.0025, z0, x1, 0.0025, z1, 0.005, c, 'pole', 'white', 'lit');
    }
    const [x, z] = points.at(-1);
    box(x, 0.006, z, 0.024, 0.012, 0.034, c);
  },
  paper(x, z, a) {
    // Today's Gazette open on the floor at its inside page.
    floorsSheet();
    group(x, 0.001, z, a, () => {
      plane(0.24, 0, 0, 0.5, 0.375, 0xe6dfcc, 'white', 0, -pi / 2 + 0.02, 0.03, 'paper');
      const w = 0.125;
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++)
          add(
            'plane',
            -0.25 + w * (i + 0.5),
            0.0015,
            -0.1875 + w * (j + 0.5),
            w,
            w,
            1,
            50 + i + 10 * j,
            'floorsKit',
            -pi / 2,
            0,
            0,
            'edition',
          );
    });
  },
  oranges(x, z, a, r) {
    group(x, 0, z, a, () => {
      for (let k = 0; k < 7; k++) {
        const b = k * 2.4,
          d = k ? 0.06 : 0;
        ball(sin(b) * d, 0.035 + (k > 4 ? 0.055 : 0), cos(b) * d, 0.072, 0.07, 0.072, 0xe8862a);
      }
      // One rolled away.
      ball(0.32, 0.035, 0.12, 0.072, 0.07, 0.072, 0xe08226);
      line(-0.05, 0.12, 0, 0.05, 0.13, 0.03, 0.003, 0xd03a2a, 'twig');
    });
  },
  fort(x, z, a) {
    // Two sofa cushions on edge, a blanket over them for a roof, one pillow
    // inside: a fort with a way in at each end.
    group(x, 0, z, a, () => {
      for (const s of [-1, 1])
        add('cushion', s * 0.3, 0.24, 0, 0.14, 0.48, 0.62, s < 0 ? 0x5a6a8a : 0x8a5a4a, 'white', 0, 0, s * 0.08, 'lit');
      add('quilt', 0, 0.49, 0, 0.82, 0.03, 0.7, 0xc8a050, 'white', 0, 0, 0, 'lit');
      for (const s of [-1, 1]) add('quilt', s * 0.4, 0.3, 0, 0.03, 0.42, 0.7, 0xc8a050, 'white', 0, 0, s * 0.12, 'lit');
      add('cushion', 0, 0.06, -0.12, 0.34, 0.12, 0.26, 0xe8e0d0, 'white', 0, 0.3, 0, 'lit');
    });
  },
  roll(x, z, a) {
    // A roll of tracing paper, run out a little across the floor.
    add('pole', x, 0.03, z, 0.06, 0.9, 0.06, 0xe9e3cf, 'white', pi / 2, a, 0, 'paper');
    plane(x + cos(a) * 0.18, 0.001, z - sin(a) * 0.18, 0.86, 0.32, 0xeee8d6, 'white', a, -pi / 2, 0, 'paper');
  },
  blanket(x, z, a) {
    group(x, 0, z, a, () => {
      add('quilt', 0, 0.045, 0, 0.6, 0.09, 0.42, 0x3a4a6a, 'white', 0, 0, 0, 'lit');
      pole(0.42, 0.14, 0.05, 0.075, 0.28, 0x2a5a4a);
      add('cap', 0.42, 0.295, 0.05, 0.07, 0.03, 0.07, 0x1c1c1c, 'white', 0, 0, 0, 'lit');
    });
  },
  tape(x, z, a, r) {
    // Rolls of coloured tape, the dancers' marks.
    for (const [k, c] of [0xe23a3a, 0x3a8ae2, 0xf0d23a].entries())
      ring(
        x + k * 0.07,
        0.009 + (k === 2 ? 0.018 : 0),
        z + (k === 2 ? 0.03 : r(-0.02, 0.02)) - (k === 2 ? 0.0 : 0),
        0.035,
        0.018,
        c,
        0,
        0,
        'lit',
      );
  },
  can(x, z, a) {
    // A galvanised watering can, and the wet ring it left.
    group(x, 0, z, a, () => {
      pole(0, 0.13, 0, 0.2, 0.26, 0xa8aca8, 'white', 'alloy');
      line(0.08, 0.06, 0, 0.36, 0.3, 0, 0.012, 0xa8aca8, 'pole', 'white', 'alloy');
      ring(-0.02, 0.3, 0, 0.09, 0.008, 0x9a9e9a, 0, pi / 2, 'alloy');
    });
  },
  parcel(x, z, a, r) {
    // A parcel-post carton opened on the floor, its excelsior spilling.
    group(x, 0, z, a, () => {
      for (const [dx, dz, w, d] of [
        [0, -0.2, 0.5, 0.012],
        [0, 0.2, 0.5, 0.012],
        [-0.245, 0, 0.012, 0.4],
        [0.245, 0, 0.012, 0.4],
      ])
        box(dx, 0.15, dz, w, 0.3, d, 0xb08a5a, 'white', 0, 0, 0, 'lit');
      box(0, 0.004, 0, 0.5, 0.008, 0.4, 0xb08a5a);
      for (const s of [-1, 1]) box(0, 0.3 + 0.08, s * 0.29, 0.5, 0.012, 0.2, 0xb8925e, 'white', 0, s * 0.9, 0, 'lit');
      for (let k = 0; k < 30; k++) {
        const px = r(-0.3, 0.45),
          pz = r(-0.2, 0.3);
        line(
          px,
          r(0.003, 0.25),
          pz,
          px + r(-0.08, 0.08),
          r(0.003, 0.25),
          pz + r(-0.08, 0.08),
          0.0012,
          0xc8a870,
          'twig',
          'white',
          'petal',
        );
      }
    });
  },
  music(x, z, a, r) {
    // Sheet music in a fallen stack, fanned.
    for (let k = 0; k < 6; k++)
      plane(
        x + r(-0.04, 0.04) + k * 0.02,
        0.001 + k * 0.0006,
        z + r(-0.04, 0.04),
        0.23,
        0.305,
        0xf0ead8,
        'white',
        a + r(-0.25, 0.25),
        -pi / 2,
        0,
        'paper',
      );
  },
  bowl(x, z, c = 0xd8d2c0) {
    add('cap', x, 0.03, z, 0.16, 0.06, 0.16, c, 'white', pi, 0, 0, 'porcelain');
  },
};
