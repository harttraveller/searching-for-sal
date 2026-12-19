import * as T from 'three';
import { stain, cutout, disc } from '../assets/miniatures.js';
import { loft, pipe } from '../assets/profiles.js';
// What is dropped on Hudson Street, at its true size, where such things
// collect: against the kerb and in the gutter, in the tree pits, at the
// shop doors, under the bench, at the foot of the mailbox. One instance
// to each small thing, all in one section seen only by an eye below
// 25 cm (the two small sizes, and 34 cm on the road), so from full height
// none of it is drawn, and from close by each is kept or dropped by its
// own size.
import { add, box, ring, group, line, shapes, pole, ball } from '../render.js';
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
  cell('matches', 0.91, (c, w, h) => {
    c.textAlign = 'center';
    c.font = 'bold 40px Georgia';
    c.fillText('NIGHT OWL', w / 2, h * 0.24, w * 0.88);
    c.font = 'bold 26px Helvetica';
    c.fillText('49 HUDSON ST.', w / 2, h * 0.83, w * 0.86);
    c.fillText('JAZZ · NIGHTLY', w / 2, h * 0.68, w * 0.86);
    for (const side of [-1, 1]) {
      c.beginPath();
      c.arc(w / 2 + side * 24, h * 0.42, 21, 0, 2 * PI);
      c.lineWidth = 6;
      c.stroke();
      c.beginPath();
      c.arc(w / 2 + side * 21, h * 0.42, 9, 0, 2 * PI);
      c.fill();
    }
  });
  cell('metro', 1.6, (c, w, h) => {
    c.font = 'bold italic 56px Helvetica';
    c.textAlign = 'center';
    c.fillText('MetroCard', w / 2, h * 0.55, w * 0.9);
    c.font = 'bold 16px Helvetica';
    c.fillText('INSERT THIS WAY ▼', w / 2, h * 0.72);
    c.fillText('VALID THRU 12/31/26', w / 2, h * 0.86);
  });
  printed(
    'lotto',
    'NEW YORK LOTTERY|TAKE 5 · EVENING|OCT 28 26 · $1.00|04 11 19 27 33',
    1.4,
    24,
    'Courier New, monospace',
  );
  written('crustBag', 'luca', "Luca's — 47 Hudson", 3, 40);
}

