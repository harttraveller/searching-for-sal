// What is dropped on Hudson Street, at its true size, where such things
// collect: against the kerb and in the gutter, in the tree pits, at the
// shop doors, under the bench, at the foot of the mailbox. One instance
// to each small thing, all in one section seen only by an eye below
// 25 cm (the two small sizes, and 34 cm on the road), so from full height
// none of it is drawn, and from close by each is kept or dropped by its
// own size.
import { add, box, ring, section } from '../render.js';
import { gardenHeight } from '../garden-height.js';
import { cell, printed, written, tag } from './print.js';

const { sin, cos, PI } = Math;
export function variation(seed) {
  let s = seed >>> 0;
  return (a = 0, b = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return a + ((b - a) * s) / 4294967296;
  };
}
// The height of the ground a thing lies on.
export function groundAt(x, z) {
  if (x > 1.665 && x < 9.635) return x < 1.895 || x > 9.405 ? -0.1175 : -0.12;
  if ((x > 1.5 && x <= 1.665) || (x >= 9.635 && x < 9.8)) return 0.002;
  return gardenHeight(x, z) ?? 0;
}
// One ratio of tube to radius for every small ring, so they share a shape.
const hoop = (x, y, z, r, c, rx = PI / 2, ry = 0, mode = 'metal') => ring(x, y, z, r, r * 0.13, c, rx, ry, mode);

export function findPrints() {
  printed('capYuengling', 'YUENGLING|·|SINCE 1829', 1, 40);
  printed('capModelo', 'MODELO', 1, 52);
  printed('capPresidente', 'Presidente', 1, 44, 'Georgia, serif', 'bold italic');
  printed('capBrooklyn', 'BROOKLYN|LAGER', 1, 44);
  printed('capJarritos', 'Jarritos', 1, 50, 'Georgia, serif', 'bold italic');
  printed('matches', 'THE NIGHT OWL|49 HUDSON ST.|JAZZ · NIGHTLY 9 PM', 0.8, 26);
  printed('metro', 'MetroCard|INSERT THIS WAY ▼ THIS SIDE FACING YOU|VALID THRU 12/31/26 · NOT FOR RESALE', 1.6, 26);
  printed('lotto', 'NEW YORK LOTTERY|TAKE 5 · EVENING|OCT 28 26 · $1.00|04 11 19 27 33', 1.4, 24, 'Courier New, monospace');
  written('crustBag', 'luca', "Luca's — 47 Hudson", 3, 40);
}

