import { thimbleCase } from '../assets/minuscule.js';
import { vessel } from '../assets/miniatures.js';
// 46 Hudson, 4th floor (Fern Dalton's loft): two pots by the plant stand.
//
// 7 cm, the saucer: the Pneumatic's boiler under 48 wants soft water, and
// the short lease draws it from the saucer under Fern's big fern after
// she waters, by leave given long ago. A ladder of two matches and a
// bodkin stands against the saucer's rim; a thimble on a wire bail hangs
// from a pin over the water on a thread; the rota is propped by it.
//
// 8 mm, under the pot on feet: Fern stands her rosemary on three clay
// feet to drain. Under it, in the damp, white root tips have come out of
// the drain hole and turned along the floor, water beads on the clay, and
// a woodlouse is grazing the film of algae on the underside.
// Loft frame of floor 4. The plant stand is on the west wall at
// (-4.45, -1.93).
import { add, animateParts, ball, box, group, line, pi, pole, ring, solid } from '../render.js';
import { mover } from '../works.js';
import { write } from '../handwriting.js';
import { cell, slip, thread, found, seeded } from './kit-44-46.js';
import { egg } from '../eggs/kit.js';

const clay = 0xb8623e,
  leaf = 0x3e5a32;
cell('f46rota', 1.1, (c, w) =>
  write(c, 'WATER  46 – 4, the fern|Tue & Sat, after she waters.|One thimble a bay.|Boiler first.|Oct 24   6   Dunne|Oct 27   6   Dunne', 10, 32, { who: 't dunne pressman', px: 22, leading: 32, width: w - 14 }),
);

