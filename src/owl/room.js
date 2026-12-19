import { garment } from '../assets/household.js';
import { loft, pipe } from '../assets/profiles.js';
import { vessel } from '../assets/miniatures.js';
import { shapes, add } from '../render.js';
// The Night Owl's floor and back wall, in the shop frame (x across the
// room, +z toward the street): four small tables with candles in red
// glass and chairs turned to the band; chairs for the table in the window;
// the door stand with tonight's book under a gooseneck lamp; three old
// bills on the back wall; the cigarette machine whose knobs still pull;
// the coat check in the back corner, its hatch shut on tonight's coats.
import { animateParts, ball, box, group, line, pi, point, pole, ring, solid, wall } from '../render.js';
import { candle } from './answers-49.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { handhold } from '../perches.js';
import { brass } from '../block.js';
import { flatSlip, slip, tag } from './sheet.js';
import './words.js';

const black = 0x1d1a21,
  walnut = 0x4a2a1a,
  silver = 0xbdc0bd,
  oxblood = 0x5d2023,
  top = 0.75;
export const tables = [
  [-0.95, -3.2],
  [-0.95, -4.85],
  [-3.25, -0.72],
  [-1.98, -0.78],
];

// A bentwood chair, its seat at 0.46, facing local +z.
export function chair(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    pole(0, 0.455, 0, 0.19, 0.03, 0x5a2a1c, 'wood');
    ring(0, 0.44, 0, 0.17, 0.008, 0x3a1e14, pi / 2);
    for (const [u, v] of [
      [-0.13, 0.13],
      [0.13, 0.13],
      [-0.13, -0.13],
      [0.13, -0.13],
    ])
      line(u * 0.95, 0.44, v * 0.95, u * 1.2, 0.0, v * 1.2, 0.012, 0x3a1e14);
    for (const s of [-1, 1]) line(0.12 * s, 0.46, -0.15, 0.13 * s, 0.86, -0.2, 0.011, 0x3a1e14);
    ring(0, 0.84, -0.2, 0.135, 0.012, 0x3a1e14, 0.18);
    solid(0, 0.25, 0, 0.36, 0.5, 0.36);
  });
}
// A matchbook, folded, lying on a top.
function matches(x, y, z, yaw) {
  group(x, y, z, yaw, () => {
    const cover = 0x7c1c1e;
    for (const h of [0.0006, 0.0058]) box(0, h, 0, 0.04, 0.001, 0.052, cover);
    for (const side of [-1, 1]) box(0, 0.003, side * 0.026, 0.04, 0.006, 0.001, cover);
    for (let j = 0; j < 10; j++) {
      box(-0.017 + j * 0.0037, 0.0028, 0.002, 0.003, 0.0029, 0.035, 0xd8bb86);
      ball(-0.017 + j * 0.0037, 0.003, -0.017, 0.0037, 0.004, 0.006, 0x342d28);
    }
    box(0, 0.0068, 0.021, 0.04, 0.001, 0.01, 0xaa4838);
    box(0, 0.0074, 0.021, 0.034, 0.0004, 0.005, 0x40261a);
    flatSlip('owlMatch', 0, 0.0065, -0.006, 0.035, 0xd4a76a);
  });
}
// A cabaret table: an iron pedestal, a walnut top with a brass rim, a
// candle in a red glass on it and whatever was left there.
function table(i, x, z) {
  group(x, 0, z, 0, () => {
    pole(0, 0.012, 0, 0.21, 0.024, black, 'white', 'metal');
    pole(0, 0.38, 0, 0.028, 0.72, black, 'white', 'metal');
    pole(0, top - 0.015, 0, 0.31, 0.03, walnut, 'wood');
    // Linen, ironed this afternoon, dropping a hand's width over the edge.
    if (!shapes.cabaretCloth) {
      const cloth = loft(
        'cabaretCloth',
        [
          [-0.137, 0.326],
          [-0.07, 0.322],
          [-0.015, 0.314],
          [0, 0.309],
          [0.001, 0.29],
          [0.001, 0],
        ],
        88,
      );
      const geo = shapes[cloth],
        p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const a = (j * 2 * pi) / 88,
          drop = Math.max(-p.getY(j), 0) / 0.137;
        const ripple = Math.sin(a * 16) + 0.6 * Math.cos(a * 9 + 0.36) + 0.41 * Math.cos(a * 23 + drop);
        const f = 1 + 0.037 * ripple * drop;
        p.setXYZ(j, p.getX(j) * f, p.getY(j) + 0.009 * drop * ripple, p.getZ(j) * f);
      }
      geo.computeVertexNormals();
    }
    add('cabaretCloth', 0, top, 0, 1, 1, 1, 0xe8dfcb, 'white', 0, i * 0.64);
    solid(0, top / 2, 0, 0.58, top, 0.58);
    handhold('Little table at the Night Owl', point(0, 0, 0), point(1, 0, 0), 0.6, 0.6, top, true);
    candle(-0.06, top, -0.04, 0.12, -0.12, matches, 0.4 + i);
    if (i === 1) {
      // Two rye, one finished.
      for (const [u, v, full] of [
        [0.14, 0.06, true],
        [0.03, 0.15, false],
      ]) {
        vessel(u, top, v, 0.036, 0.08, 0xe7dccb, 'tin', 'bottleglass');
        if (full) pole(u, top + 0.025, v, 0.032, 0.045, 0x9a4f1a, 'white', 'bottleglass');
      }
    }
    if (i === 2) {
      // The tab, weighted by an ashtray.
      pole(0.12, top + 0.008, 0.1, 0.055, 0.014, 0x8a8f94, 'white', 'metal');
      flatSlip('owlTab', -0.11, top + 0.0025, 0.12, 0.07, 0xf2ead8, -0.3);
    }
  });
  // Chairs turned toward the band, which plays from the left wall.
  const seats = {
    0: [
      [0.42, 0, pi / 2 + 0.25],
      [0, -0.43, pi / 2 + 0.9],
    ],
    1: [
      [0.42, 0, pi / 2 + 0.15],
      [0.05, 0.43, pi / 2 - 0.6],
    ],
    2: [
      [0.42, -0.05, pi / 2 + 0.4],
      [0.05, 0.4, pi / 2 - 0.3],
    ],
    3: [
      [0.4, 0.02, pi / 2 + 0.2],
      [-0.05, 0.42, pi / 2 - 0.4],
    ],
  }[i];
  for (const [u, v, yaw] of seats) chair(x + u, z + v, -yaw);
}