function capBody(x, y, z, col) {
  add('pole', x, y + 0.003, z, 0.0262, 0.006, 0.0262, col, 'white', 0, 0, 0, 'metal');
}
export function cap(x, z, key, col, yaw = 0, upside = false, y = groundAt(x, z)) {
  capBody(x, y, z, col);
  if (upside) {
    add('pole', x, y + 0.0061, z, 0.0236, 0.0003, 0.0236, 0xd9d1bf, 'white', 0, 0, 0, 'lit');
  } else tag(key, x, y + 0.00615, z, 0.021, yaw);
}
export function ringPull(x, z, yaw = 0, y = groundAt(x, z)) {
  hoop(x, y + 0.0007, z, 0.0055, 0xb9bcbe, PI / 2, 0, 'alloy');
  const c = cos(yaw),
    s = sin(yaw);
  add('box', x + c * 0.009, y + 0.0004, z - s * 0.009, 0.011, 0.0005, 0.0085, 0xc3c5c6, 'white', 0, yaw, 0, 'alloy');
}
export function butt(x, z, yaw = 0, burnt = 0.012, y = groundAt(x, z)) {
  const c = cos(yaw),
    s = sin(yaw);
  add('pole', x, y + 0.0039, z, 0.0078, 0.021, 0.0078, 0xd09a58, 'white', 0, yaw, PI / 2, 'lit');
  if (burnt > 0) {
    const m = 0.0105 + burnt / 2;
    add('pole', x + c * m, y + 0.0038, z - s * m, 0.0076, burnt, 0.0076, 0xe9e4da, 'white', 0, yaw, PI / 2, 'lit');
    add('pole', x + c * (m + burnt / 2 + 0.001), y + 0.0037, z - s * (m + burnt / 2 + 0.001), 0.0072, 0.002, 0.0072, 0x3c3835, 'white', 0, yaw, PI / 2, 'lit');
  }
}
export function gum(x, z, r, col = 0x9b958c, y = groundAt(x, z)) {
  add('pole', x, y + 0.0004, z, 2 * r, 0.0008, 2 * r * 0.92, col, 'white', 0, x * 31, 0, 'lit');
}
export function matches(x, z, yaw = 0, y = groundAt(x, z)) {
  box(x, y + 0.0025, z, 0.038, 0.005, 0.047, 0x1d2a3c, 'white', yaw);
  tag('matches', x, y + 0.0051, z, 0.034, yaw);
}
export function metro(x, z, yaw = 0, y = groundAt(x, z)) {
  box(x, y + 0.0002, z, 0.0856, 0.0004, 0.054, 0xf3c21a, 'white', yaw);
  tag('metro', x, y + 0.00045, z, 0.08, yaw);
}
export function lotto(x, z, yaw = 0, y = groundAt(x, z)) {
  box(x, y + 0.0009, z, 0.026, 0.0018, 0.019, 0xefe9da, 'white', yaw, 0.08, -0.05);
  tag('lotto', x, y + 0.0019, z, 0.024, yaw, -PI / 2 + 0.08, -0.05);
}
export function earring(x, z, y = groundAt(x, z)) {
  hoop(x, y + 0.0009, z, 0.007, 0xd8b054, PI / 2 - 0.15, x * 7);
  add('ball', x + 0.007, y + 0.0016, z, 0.0032, 0.0032, 0.0032, 0xf1e6d8, 'white', 0, 0, 0, 'porcelain');
}
export function button(x, z, col = 0x6b4a2e, y = groundAt(x, z)) {
  add('pole', x, y + 0.0012, z, 0.015, 0.0024, 0.015, col, 'white', 0, 0, 0, 'lit');
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
    add('pole', x + a * 0.0019, y + 0.00245, z + b * 0.0019, 0.0013, 0.0001, 0.0013, 0x1e1612, 'white', 0, 0, 0, 'porcelain');
}
export function hairTie(x, z, col = 0x1b1a1d, y = groundAt(x, z)) {
  hoop(x, y + 0.0015, z, 0.011, col, PI / 2 + 0.1, 0, 'lit');
}
export function glass(r, x, z, n, spread, y = groundAt(x, z)) {
  for (let i = 0; i < n; i++) {
    const d = r(0.0008, 0.005);
    add('pebble', x + r(-spread, spread), y + d * 0.3, z + r(-spread, spread), d, d * 0.5, d * 0.8, [0x3f7a3a, 0x7a4a1c, 0xb9c7c0, 0x2e5a30][i % 4], 'white', r(0, 3), r(0, 3), 0, 'dew');
  }
}
export function token(x, z, yaw = 0, y = groundAt(x, z)) {
  add('subwayToken', x, y + 0.00013, z, 0.682, 0.682, 1, 0xa67741, 'white', -PI * 0.5, yaw, 0, 'metal');
  add('plane', x, y + 0.00176, z, 0.0152, 0.0152, 1, 0xffffff, 'tokenPress', -PI / 2, yaw, 0, 'sign');
}
export function pistachio(x, z, yaw = 0, y = groundAt(x, z)) {
  const c = cos(yaw),
    s = sin(yaw);
  for (const k of [-1, 1])
    add('ball', x + k * 0.006 * s, y + 0.0028, z + k * 0.006 * c, 0.019, 0.0055, 0.012, 0xd9c79c, 'white', k * 0.5, yaw, 0, 'lit');
}
export function tooth(x, z, yaw = 0, y = groundAt(x, z)) {
  add('twig', x, y + 0.0022, z, 0.0045, 0.012, 0.004, 0xe8dfc8, 'white', 0, yaw, PI / 2 - 0.12, 'porcelain');
}
export function feather(x, z, yaw = 0, y = groundAt(x, z)) {
  const c = cos(yaw),
    s = sin(yaw);
  add('seed', x, y + 0.0012, z, 0.014, 0.0009, 0.058, 0x8d8e94, 'white', 0.05, yaw, 0.08, 'petal');
  add('seed', x + 0.004 * c, y + 0.0014, z - 0.004 * s, 0.009, 0.0007, 0.03, 0xc9ccd2, 'white', 0.06, yaw + 0.1, 0.1, 'petal');
  add('pole', x, y + 0.0016, z, 0.0009, 0.072, 0.0009, 0xe8e6e2, 'white', PI / 2, yaw, 0, 'petal');
}
export function crumbs(r, x, z, n, spread, y = groundAt(x, z)) {
  for (let i = 0; i < n; i++) {
    const d = r(0.001, 0.0045);
    add('pebble', x + r(-spread, spread), y + d * 0.3, z + r(-spread * 0.4, spread * 0.4), d, d * 0.7, d * 0.9, [0xbfb6a6, 0xa89f90, 0xd1c8b8][i % 3], 'white', r(0, 3), r(0, 3), 0, 'lit');
  }
}