function fronds(x, y, z, n, r, seed) {
  const g = seeded(seed);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 2 * pi + g(),
      len = r * (0.6 + 0.4 * g());
    const point = (u) => [x + Math.cos(a) * len * u, y + len * 0.7 * Math.sin(pi * u * 0.8), z + Math.sin(a) * len * u];
    for (let j = 0; j < 10; j++) {
      const u = (j + 1) / 10;
      line(...point(j / 10), ...point(u), 0.0024 - 0.0014 * u, leaf, 'twig');
      if (j === 0) continue;
      const [px, py, pz] = point(u);
      for (const side of [-1, 1]) {
        const d = len * (0.17 - 0.13 * u),
          angle = a + side * 1.15;
        add(
          'ball',
          px + Math.cos(angle) * d * 0.42,
          py + 0.08 * d,
          pz + Math.sin(angle) * d * 0.42,
          d,
          0.003,
          d * 0.41,
          j % 2 ? leaf : 0x4a6a3a,
          'white',
          0,
          -angle,
          0.17,
          'leaf',
        );
      }
    }
  }
}
function saucer() {
  const x = -4.32,
    z = -2.78,
    R = 0.17,
    rim = 0.028;
  pole(x, 0.004, z, R, 0.008, clay);
  ring(x, rim - 0.004, z, R, 0.006, 0xa85a38, pi / 2, 0);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * 2 * pi;
    box(
      x + Math.cos(a) * (R - 0.003),
      rim / 2,
      z + Math.sin(a) * (R - 0.003),
      0.06,
      rim,
      0.006,
      clay,
      'white',
      -a + pi / 2,
    );
  }
  // The water standing in it, and the pot.
  pole(x, 0.012, z, R - 0.008, 0.002, 0x5a6a62, 'white', 'dew');
  vessel(x, 0.01, z, 0.125, 0.25, clay);
  solid(x, 0.13, z, 0.3, 0.26, 0.3);
  pole(x, 0.245, z, 0.109, 0.012, 0x3a2a1e, 'humus');
  fronds(x, 0.25, z, 14, 0.34, 46);
  // The ladder, against the rim on the room side.
  const lx = x + R + 0.012;
  for (const s of [-1, 1])
    line(
      lx + 0.012,
      0,
      z + s * 0.007,
      lx - 0.002,
      rim + 0.004,
      z + s * 0.007,
      0.0011,
      0xd9b888,
      'pole',
      'white',
      'petal',
    );
  for (let k = 1; k < 4; k++)
    line(
      lx + 0.012 - k * 0.0035,
      k * 0.0072,
      z - 0.007,
      lx + 0.012 - k * 0.0035,
      k * 0.0072,
      z + 0.007,
      0.0006,
      0xc7c9c9,
      'pole',
      'white',
      'alloy',
    );
  // The pin stuck in the pot's rim and the thimble on its thread.
  const tx = x + R - 0.03;
  line(x + 0.122, 0.25, z, tx, 0.255, z, 0.0004, 0xc7c9c9, 'pole', 'white', 'alloy');
  mover(
    tx,
    0.255,
    z,
    (m, s) => m.makeTranslation(0, -0.018 * Math.sin(pi * s), 0),
    {
      title: ['Dip the thimble', 'Dip the thimble'],
      sound: 'glass',
      kind: 'thing',
      time: 1.8,
      reach: 1.4,
      then: () =>
        egg('46-4-saucer', 'Soft water', 'Dipped the short lease’s thimble in the saucer under Fern Dalton’s fern.'),
    },
    () => {
      thread(tx, 0.255, z, tx, 0.034, z, 0xc8c0b0, 0.00025);
      line(tx - 0.007, 0.034, z, tx, 0.04, z, 0.0004, 0x8a8a86, 'pole', 'white', 'alloy');
      line(tx + 0.007, 0.034, z, tx, 0.04, z, 0.0004, 0x8a8a86, 'pole', 'white', 'alloy');
      thimbleCase(tx, 0.016, z, 0xc9c6bc);
      ring(tx, 0.034, z, 0.0081, 0.0009, 0xb9b6ac, pi / 2, 0, 'alloy');
    },
  );
  // The rota, propped against the ladder's foot.
  slip('f46rota', lx + 0.03, 0.02, z + 0.03, 0.04, 0xe8dec6, pi / 2 - 0.5, -0.25);
}
function feet() {
  const x = -4.3,
    z = -3.32,
    lift = 0.017,
    R = 0.095;
  const g = seeded(91);
  // Three clay feet.
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * 2 * pi + 0.4;
    box(x + Math.cos(a) * 0.06, lift / 2, z + Math.sin(a) * 0.06, 0.026, lift, 0.016, clay, 'white', -a);
  }
  // The pot on them, its foot ring, the hole, the roots.
  vessel(x, lift, z, R, 0.2, clay);
  solid(x, lift + 0.1, z, 0.17, 0.2, 0.17);
  pole(x, lift + 0.001, z, R * 0.62, 0.002, 0x5a6a42, 'white', 'petal');
  pole(x, lift, z, 0.009, 0.0008, 0x120c08, 'white', 'petal');
  for (let k = 0; k < 5; k++) {
    const a = k * 1.3,
      ex = x + Math.cos(a) * 0.04,
      ez = z + Math.sin(a) * 0.04;
    line(
      x + 0.003 * Math.cos(a),
      lift - 0.001,
      z + 0.003 * Math.sin(a),
      x + Math.cos(a) * 0.012,
      0.002,
      z + Math.sin(a) * 0.012,
      0.0006,
      0xeee8d6,
      'pole',
      'white',
      'petal',
    );
    line(
      x + Math.cos(a) * 0.012,
      0.002,
      z + Math.sin(a) * 0.012,
      ex,
      0.0008,
      ez,
      0.0005,
      0xeee8d6,
      'pole',
      'white',
      'petal',
    );
    ball(ex, 0.0008, ez, 0.0014, 0.0012, 0.0014, 0xf8f4e8, 'white', 'petal');
  }
  for (let k = 0; k < 24; k++) {
    const a = g() * 2 * pi,
      d = 0.02 + 0.06 * g();
    ball(x + Math.cos(a) * d, lift - 0.0005, z + Math.sin(a) * d, 0.0018, 0.0016, 0.0018, 0xd6e2e6, 'white', 'dew');
  }
  for (let k = 0; k < 12; k++)
    add(
      'pebble',
      x - 0.05 + 0.1 * g(),
      0.0006,
      z - 0.05 + 0.1 * g(),
      0.002,
      0.0012,
      0.0018,
      0x3a2a1e,
      'white',
      0,
      g() * 3,
      0,
      'petal',
    );
  pole(x, lift + 0.188, z, R * 0.865, 0.012, 0x3a2a1e, 'humus');
  for (let k = 0; k < 9; k++) {
    const h = 0.18 + 0.097 * g(),
      a = k * 2.4;
    const point = (u) => [
      x + (0.019 + 0.055 * u) * Math.cos(a),
      lift + 0.19 + u * h,
      z + (0.019 + 0.055 * u) * Math.sin(a),
    ];
    line(...point(0), ...point(1), 0.0026, 0x685431, 'twig');
    for (let i = 0; i < 10; i++) {
      const [u, v, w] = point(0.17 + i * 0.091);
      for (const s of [-1, 1]) {
        const b = i * 1.6 + (s * pi) / 2;
        add(
          'ball',
          u + 0.012 * Math.sin(b),
          v + 0.01,
          w + 0.012 * Math.cos(b),
          0.004,
          0.002,
          0.034,
          i % 3 ? 0x415431 : 0x758561,
          'white',
          -0.68,
          b,
          0,
          'leaf',
        );
      }
    }
  }
  // The woodlouse, grazing slowly round under the pot.
  animateParts(
    x,
    0.0001,
    z,
    (m, t) => m.makeRotationY(0.04 * t),
    () =>
      group(x + 0.045, 0.0001, z, 0, () => {
        for (let k = 0; k < 7; k++)
          add(
            'ball',
            0.004 - k * 0.0013,
            0.0016,
            0,
            0.0017,
            0.0026,
            0.0062 - Math.abs(k - 3) * 0.0006,
            k % 2 ? 0x5a5a5e : 0x6a6a70,
            'white',
            0,
            0,
            0,
            'petal',
          );
        ball(0.0055, 0.0011, 0, 0.0016, 0.0014, 0.0032, 0x4a4a4e, 'white', 'petal');
        for (const s of [-1, 1]) {
          line(0.006, 0.0012, s * 0.001, 0.0095, 0.0008, s * 0.0034, 0.00012, 0x4a4a4e, 'pole', 'white', 'petal');
          line(-0.0045, 0.0008, s * 0.0012, -0.0065, 0.0005, s * 0.0018, 0.0001, 0x4a4a4e, 'pole', 'white', 'petal');
        }
      }),
    0.2,
  );
  found(
    '46-4-feet',
    'Under the rosemary',
    'Walked in under the pot Fern Dalton stands on clay feet, among the roots and the damp.',
    x,
    0,
    z,
    0.06,
    0.009,
  );
}
export function pots46() {
  saucer();
  feet();
}