// The stand inside the door: tonight's book, a gooseneck lamp, a cup.
function stand() {
  group(-0.55, 0, -1.3, 0, () => {
    box(0, 0.5, 0, 0.44, 1.0, 0.32, walnut, 'wood');
    box(0, 0.02, 0, 0.5, 0.04, 0.38, black);
    solid(0, 0.55, 0, 0.46, 1.1, 0.34);
    group(
      0,
      1.04,
      0.0,
      0,
      () => {
        box(0, 0, 0, 0.5, 0.025, 0.4, 0x3a2114, 'wood');
        // The book, open flat on the slope.
        group(0, 0.017, 0, 0, () => {
          box(0, 0, 0, 0.4, 0.012, 0.27, 0x2a2a3a, 'white', 0, -0.3);
          slip('owlBookL', -0.1, 0.004, 0.002, 0.17, 0xf1e6cc, 0, -pi / 2);
          slip('owlBookR', 0.1, 0.004, 0.002, 0.17, 0xf1e6cc, 0, -pi / 2);
          line(0, 0.009, -0.12, 0, 0.009, 0.12, 0.003, 0x6b5a44);
          line(0.03, 0.012, 0.12, 0.16, 0.012, 0.05, 0.0035, 0x1d2a4a);
        });
      },
      1,
      -0.3,
    );
    // Gooseneck lamp clamped to the right edge.
    box(0.225, 1.013, -0.14, 0.055, 0.047, 0.059, brass, 'white', 0, -0.3);
    pole(0.225, 1.049, -0.14, 0.015, 0.044, black);
    const stem = pipe(
      'hostLamp',
      [
        [0.225, 1.04, -0.14],
        [0.225, 1.24, -0.14],
        [0.203, 1.33, -0.11],
        [0.114, 1.384, -0.026],
        [0.06, 1.364, 0.02],
      ],
      0.008,
    );
    add(stem, 0, 0, 0, 1, 1, 1, brass);
    const shade = loft('hostBell', [
      [0, 0.052],
      [0.008, 0.052],
      [0.019, 0.039],
      [0.034, 0.024],
      [0.054, 0.019],
      [0.054, 0],
    ]);
    add(shade, 0.06, 1.313, 0.02, 1, 1, 1, 0x2c4a36);
    ball(0.06, 1.32, 0.02, 0.047, 0.039, 0.047, 0xffd38a, 'white', 'glow');
    // Vic's coffee, half drunk, on the ledge.
    vessel(-0.17, 1.006, 0.225, 0.04, 0.09, 0xf3efe6, 'mug');
    pole(-0.17, 1.0 + 0.07, 0.225, 0.035, 0.004, 0x3b2312);
    box(-0.17, 1.0, 0.19, 0.12, 0.012, 0.12, 0x3a2114, 'wood');
  });
}