const brands = [
  ['capYuengling', 0xc9a24a],
  ['capModelo', 0xd6c48a],
  ['capPresidente', 0x2d6a3e],
  ['capBrooklyn', 0xbd3b2a],
  ['capJarritos', 0xe0e0dc],
];
// A handful of what collects at one spot.
function cluster(r, x, z, kinds, spread = 0.12) {
  for (const k of kinds) {
    const u = x + r(-spread, spread),
      v = z + r(-spread, spread),
      a = r(0, 2 * PI);
    if (k === 'cap') {
      const [key, col] = brands[Math.floor(r(0, 5))];
      cap(u, v, key, col, a, r() < 0.25);
    } else if (k === 'pull') ringPull(u, v, a);
    else if (k === 'butt') butt(u, v, a, r() < 0.3 ? 0 : r(0.004, 0.02));
    else if (k === 'gum') gum(u, v, r(0.006, 0.012), [0x9b958c, 0x3a3633, 0xc9c1b4, 0x6f6a64][Math.floor(r(0, 4))]);
    else if (k === 'glass') glass(r, u, v, 9, 0.03);
    else if (k === 'crumbs') crumbs(r, u, v, 12, 0.05);
    else if (k === 'pistachio') pistachio(u, v, a);
    else if (k === 'button') button(u, v);
    else if (k === 'tie') hairTie(u, v, r() < 0.5 ? 0x1b1a1d : 0xc96a8a);
  }
}
export function finds() {
  section(0, true, 'below', () => {
    const r = variation(44045);
    // Round the start of the walk, in front of 44.
    cluster(r, 1.42, 8.3, ['cap', 'butt', 'butt', 'gum', 'glass']);
    cluster(r, 1.44, 9.6, ['pull', 'butt', 'pistachio', 'gum']);
    cluster(r, 1.4, 10.6, ['butt', 'gum', 'crumbs']);
    cluster(r, -0.6, 9.2, ['gum', 'gum', 'butt']);
    cluster(r, -3.9, 9.8, ['crumbs', 'butt', 'tie']);
    cluster(r, -3.88, 12.6, ['gum', 'button', 'crumbs']);
    matches(-3.78, 11.4, 0.4);
    token(-3.7, 13.2, 0.7);
    metro(-2.2, 8.0, 2.6);
    earring(1.79, 6.55);
    lotto(0.82, 11.95, 0.9);
    feather(1.3, 12.9, 1.1);
    cap(0.76, 12.75, 'capModelo', 0xd6c48a, 0, true);
    butt(1.2, 11.75, 2.2, 0);
    // The gutter in front of 44 and 45.
    cluster(r, 1.75, 11.2, ['cap', 'butt', 'glass']);
    cluster(r, 1.76, 7.4, ['butt', 'pull', 'glass']);
    cluster(r, 9.5, 8.6, ['cap', 'butt', 'butt']);
    cluster(r, 9.85, 12.0, ['gum', 'butt', 'pistachio']);
    // The foot of the mailbox at 45.
    cluster(r, 10.38, 14.05, ['butt', 'gum', 'cap', 'crumbs'], 0.3);
    lotto(10.1, 13.7, 2.1);
    // Under the bench at Lenox Books.
    cluster(r, 0.78, -16.35, ['pistachio', 'pistachio', 'butt', 'tie', 'cap'], 0.35);
    tooth(0.9, -16.6, 0.8);
    // And all down the block, every couple of metres, by the kerb and by
    // the frontages, so that wherever a small visitor stands there is
    // something within reach.
    const kinds = ['cap', 'butt', 'gum', 'pull', 'glass', 'crumbs', 'pistachio', 'button', 'tie'];
    for (let z = -22; z < 16.5; z += r(1.8, 2.8))
      for (const x of [1.4, -3.85, 9.88, 15.2, 1.76, 9.52]) {
        if (Math.abs(z - 9.5) < 4 && x < 5) continue;
        const n = 1 + Math.floor(r(0, 3));
        cluster(r, x + r(-0.05, 0.05), z, Array.from({ length: n }, () => kinds[Math.floor(r(0, kinds.length))]), 0.1);
      }
  });
}
