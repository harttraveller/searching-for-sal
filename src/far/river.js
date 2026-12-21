import * as T from 'three';
import { add, shapes, line, pi } from '../render.js';
import { C, bulkhead, jersey } from './plan.js';

// The ground and the river under the whole city, the park
// along the Manhattan shore, the Jersey shore across the water with its own
// skyline, the bridges over the East River, and the aircraft. (No boats: the
// water cannot be seen from anywhere a visitor stands.)
//
// The ground is one disc of 72 rings by 56 cells centred on the block, out to
// 14 km, in mode 'farland' (gpu/horizon.js): the shader paints the streets of
// far/plan.js, the yards, the park, the Jersey side and the river with its
// glitter, so the edge of the built city never opens onto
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
    segments = 56;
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

function shore() {
  // The park between West Street and the water: trees in a long line, a
  // path lit at night, and the bulkhead rail.
  for (let z = -2400; z < 1800; z += between(9, 15)) {
    const x = bulkhead + between(4, 17),
      s = between(5, 8);
    crown(x, z, 0.45, 0.45, -0.3, s * 0.45, 0x3d3128);
    add('farBall', x, -0.3 + s * 0.85, z, s * 0.95, s * 0.8, s * 0.95, pick([0x6c7a3c, 0x8a8434, 0xa8782e, 0x5a6a34, 0x9a5a26]), 'white', 0, 0, 0, 'crown');
  }
  crown(bulkhead + 0.5, 0, 1, 4800, -0.3, 1.4, 0x6a645c);
}

// Three glass towers on West Street between Perry and Charles.
export function glassTowers() {
  // A different glass tint per tower also changes the lamp selection
  // threshold in the curtain wall shader.
  for (const [z, c, offset] of [
    [-12, 0x8a959c, -2],
    [7, 0x81959f, 2],
    [-35, 0x969da1, 0],
  ]) {
    const h = 52.3,
      x = C - 306;
    body(x, z, 16, 14, -0.3, h + 0.3, c, 'curtainwall');
    crown(x, z, 16.4, 14.4, h, 0.6, 0xd9dcd8);
    crown(x + offset, z, 6, 5, h + 0.6, 3, 0x9a9c98);
    crown(x + offset, z, 6.276, 5.322, h + 3.6, 0.344, 0x636b70);
    for (const side of [-1, 1]) {
      for (const d of [-1, 1]) crown(x + 7.872 * side, z + d * 6.917, 0.365, 0.339, 0, h, 0xb9c5c9);
      crown(x - 4 * side, z + 4.218, 2.4, 1.629, h + 0.6, 1.184, 0x777f83);
    }
  }
}

// The Jersey side: Hoboken's low brick rows to the north-west, the towers
// of Newport straight across, Exchange Place and its tall tower to the
// south-west. Masses only; the windows are the shader's.
function across() {
  const brick = [0x9c5943, 0xa8705a, 0x8e5341, 0x96725d, 0xb68876];
  const glass = [0x828c94, 0x8e959a, 0x6e767c, 0x9aa0a2];
  for (let z = -3400; z < 3400; z += between(55, 85)) {
    const shore = jersey(z);
    // Low Hoboken and Newport across from the block; the towers of Jersey
    // City only to the south-west.
    const towers = z > 1100 && z < 2600 ? 0.5 : 0;
    for (let k = 0; k < 6; k++) {
      const x = shore - 18 - k * between(60, 80);
      const tall = r() < towers * (k < 4 ? 1 : 0.5);
      const glassy = tall && r() < 0.7;
      const w = between(30, 60),
        d = between(30, 55);
      const h = tall ? between(60, 160) : between(9, 18) + (z > 900 ? 8 : 0);
      body(x, z + between(-10, 10), w, d, -0.3, h, glassy ? pick(glass) : pick(brick), glassy ? 'curtainwall' : 'tenement');
      if (tall && r() < 0.6) crown(x, z, w * 0.5, d * 0.5, h, 4, lamp(BEACON));
    }
  }
  // The tallest tower of the Jersey City cluster.
  body(-1780, 1720, 50, 50, -0.3, 238, 0x8e979e, 'curtainwall');
  crown(-1780, 1720, 26, 26, 238, 8, 0x6d7780);
  crown(-1780, 1720, 2, 2, 246, 2, lamp(BEACON));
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

const at = (k) => 4100 + 200 * k;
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
export function river() {
  seed = 7121;
  disc();
  shapes.farBall ??= new T.IcosahedronGeometry(0.5, 0);
  add('farDisc', C, -0.3, -3, 1, 1, 1, 0xffff00, 'white', 0, 0, 0, 'farland');
  shore();
  across();
  bridge(2350, 2460, 2850, 2960, 84, 0xb5a283, 0x5d5650);
  bridge(2700, 2000, 3250, 2380, 102, 0x7d8a90, 0x6a767c);
  bridge(3700, 950, 4350, 1250, 101, 0x7f8486, 0x6f7578);
  aircraft();
}