// The bills: forty years of the room, pinned under the photographs.
function bills() {
  for (const [key, x, y, paper, rz] of [
    ['owlBill61', -0.3, 2.35, 0xe8d8b2, 0.02],
    ['owlBill74', -0.95, 2.35, 0xe7c35a, -0.015],
    ['owlBill88', -0.3, 1.6, 0xd9e0dd, -0.01],
  ]) {
    slip(key, x, y, -7.928, 0.42, paper, 0, 0, rz, 1.04);
    for (const s of [-1, 1]) ball(x + 0.18 * s, y + 0.27, -7.924, 0.012, 0.012, 0.006, s > 0 ? 0xb22a22 : brass, 'white', 'metal');
  }
}

// A Rowe 'Crown' with its knobs and window, long past selling cigarettes.
// Vic keeps reeds and strings in the last column. A knob pulls out on its
// spring and snaps home.
function machine() {
  group(-1.55, 0, -7.73, 0, () => {
    box(0, 0.73, 0, 0.56, 1.46, 0.4, 0x6b1f1a, 'white', 0, 0, 0, 'metal');
    solid(0, 0.73, 0, 0.58, 1.46, 0.42);
    for (const y of [0.03, 1.45]) box(0, y, 0.004, 0.58, 0.04, 0.41, silver, 'white', 0, 0, 0, 'metal');
    // The window over the columns, its glass long gone: packs in their racks.
    box(0, 1.2, 0.2015, 0.48, 0.3, 0.003, 0x2a2024);
    for (const y of [1.045, 1.355]) box(0, y, 0.206, 0.5, 0.012, 0.012, silver, 'white', 0, 0, 0, 'metal');
    const packs = [0xd8c7a0, 0x2a5a8c, 0xf0ece0, 0x3c6b3a, 0xc83a2c, 0x8a6a3a];
    packs.forEach((c, k) => {
      const x = -0.2 + k * 0.08;
      for (let j = 0; j < 3; j++)
        group(
          x,
          1.11 + j * 0.082,
          0.211,
          0,
          () => {
            box(0, 0, 0, 0.055, 0.076, 0.02, c);
            box(0, 0.03, 0, 0.056, 0.016, 0.021, 0xe8d5b9);
            box(0, -0.026, 0.0105, 0.053, 0.003, 0.001, 0xd2ae68);
            slip('owlPacket' + k, 0, 0.001, 0.011, 0.046, 0xf3e4bf);
          },
          1,
          0.038 * (j - 1),
        );
      box(x, 1.07, 0.215, 0.069, 0.005, 0.026, silver);
      box(x + 0.036, 1.19, 0.213, 0.003, 0.266, 0.022, silver);
    });
    tag('owlBrands', 0, 0.99, 0.203, 0.48);
    tag('owlMachine', 0, 1.395, 0.203, 0.2);
    box(0, 0.86, 0.2, 0.52, 0.11, 0.006, silver, 'white', 0, 0, 0, 'metal');
    // The tray, and in it a packet of reeds somebody pulled and left.
    box(0, 0.43, 0.19, 0.36, 0.1, 0.03, 0x151216);
    box(0, 0.385, 0.215, 0.38, 0.012, 0.06, silver, 'white', 0, 0, 0, 'metal');
    box(0.06, 0.4, 0.21, 0.07, 0.022, 0.04, 0xe6d6a8, 'white', 0.3);
    let pulled = -1,
      since = -9;
    packs.forEach((_, k) => {
      const x = -0.2 + k * 0.08;
      const motion = animateParts(
        x,
        0.86,
        0.2,
        (m) => {
          const t = performance.now() / 1000 - since,
            out = pulled === k ? Math.max(0, Math.min(1, t / 0.12, (0.55 - t) / 0.18)) : 0;
          m.makeTranslation(0, 0, 0.06 * out);
          return pulled !== k || t > 0.6;
        },
        () => {
          line(x, 0.86, 0.203, x, 0.86, 0.25, 0.014, silver, 'pole', 'white', 'metal');
          ball(x, 0.86, 0.265, 0.05, 0.036, 0.05, silver, 'white', 'metal');
        },
        6,
      );
      touch(x, 0.86, 0.262, 0.03, 1.5, 'Pull the knob', (audio) => {
        pulled = k;
        since = performance.now() / 1000;
        motion.asleep = false;
        audio.owl?.('knob', k);
      });
    });
  });
}

