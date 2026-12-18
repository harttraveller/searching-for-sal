import * as T from 'three';
import { add, shapes, line, pi } from '../render.js';
import { C, bulkhead, jersey } from './plan.js';

// The ground and the river under the whole city, the park and the piers
// along the Manhattan shore, the Jersey shore across the water with its own
// skyline, the bridges over the East River, and the boats.
//
// The ground is one disc of 64 by 72 cells centred on the block, out to
// 14 km, in mode 'farland' (far/glsl.js): the shader paints the streets of
// far/plan.js, the yards, the park, the Jersey side and the river with its
// glitter and wakes, so the edge of the built city never opens onto
// nothing. It lies at y = -0.3, under every street and yard built nearer,
// and is not drawn inside the block's own footprint (the grates, the cut
// and the station look down into their own spaces).

let seed = 1;
const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const pick = (xs) => xs[Math.floor(r() * xs.length)];
const between = (a, b) => a + (b - a) * r();
const crown = (x, z, w, d, y, h, c, kind = 'box', ry = 0) => add(kind, x, y + h / 2, z, w, h, d, c, 'white', 0, ry, 0, 'crown');
const body = (x, z, w, d, y, h, c, mode = 'tenement') => add('box', x, y + h / 2, z, w, h, d, c, 'white', 0, 0, 0, mode);
const lamp = (t) => 0xff0000 | Math.round(t * 255);
const LIT = 0.97,
  RED = 0.1,
  GREEN = 0.25,
  STROBE = 0.35,
  LANDING = 0.45,
  BEACON = 0.55;