export function capBody(x, y, z, col, upside = false) {
  // Fold 21 flutes into the skirt, fading them out at the shoulder.
  if (!shapes.crown21) {
    loft(
      'crown21',
      [
        [0, 0],
        [0, 11.7],
        [0.3, 12.6],
        [1.1, 13.1],
        [5.9, 14],
        [6, 14],
        [6, 13.5],
        [1.2, 12.55],
        [0.53, 12],
        [0.53, 0],
      ],
      84,
    );
    const mesh = shapes.crown21,
      p = mesh.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const f = 1 + (0.052 * Math.sin((i * Math.PI) / 2) * p.getY(i)) / 6;
      p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f);
    }
    mesh.computeVertexNormals();
  }
  add('crown21', x, upside ? y : y + 0.006, z, 0.001, 0.001, 0.001, col, 'white', upside ? 0 : PI, 0, 0, 'metal');
  if (upside) ring(x, y + 0.0009, z, 0.0109, 0.00039, 0xe8e4d1, PI / 2);
}
export function cap(x, z, key, col, yaw = 0, upside = false, y = groundAt(x, z)) {
  capBody(x, y, z, col, upside);
  if (upside) {
    add('pole', x, y + 0.00072, z, 0.0236, 0.0003, 0.0236, 0xd9d1bf, 'white', 0, 0, 0, 'lit');
  } else tag(key, x, y + 0.006225, z, 0.021, yaw);
}
export function ringPull(x, z, yaw = 0, y = groundAt(x, z)) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      const shape = cutout(
        'popTab',
        [
          [-6, -2],
          [-4, -5],
          [9, -5],
          [12, -3],
          [12, 3],
          [9, 5],
          [-4, 5],
          [-6, 2],
        ],
        0.55,
        [
          [0, 0, 3.6],
          [8, 0, 2.65],
        ],
      );
      add(shape, 0, 0.45, 0, 1, 1, 1, 0xbec3c5, 'white', 0, 0, 0, 'metal');
      ring(0, 1, 0, 3.85, 0.33, 0x979b9c, PI / 2, 0, 'metal');
      box(5, 0.33, 0, 4, 0.6, 3, 0x939798);
      pole(5, 1, 0, 1.4, 0.9, 0x92999a, 'white', 'metal');
      pole(5, 1.5, 0, 1, 0.17, 0xd3d9da, 'white', 'metal');
    },
    0.001,
  );
}
export function butt(x, z, yaw = 0, burnt = 0.012, y = groundAt(x, z)) {
  const c = cos(yaw),
    s = sin(yaw);
  add('pole', x, y + 0.0039, z, 0.0078, 0.021, 0.0078, 0xd09a58, 'white', 0, yaw, PI / 2, 'lit');
  if (burnt > 0) {
    const m = 0.0105 + burnt / 2;
    add('pole', x + c * m, y + 0.0038, z - s * m, 0.0076, burnt, 0.0076, 0xe9e4da, 'white', 0, yaw, PI / 2, 'lit');
    const t = m + burnt / 2;
    group(x + c * t, y + 0.0038, z - s * t, yaw, () => {
      ring(-burnt + 0.0008, 0, 0, 0.00378, 0.00015, 0xbfa360, 0, PI / 2);
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6;
        add(
          'pebble',
          0.0014 + 0.0008 * cos(5 * a),
          0.0026 * cos(a),
          0.0026 * sin(a),
          0.0029,
          0.002,
          0.002,
          [0x655d54, 0xb4aaa0, 0x514c49, 0x393633][i % 4],
          'white',
          a,
        );
      }
    });
    add(
      'pole',
      x + c * (m + burnt / 2 + 0.001),
      y + 0.0037,
      z - s * (m + burnt / 2 + 0.001),
      0.0072,
      0.002,
      0.0072,
      0x3c3835,
      'white',
      0,
      yaw,
      PI / 2,
      'lit',
    );
  }
}
export function gum(x, z, r, col = 0x9b958c, y = groundAt(x, z)) {
  stain(x, y, z, r, r * 0.87, col, x * 31, 'lit', 0.00084);
}
export function matches(x, z, yaw = 0, y = groundAt(x, z)) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      box(0, 0.3, 0, 38, 0.6, 47, 0x17263a);
      for (let i = -4; i <= 4; i++) {
        box(i * 3.8, 1.93, 3, 3.4, 2.6, 38, 0xdecb99);
        ball(i * 3.8, 2.2, -16, 3.5, 3.6, 5, 0x893a25);
      }
      box(0, 2.45, -22.85, 38, 4.6, 1.2, 0x17263a);
      box(0, 4.5, -3, 38, 0.65, 40, 0xdcc492);
      box(0, 2.35, 23, 38, 4, 1, 0x17263a);
      box(0, 5, 19, 38, 0.65, 9, 0x17263a);
      box(0, 5.45, 19, 8, 0.34, 0.8, 0xb4a79c);
      tag('matches', 0, 4.92, -4, 32);
    },
    0.001,
  );
}
export function metro(x, z, yaw = 0, y = groundAt(x, z)) {
  const card = cutout(
    'metroClipped',
    [
      [-42.8, -25],
      [-41, -27],
      [41, -27],
      [42.8, -25],
      [42.8, 25],
      [41, 27],
      [-36, 27],
      [-42.8, 21],
    ],
    0.45,
  );
  add(card, x, y, z, 0.001, 0.001, 0.001, 0xf3c21a, 'white', 0, yaw);
  tag('metro', x, y + 0.00057, z, 0.08, yaw);
}
export function lotto(x, z, yaw = 0, y = groundAt(x, z)) {
  box(x, y + 0.00009, z, 0.026, 0.00018, 0.019, 0xefe9da, 'white', yaw);
  tag('lotto', x, y + 0.00025, z, 0.024, yaw);
}
export function earring(x, z, y = groundAt(x, z)) {
  shapes.hoopCatch ??= new T.TorusGeometry(7, 0.84, 9, 36, 5.42);
  group(
    x,
    y,
    z,
    x * 7,
    () => {
      add('hoopCatch', 0, 0.91, 0, 1, 1, 1, 0xd8b054, 'white', PI / 2, 0, 0, 'metal');
      line(7, 0.91, 0, 5.3, 0.91, 4, 0.29, 0xe5ca82, 'pole', 'white', 'metal');
      ring(4.65, 0.91, 5.2, 0.81, 0.29, 0xb78530, 0, 0.45, 'metal');
      ball(-7, 1.5, 0, 3.2, 3.2, 3.2, 0xf1e6d8, 'white', 'porcelain');
    },
    0.001,
  );
}
export function button(x, z, col = 0x6b4a2e, y = groundAt(x, z)) {
  const button = cutout('fourEye', disc(7.45), 1.63, [
    [-1.9, -1.9, 0.84],
    [-1.9, 1.9, 0.84],
    [1.9, -1.9, 0.84],
    [1.9, 1.9, 0.84],
  ]);
  add(button, x, y, z, 0.001, 0.001, 0.001, col);
  ring(x, y + 0.00158, z, 0.00658, 0.00088, col, PI / 2);
  ring(x, y + 0.00164, z, 0.00518, 0.00014, col, PI / 2);
}
export function hairTie(x, z, col = 0x1b1a1d, y = groundAt(x, z)) {
  ring(x, y + 0.00144, z, 0.011, 0.00143, col, PI / 2, 0, 'lit');
  const wrap = pipe(
    'silkElastic',
    Array.from({ length: 577 }, (_, i) => {
      const a = (PI * i) / 288,
        b = 72 * a,
        r = 11 + 1.36 * cos(b);
      return [r * cos(a), 1.36 * sin(b), r * sin(a)];
    }),
    0.17,
    576,
    4,
  );
  add(wrap, x, y + 0.00144, z, 0.001, 0.001, 0.001, col, 'white', 0, 0, 0, 'lit');
  add('pole', x + 0.011, y + 0.00144, z, 0.00322, 0.004, 0.00322, 0x9b876b, 'white', PI / 2, 0, 0, 'metal');
}
export function glass(r, x, z, n, spread, y = groundAt(x, z)) {
  for (let i = 0; i < n; i++) {
    const d = r(0.0008, 0.005);
    add('pebble', x + r(-spread, spread), y + d * 0.3, z + r(-spread, spread), d, d * 0.5, d * 0.8, [0x3f7a3a, 0x7a4a1c, 0xb9c7c0, 0x2e5a30][i % 4], 'white', r(0, 3), r(0, 3), 0, 'glass');
  }
}
export function token(x, z, yaw = 0, y = groundAt(x, z)) {
  add('subwayToken', x, y + 0.00013, z, 0.682, 0.682, 1, 0xa67741, 'white', -PI * 0.5, yaw, 0, 'metal');
  add('plane', x, y + 0.00176, z, 0.0152, 0.0152, 1, 0xffffff, 'tokenPress', -PI / 2, yaw, 0, 'sign');
}
export function pistachio(x, z, yaw = 0, y = groundAt(x, z)) {
  const shell = loft(
    'nutShell',
    [
      [0, 0],
      [0.2, 3, 2],
      [1, 6, 3.8],
      [3.6, 9, 5.5],
      [5.5, 9.5, 5.9],
      [5.9, 9.3, 5.8],
      [5.9, 8.9, 5.3],
      [3.4, 8, 4.5],
      [2, 6, 3],
      [1, 2, 1],
      [1, 0],
    ],
    20,
  );
  for (const k of [-1, 1]) {
    const u = x + k * 0.0066 * sin(yaw),
      v = z + k * 0.0066 * cos(yaw);
    add(shell, u, y, v, 0.001, 0.001, 0.001, k > 0 ? 0xdfcc9c : 0xe4d7b2, 'white', 0, yaw + 0.08 * k);
    add(
      'ball',
      u - 0.005 * cos(yaw),
      y + 0.0022,
      v + 0.005 * sin(yaw),
      0.006,
      0.001,
      0.003,
      0xa68658,
      'white',
      0,
      yaw,
      0.3,
    );
  }
}
export function tooth(x, z, yaw = 0, y = groundAt(x, z)) {
  const enamel = loft(
    'milkTooth',
    [
      [-6, 0],
      [-5.8, 0.35, 0.38, 0.72],
      [-3, 1, 1.1, 0.38],
      [1, 1.66, 1.6],
      [2, 1.94, 1.82],
      [4.8, 2.16, 2.81],
      [6, 1.45, 2.78],
      [6.2, 0],
    ],
    16,
  );
  add(enamel, x, y + 0.002, z, 0.001, 0.001, 0.001, 0xe8dfc8, 'white', 0, yaw, PI / 2);
}
export function feather(x, z, yaw = 0, y = groundAt(x, z)) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      const stem = pipe(
        'pigeonQuill',
        [
          [0, 0.5, -36],
          [-1, 0.8, -10],
          [0, 0.66, 12],
          [3, 0.5, 31],
        ],
        0.44,
      );
      add(stem, 0, 0, 0, 1, 1, 1, 0xe8e6e2);
      const vane = loft(
        'covertBarb',
        [
          [-0.5, 0.13, 0.11],
          [-0.2, 1, 0.24],
          [0.25, 0.83, 0.19],
          [0.5, 0],
        ],
        6,
      );
      for (let i = 0; i < 47; i++) {
        const t = i / 47,
          v = -25 + 54 * t,
          u = -1 + 0.003 * (v + 9) ** 2;
        for (const k of [-1, 1]) {
          const w = (k === 1 ? 6 : 8) * Math.sin(PI * (0.06 + t * 0.94)) ** 0.55;
          const dx = w * k * (i % 17 === 3 ? 0.55 : 1),
            dz = w * (1.12 + 0.16 * sin(i * 1.4));
          add(
            vane,
            u + dx / 2,
            0.67,
            v + dz / 2,
            1,
            Math.hypot(dx, dz),
            1,
            i > 37 ? 0x585b60 : k === 1 ? 0xaeb2b4 : 0x83868b,
            'white',
            PI / 2,
            Math.atan2(dx, dz),
          );
        }
      }
    },
    0.001,
  );
}
export function crumbs(r, x, z, n, spread, y = groundAt(x, z)) {
  for (let i = 0; i < n; i++) {
    const d = r(0.001, 0.0045);
    add('ball', x + r(-spread, spread), y + d * 0.3, z + r(-spread * 0.4, spread * 0.4), d, d * 0.7, d * 0.9, [0xbfb6a6, 0xa89f90, 0xd1c8b8][i % 3], 'white', r(0, 3), r(0, 3), 0, 'lit');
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
}