// The coat check in the corner by the piano: a closet with a top-hung
// hatch over a counter. Behind it, tonight's coats on the rail.
function coats() {
  const x0 = -4.45,
    x1 = -3.55,
    zb = -7.94,
    zf = -7.3,
    cx = (x0 + x1) / 2;
  for (const x of [x0, x1]) wall(x, 1.1, (zb + zf) / 2, 0.04, 2.2, zf - zb, 0x7a3428, 'wood');
  wall(cx, 0.475, zf, x1 - x0, 0.95, 0.04, 0x7a3428, 'wood');
  box(cx, 1.9, zf, x1 - x0, 0.6, 0.04, 0x7a3428, 'wood');
  // A shaded bulb over the hatch, and one inside over the rail.
  line(cx, 2.2, zf + 0.02, cx, 1.98, zf + 0.16, 0.008, brass);
  ball(cx, 1.96, zf + 0.17, 0.11, 0.06, 0.11, 0x1d3a2a, 'white', 'metal');
  ball(cx, 1.935, zf + 0.17, 0.05, 0.03, 0.05, 0xffd49a, 'white', 'glow');
  ball(cx, 2.12, zb + 0.32, 0.05, 0.05, 0.05, 0xffd49a, 'white', 'glow');
  box(cx, 2.22, (zb + zf) / 2, x1 - x0 + 0.04, 0.04, zf - zb + 0.06, 0x2a1410, 'wood');
  // The counter at the hatch, a bell and a ticket left on it.
  box(cx, 0.965, zf + 0.06, x1 - x0, 0.03, 0.2, 0x5a3220, 'wood');
  flatSlip('owlTicket41', cx + 0.2, 0.982, zf + 0.08, 0.05, 0xd94a3a, 0.2);
  group(cx - 0.25, 0.98, zf + 0.09, 0, () => {
    pole(0, 0.006, 0, 0.04, 0.012, 0x2a2a2a);
    ball(0, 0.03, 0, 0.06, 0.045, 0.06, 0xd8c070, 'white', 'metal');
    pole(0, 0.058, 0, 0.006, 0.012, silver);
  });
  touch(cx - 0.25, 1.02, zf + 0.09, 0.05, 1.6, 'Ring for the coat check', (audio) => audio.hand('ding'));
  // Inside: a rail, the coats, the brass tags on their hooks.
  line(x0 + 0.03, 1.85, zb + 0.32, x1 - 0.03, 1.85, zb + 0.32, 0.012, silver);
  const coats = [0x1f2a44, 0xb08a5a, 0x222222, 0x6a6a68, 0x7a2a28, 0x3b4a3a];
  coats.forEach((c, k) => {
    const x = x0 + 0.12 + k * 0.13;
    group(x, 1.85, zb + 0.32, pi / 2 + 0.033 * Math.cos(k * 2.3), () => garment(c, 1.04 - 0.077 * (k % 3)));
    ball(x + 0.03, 1.66, zb + 0.53, 0.025, 0.025, 0.008, 0xc9a24a, 'white', 'metal');
  });
  slip('owlTicket38', x0 + 0.38, 1.6, zb + 0.535, 0.045, 0xd94a3a);
  slip('owlTicket44', x0 + 0.64, 1.62, zb + 0.535, 0.045, 0xd94a3a);
  // A saucer for tips on the inner shelf.
  pole(cx + 0.28, 0.99, zb + 0.5, 0.06, 0.01, 0xf0ece4);
  for (let j = 0; j < 3; j++)
    box(cx + 0.27 + 0.01 * j, 0.997 + 0.002 * j, zb + 0.5, 0.07, 0.002, 0.03, 0x7d9a6a, 'white', 0.5 * j);
  // The hatch, hung from its top edge, swings up and out over the counter.
  swing(
    cx,
    1.6,
    zf + 0.005,
    -1.3,
    {
      axis: 'x',
      title: ['Open the hatch', 'Close the hatch'],
      sound: 'cupboard',
      time: 0.5,
      kind: 'door',
    },
    () => {
      box(cx, 1.275, zf + 0.005, x1 - x0 - 0.04, 0.65, 0.03, 0x4a2418, 'wood');
      box(cx, 1.275, zf + 0.022, 0.06, 0.03, 0.02, brass, 'white', 0, 0, 0, 'metal');
    },
  );
}

export function room() {
  tables.forEach(([x, z], i) => table(i, x, z));
  for (const [x, z, yaw] of [
    [2.15, -0.5, pi],
    [2.15, -1.62, 0.1],
  ])
    chair(x, z, yaw);
  stand();
  bills();
  machine();
  coats();
}