function disc() {
  const rings = [],
    segments = 72;
  for (let R = 16; R < 14000; R *= 1.1) rings.push(R);
  rings.push(14000);
  const pos = [],
    nor = [],
    uv = [],
    index = [];
  for (const R of rings)
    for (let s = 0; s <= segments; s++) {
      const a = (s / segments) * pi * 2;
      pos.push(Math.cos(a) * R, 0, Math.sin(a) * R);
      nor.push(0, 1, 0);
      uv.push(s / segments, R / 14000);
    }
  const row = segments + 1;
  for (let i = 0; i + 1 < rings.length; i++)
    for (let s = 0; s < segments; s++) {
      const a = i * row + s,
        b = a + 1,
        c = a + row,
        d = c + 1;
      index.push(a, c, b, b, c, d);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  shapes.farDisc = g;
}

// The piers of Hudson River Park, south to north: [z, width, length, what].
const piers = [
  [1180, 60, 210, 'shed'],
  [700, 250, 240, 'pier40'],
  [380, 26, 150, 'deck'],
  [200, 32, 260, 'lawn'],
  [22, 24, 205, 'deck'],
  [-180, 14, 120, 'piles'],
  [-330, 40, 120, 'lawn'],
  [-560, 120, 240, 'lawn'],
  [-665, 105, 105, 'island'],
  [-790, 72, 235, 'shed'],
  [-1060, 58, 250, 'shed'],
  [-1180, 58, 250, 'shed'],
  [-1300, 58, 250, 'shed'],
  [-1520, 40, 220, 'deck'],
];
function shore() {
  for (const [z, w, len, what] of piers) {
    const x = bulkhead - len / 2;
    if (what === 'piles') {
      for (let i = 0; i < 40; i++) crown(bulkhead - 8 - r() * len, z + between(-w, w) / 2, 0.5, 0.5, -0.4, 1.5, 0x3a312b, 'farDrum');
      continue;
    }
    const deck = what === 'island' ? 6 : 1.6;
    crown(x, z, len, w, -0.3, deck + 0.3, 0x9b958c);
    crown(x, z, len + 0.4, w + 0.4, deck - 0.5, 0.5, 0x6d675f);
    if (what === 'lawn' || what === 'island') crown(x, z, len - 6, w - 6, deck, 0.25, 0x5c7040);
    if (what === 'island') for (let i = 0; i < 26; i++) crown(x + between(-0.4, 0.4) * len, z + between(-0.4, 0.4) * w, 6, 6, deck, between(3, 7), pick([0x55683a, 0x6d7a3c, 0x8a6a2e]), 'farDrum');
    if (what === 'shed') {
      crown(x - 6, z, len - 22, w - 10, deck, 11, pick([0x8a8478, 0x7c6f62, 0xa39882]));
      crown(x - 6, z, len - 21, w - 9, deck + 11, 1.2, 0x5a5550);
    }
    if (what === 'pier40') {
      for (const s of [-1, 1]) crown(x, z + s * (w / 2 - 14), len - 10, 26, deck, 13, 0x8d8276);
      for (const s of [-1, 1]) crown(x + s * (len / 2 - 14), z, 26, w - 10, deck, 13, 0x857a6e);
      crown(x, z, len - 70, w - 70, deck, 0.2, 0x4f6a3c);
    }
    // Lamps along the pier's edges, lit after dusk.
    for (const s of [-1, 1]) crown(x, z + s * (w / 2 - 1), len - 8, 0.25, deck + 3.8, 0.25, lamp(LIT));
  }
  // The park between West Street and the water: trees in a long line, a
  // path lit at night, and the bulkhead rail.
  for (let z = -2400; z < 1800; z += between(9, 15)) {
    if (piers.some(([pz, w]) => Math.abs(z - pz) < w / 2 + 3) && r() < 0.6) continue;
    const x = bulkhead + between(4, 17),
      s = between(5, 8);
    crown(x, z, 0.45, 0.45, -0.3, s * 0.45, 0x3d3128, 'farDrum');
    add('ball', x, -0.3 + s * 0.85, z, s * 0.95, s * 0.8, s * 0.95, pick([0x6c7a3c, 0x8a8434, 0xa8782e, 0x5a6a34, 0x9a5a26]), 'white', 0, 0, 0, 'crown');
  }
  crown(bulkhead + 0.5, 0, 1, 4800, -0.3, 1.4, 0x6a645c);
}

// Three glass towers on West Street between Perry and Charles.
export function glassTowers() {
  for (const [z, h] of [
    [-12, 51],
    [7, 51],
    [-35, 46],
  ]) {
    body(C - 306, z, 18, 15, -0.3, h, 0x7891a4, 'curtainwall');
    crown(C - 306, z, 18.4, 15.4, h, 0.6, 0xd9dcd8);
    crown(C - 306, z, 6, 5, h + 0.6, 3, 0x9a9c98);
  }
}

// The Jersey side: Hoboken's low brick rows to the north-west, the towers
// of Newport straight across, Exchange Place and its tall tower to the
// south-west. Masses only; the windows are the shader's.
function across() {
  const brick = [0x9c5943, 0xa8705a, 0x8e5341, 0x96725d, 0xb68876];
  const glass = [0x6a8aa5, 0x7b93a8, 0x5a6678, 0x8ea0ae];
  for (let z = -3400; z < 3400; z += between(55, 85)) {
    const shore = jersey(z);
    const towers = z > -700 && z < 900 ? 0.5 : z > 1100 && z < 2300 ? 0.55 : 0.05;
    for (let k = 0; k < 9; k++) {
      const x = shore - 18 - k * between(60, 80);
      const tall = r() < towers * (k < 4 ? 1 : 0.5);
      const glassy = tall && r() < 0.7;
      const w = between(30, 60),
        d = between(30, 55);
      const h = tall ? between(60, 160) : between(10, 26) + (z > 900 ? 10 : 0);
      body(x, z + between(-10, 10), w, d, -0.3, h, glassy ? pick(glass) : pick(brick), glassy ? 'curtainwall' : 'tenement');
      if (tall && r() < 0.6) crown(x, z, w * 0.5, d * 0.5, h, 4, lamp(BEACON));
    }
  }
  // 30 Hudson Street at Exchange Place, and the waterfront row at Newport.
  body(-1780, 1720, 50, 50, -0.3, 238, 0x90a4b4, 'curtainwall');
  crown(-1780, 1720, 26, 26, 238, 8, 0x6d7780);
  crown(-1780, 1720, 2, 2, 246, 2, lamp(BEACON));
  for (const [z, h] of [
    [-260, 128],
    [-120, 150],
    [60, 132],
    [240, 140],
    [420, 118],
  ]) {
    body(jersey(z) - 40, z, 42, 36, -0.3, h, 0x7b8a99, 'curtainwall');
    crown(jersey(z) - 40, z, 2, 2, h, 2, lamp(BEACON));
  }
  // The shore: a sea wall and lamps along it.
  for (let z = -3400; z < 3400; z += 200) {
    const a = jersey(z),
      b = jersey(z + 200);
    line(a + 2, 0.6, z, b + 2, 0.6, z + 200, 1.6, 0x77716a, 'box', 'white', 'crown');
    line(a + 4, 4.5, z, b + 4, 4.5, z + 200, 0.4, lamp(LIT), 'box', 'white', 'crown');
  }
}

// A suspension bridge across the East River, from (x0, z0) to (x1, z1):
// two towers, the deck, the main cables, lit as a necklace after dusk.
function bridge(x0, z0, x1, z1, tower, stone, steel) {
  const span = Math.hypot(x1 - x0, z1 - z0),
    a = Math.atan2(x1 - x0, z1 - z0);
  const at = (f, y, side) => {
    const ux = (x1 - x0) / span,
      uz = (z1 - z0) / span;
    return [x0 + (x1 - x0) * f + uz * side * 9, y, z0 + (z1 - z0) * f - ux * side * 9];
  };
  const deck = 40;
  const [ax, , az] = at(0, 0, 0),
    [bx, , bz] = at(1, 0, 0);
  // Approach and deck.
  add('box', (ax + bx) / 2, deck, (az + bz) / 2, 22, 2.4, span * 1.5, steel, 'white', 0, a, 0, 'crown');
  for (const f of [0.18, 0.82]) {
    const [tx, , tz] = at(f, 0, 0);
    add('box', tx, tower / 2, tz, 28, tower, 12, stone, 'white', 0, a, 0, 'crown');
    add('box', tx, tower + 1, tz, 2, 2, 2, lamp(BEACON), 'white', 0, a, 0, 'crown');
  }
  // The cables: a catenary over the main span, straight backstays.
  for (const side of [-1, 1]) {
    const pts = [];
    pts.push(at(-0.25, deck + 2, side));
    for (let i = 0; i <= 8; i++) {
      const f = 0.18 + (0.64 * i) / 8,
        t = (f - 0.5) / 0.32;
      pts.push(at(f, deck + 4 + (tower - deck - 4) * t * t, side));
    }
    pts.push(at(1.25, deck + 2, side));
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      line(p[0], p[1], p[2], q[0], q[1], q[2], 0.9, lamp(LIT), 'box', 'white', 'crown');
    }
    const [p, q] = [at(-0.25, deck + 1.6, side), at(1.25, deck + 1.6, side)];
    line(p[0], p[1], p[2], q[0], q[1], q[2], 0.6, lamp(LIT), 'box', 'white', 'crown');
  }
}

// Boats, built on their paths' frames (far/glsl.js): bow toward +z, the
// waterline at 0.3 above y = -0.3.
const at = (k) => 4100 + 200 * k;
function boats() {
  const b = (k, x, y, z, w, h, d, c) => add('box', x, at(k) + y + h / 2 + 0.3, z, w, h, d, c, 'white', 0, 0, 0, 'crown');
  // The ferry: white hull, a band of glass, an upper deck and wheelhouse.
  b(0, 0, -0.6, 0, 9.6, 1, 32, 0x2a3440);
  b(0, 0, 0.4, 0, 9.4, 1.8, 31, 0xe9e7e1);
  b(0, 0, 2.2, -1, 8.2, 2.6, 22, 0xe3e1da);
  b(0, 0, 2.9, -1, 8.3, 1.2, 21, lamp(LIT));
  b(0, 0, 4.8, -3, 6, 1.8, 10, 0xdedcd6);
  b(0, 0, 5.3, 1.2, 4.2, 0.8, 2.4, 0x26303a);
  b(0, -4.6, 2.4, 6, 0.6, 0.6, 0.6, lamp(RED));
  b(0, 4.6, 2.4, 6, 0.6, 0.6, 0.6, lamp(GREEN));
  b(0, 0, 7.2, 0, 0.5, 0.6, 0.5, lamp(LANDING));
  // The sightseeing boat: long, two decks, a blue sheer line.
  b(1, 0, -0.6, 0, 9, 1, 50, 0x223a5e);
  b(1, 0, 0.4, 0, 9, 1.6, 49, 0xf0eee8);
  b(1, 0, 2, -2, 8, 2.4, 36, 0xe8e6e0);
  b(1, 0, 2.6, -2, 8.1, 1, 35, lamp(LIT));
  b(1, 0, 4.4, -6, 7.6, 0.3, 26, 0x2d4e78);
  b(1, 0, 4.7, 8, 3.6, 2, 4, 0xe8e6e0);
  b(1, -4.6, 2.2, 14, 0.6, 0.6, 0.6, lamp(RED));
  b(1, 4.6, 2.2, 14, 0.6, 0.6, 0.6, lamp(GREEN));
  // The tug and its barge, pushed ahead of it.
  b(2, 0, -0.6, -26, 8, 2.4, 19, 0x7e2620);
  b(2, 0, 1.8, -28, 5, 2.4, 7, 0xd9d2c4);
  b(2, 0, 4.2, -28, 4.2, 2.2, 5, 0xeae4d6);
  b(2, 0, 5.4, -28, 4.3, 0.7, 5.1, lamp(LIT));
  b(2, 0, 6.6, -31, 0.7, 3.2, 0.7, 0x2b2622);
  b(2, 0, 9.9, -31, 0.6, 0.6, 0.6, lamp(LANDING));
  b(2, 0, -0.6, 20, 15, 2.6, 66, 0x5a4434);
  for (let i = 0; i < 4; i++) add('farCone', 0, at(2) + 2.6 + 2.2, 4 + i * 13, 12, 4.4, 12, 0x8a8174, 'white', 0, 0, 0, 'crown');
}
function aircraft() {
  const b = (k, x, y, z, w, h, d, c, rz = 0) => add('box', x, at(k) + y, z, w, h, d, c, 'white', 0, 0, rz, 'crown');
  for (const k of [3, 4]) {
    b(k, 0, 0, 0, 3.9, 4, 38, 0xe8e9ec);
    b(k, 0, -0.6, 2, 34, 0.5, 6, 0xd5d7da);
    b(k, 0, 0.4, -16, 11, 0.4, 3.2, 0xd5d7da);
    b(k, 0, 3.8, -16.5, 0.5, 6, 4.5, 0x2a3e72);
    for (const s of [-1, 1]) add('farDrum', s * 6.5, at(k) - 1.8, 4, 2.2, 3.2, 2.2, 0xb8babd, 'white', pi / 2, 0, 0, 'crown');
    b(k, -17.2, -0.6, 1.5, 0.8, 0.8, 0.8, lamp(RED));
    b(k, 17.2, -0.6, 1.5, 0.8, 0.8, 0.8, lamp(GREEN));
    b(k, 0, 2.3, 0, 0.8, 0.6, 0.8, lamp(STROBE));
    b(k, 0, -2.2, 0, 0.9, 0.6, 0.9, lamp(BEACON));
    b(k, 0, -1.2, 18.6, 1.4, 1, 1, lamp(LANDING));
  }
  // The helicopter: a cab, the boom, the rotor as a thin grey disc.
  b(5, 0, 0, 0, 2.4, 2.4, 6, 0x2b3a52);
  b(5, 0, 0.5, -6.5, 0.6, 0.6, 7, 0x2b3a52);
  b(5, 0, 1.9, 0, 11, 0.08, 11, 0x55585c);
  b(5, 0, 1.4, -9.8, 0.2, 2.2, 1.2, 0x2b3a52);
  b(5, 0, 1.3, 0, 0.5, 0.4, 0.5, lamp(BEACON));
  b(5, 0, -1.3, 2.6, 0.7, 0.6, 0.7, lamp(LANDING));
}
// A contrail, high over Jersey, catching the sun.
function trail() {
  line(-9000, 5200, -6000, 3000, 6400, -9000, 9, 0xf3ece2, 'box', 'white', 'crown');
  line(-9000, 5220, -6020, -14000, 5000, -4600, 24, 0xe7e1d8, 'box', 'white', 'crown');
}

export function river() {
  seed = 7121;
  disc();
  add('farDisc', C, -0.3, -3, 1, 1, 1, 0xffff00, 'white', 0, 0, 0, 'farland');
  shore();
  across();
  bridge(2350, 2460, 2850, 2960, 84, 0xb5a283, 0x5d5650);
  bridge(2700, 2000, 3250, 2380, 102, 0x7d8a90, 0x6a767c);
  bridge(3700, 950, 4350, 1250, 101, 0x7f8486, 0x6f7578);
  boats();
  aircraft();
  trail();
}
