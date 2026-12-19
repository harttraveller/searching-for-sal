// The back yard of 47 Hudson, in the yard frame of yards.js (see
// agents/claude/lore/yards-plan.md). Called once, inside the yard's section.
//
// Luca's yard is a work yard. The oak for the oven is stacked under a
// lean-to on the back of the house, the kindling is half split, the herbs
// grow in the restaurant's own tomato tins along the fence to 49, and the
// staff play dominoes at the old marble table between the lunch and the
// evening. Somebody went in when the oven wanted feeding and left a hand
// standing.
import * as T from 'three';
import { hourUniforms } from '../weather.js';
const { yardLit } = hourUniforms;
import { add, box, ball, pole, plane, line, ring, group, solid, pi, point, animateParts, capture, tintPart, canvas } from '../render.js';
import { blade, fern } from '../vines.js';
import { laundry } from '../drying.js';
import { variation } from '../street-trees.js';
import { label } from '../block.js';
import { touch } from '../touch.js';
import { swing, worked } from '../works.js';
import { write } from '../handwriting.js';
import { pool, gravel, steppers, mossJoints, drift, puddle, bricks, steam, spin, hinge } from './yard-ground.js';

const { sin, cos, PI } = Math;
const tin = 0x77756e,
  ivory = 0xefe6d2,
  oak = 0x8a6a4a,
  greens = [0x4f7a35, 0x2f5b33, 0x6a8a3a, 0x3e6b2c, 0x5d7d3a];

// The pips of a domino half, laid in a face-up square of side s.
const spots = {
  0: [],
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
// A domino lying face up, long side along local x, in its own group.
function bone(a, b, face = true) {
  box(0, 0.004, 0, 0.05, 0.008, 0.025, ivory, 'white');
  if (!face) return;
  box(0, 0.0081, 0, 0.0015, 0.0002, 0.02, 0x3a332c, 'white');
  for (const [half, n] of [
    [-1, a],
    [1, b],
  ])
    for (const [u, v] of spots[n]) ball(half * 0.0125 + u * 0.0065, 0.0081, v * 0.0065, 0.0035, 0.0012, 0.0035, 0x1c1814, 'white');
}

// A tomato tin of herbs: a #10 can with its label gone pale.
function herbTin(x, y, z, kind, seed) {
  const g = variation(seed);
  pole(x, y + 0.09, z, 0.155, 0.18, tin, 'white', 'metal');
  pole(x, y + 0.085, z, 0.157, 0.1, [0xa8382a, 0xc8953a, 0x46663a][seed % 3], 'white');
  pole(x, y + 0.176, z, 0.145, 0.006, 0x3a2c20, 'stone');
  const top = y + 0.178;
  const n = kind === 'rosemary' ? 30 : 16;
  for (let k = 0; k < n; k++) {
    const a = g(0, 2 * PI),
      r = g(0, 0.06),
      X = x + cos(a) * r,
      Z = z + sin(a) * r,
      h = g(0.12, kind === 'basil' ? 0.38 : 0.3);
    line(X, top, Z, X + cos(a) * 0.04, top + h, Z + sin(a) * 0.04, 0.003, kind === 'rosemary' ? 0x5a5040 : 0x56682c, 'twig');
    const tx = X + cos(a) * 0.04,
      tz = Z + sin(a) * 0.04;
    if (kind === 'rosemary') {
      for (let j = 0; j < 4; j++) blade(X + cos(a) * 0.01 * j, top + h * (0.4 + j * 0.15), Z + sin(a) * 0.01 * j, 0.03, 0.004, a + j * 1.6, 0.4, 0x3e5a3e, 'lanceolate');
    } else if (kind === 'basil') {
      // Gone over: flower spikes, the last leaves bronzed at the edge.
      blade(tx, top + h * 0.6, tz, 0.05, 0.04, a, -0.2, k % 3 ? 0x5c8a3a : 0x8a7a3a);
      if (k % 3 === 0) for (let j = 0; j < 4; j++) ball(tx, top + h + j * 0.012, tz, 0.006, 0.008, 0.006, 0xe6dccb, 'white', 'petal');
    } else if (kind === 'chilli') {
      blade(tx, top + h, tz, 0.045, 0.02, a, -0.3, greens[k % 5], 'lanceolate');
      if (k % 2) add('cap', tx, top + h - 0.03, tz, 0.012, 0.04, 0.012, 0xc4241a, 'white', pi + g(-0.4, 0.4));
    } else blade(tx, top + h, tz, 0.035, 0.03, a, g(-0.5, 0.3), greens[k % 5]);
  }
}

// Split oak for the oven under a lean-to on the back of the house.
function woodStore() {
  const g = variation(47101);
  group(-0.52, 0, -11.43, 0, () => {
    for (const x of [-1.45, 0, 1.45]) {
      box(x, 0.7, -0.24, 0.07, 1.4, 0.07, 0x5e4a38, 'wood');
      box(x, 0.06, 0.0, 0.07, 0.07, 0.56, 0x5e4a38, 'wood');
    }
    // Corrugated roof sloping away from the wall.
    for (let k = 0; k < 14; k++) box(-1.5 + k * 0.23, 1.47, 0.0, 0.2, 0.012, 0.66, k % 2 ? 0x8f9693 : 0x7f8683, 'white', 0, -0.18, 0, 'metal');
    for (let row = 0; row < 9; row++)
      for (let k = 0; k < 16; k++) {
        const x = -1.38 + k * 0.175 + (row % 2) * 0.08 + g(-0.02, 0.02);
        if (x > 1.4) continue;
        const r = g(0.075, 0.12),
          y = 0.15 + row * 0.13 + g(-0.01, 0.01);
        if (y > 1.32) continue;
        add('pole', x, y, 0.0, r, 0.48, r, k % 3 ? 0xb08a62 : 0xa27a52, 'wood', pi / 2, g(-0.05, 0.05), g(0, 3.1));
        add('pole', x, y, 0.242, r * 0.85, 0.004, r * 0.85, 0xd8b88a, 'wood', pi / 2);
      }
    solid(0, 0.7, 0, 3.0, 1.4, 0.56);
  });
  // The block, the hatchet stuck in it and the kindling it was making.
  group(-0.75, 0, -12.35, 0.4, () => {
    pole(0, 0.2, 0, 0.42, 0.4, 0x7a5a3e, 'wood');
    pole(0, 0.401, 0, 0.4, 0.004, 0xc9a273, 'wood');
    solid(0, 0.2, 0, 0.42, 0.4, 0.42);
    box(0.03, 0.47, 0.02, 0.1, 0.07, 0.008, 0x6a6e70, 'white', 0.2, 0, 0, 'metal');
    line(0.05, 0.48, 0.02, 0.38, 0.62, 0.05, 0.03, 0xb08a5a);
    for (let k = 0; k < 11; k++) {
      const a = k * 0.57,
        r = 0.32 + (k % 4) * 0.08;
      add('box', cos(a) * r, 0.015, sin(a) * r, 0.03, 0.03, 0.3, 0xc7a070, 'wood', 0, a + 0.8, 0);
    }
    // A wire basket half full of sticks.
    group(-0.5, 0, 0.1, 0, () => {
      pole(0, 0.15, 0, 0.36, 0.3, 0x2b2926, 'white', 'metal');
      pole(0, 0.15, 0, 0.33, 0.29, 0x5a4a3a, 'wood');
      for (let k = 0; k < 9; k++) add('box', g(-0.08, 0.08), 0.32, g(-0.08, 0.08), 0.025, 0.025, 0.35, 0xc7a070, 'wood', pi / 2 - 0.2, k, 0);
      solid(0, 0.17, 0, 0.36, 0.34, 0.36);
    });
  });
}

// The staff table: marble on a cast-iron foot from the barbershop days,
// three bentwood chairs, and a game of dominoes left in the middle.
function staffTable() {
  const g = variation(47222);
  let gio;
  group(-1.45, 0, -14.55, 0.2, () => {
    pole(0, 0.74, 0, 0.78, 0.03, 0xe8e2d6, 'stone', 'porcelain');
    pole(0, 0.715, 0, 0.8, 0.02, 0x3a3532, 'white', 'metal');
    pole(0, 0.37, 0, 0.06, 0.7, 0x2b2926, 'white', 'metal');
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * pi) / 3;
      line(0, 0.08, 0, cos(a) * 0.3, 0.01, sin(a) * 0.3, 0.035, 0x2b2926, 'pole', 'white', 'metal');
    }
    solid(0, 0.37, 0, 0.2, 0.74, 0.2);
    // The line of play, a spinner on the double five.
    const play = [
      [-0.2, 0.02, 0, 1, 3],
      [-0.15, 0.02, 0, 3, 5],
      [-0.1, 0.02, pi / 2, 5, 5],
      [-0.05, 0.02, 0, 5, 2],
      [0.0, 0.02, 0, 2, 2],
      [0.05, 0.02, 0, 2, 4],
      [0.09, 0.055, pi / 2, 4, 0],
      [0.09, 0.105, pi / 2, 0, 6],
      [-0.1, -0.035, pi / 2, 5, 4],
      [-0.1, -0.085, pi / 2, 4, 1],
      [-0.25, 0.02, 0, 6, 1],
    ];
    for (const [x, z, r, a, b] of play) group(x, 0.755, z, r + g(-0.04, 0.04), () => bone(a, b));
    // The boneyard, face down.
    for (let k = 0; k < 5; k++) group(0.16 + g(-0.04, 0.04), 0.755, -0.15 + g(-0.04, 0.04), g(0, 3), () => bone(0, 0, false));
    // Two hands standing on edge, backs to the room, and the third that
    // was Gio's, which a hand can lay down.
    const hands = [
      [0.27, -0.05, -pi / 2],
      [-0.12, 0.27, pi],
    ];
    for (const [x, z, yaw] of hands)
      group(x, 0.755, z, yaw, () => {
        for (let k = 0; k < 5; k++) box(-0.05 + k * 0.026, 0.025, 0, 0.025, 0.05, 0.008, ivory, 'white', 0.05 * (k - 2), -0.15);
      });
    group(-0.22, 0.755, -0.2, -2.307, () => {
      gio = swing(0, 0.0, 0.004, -(pi / 2 - 0.1), { axis: 'x', title: ["Lay down Gio's hand", "Stand Gio's hand up"], sound: 'key', time: 0.4, kind: 'dominoes' }, () => {
        const held = [
          [6, 6],
          [6, 3],
          [3, 0],
          [1, 1],
          [2, 6],
        ];
        held.forEach(([a, b], k) =>
          group(-0.052 + k * 0.026, 0.025, 0, 0, () => {
            box(0, 0, 0, 0.025, 0.05, 0.008, ivory, 'white');
            for (const [half, n] of [
              [1, a],
              [-1, b],
            ])
              for (const [u, v] of spots[n]) ball(u * 0.006, half * 0.0125 + v * 0.006, 0.0041, 0.0034, 0.0034, 0.0012, 0x1c1814, 'white');
          }),
        );
      });
    });
    // Two espresso cups, one with its spoon, a tin lid for the ash, the
    // tally on a pizza box lid.
    for (const [x, z] of [
      [0.24, 0.17],
      [-0.27, -0.05],
    ]) {
      add('cap', x, 0.785, z, 0.055, 0.05, 0.055, 0xf6f1e6, 'white', pi, 0, 0, 'porcelain');
      pole(x, 0.757, z, 0.11, 0.006, 0xf6f1e6, 'white', 'porcelain');
      pole(x, 0.806, z, 0.045, 0.002, 0x2a1a10, 'white');
    }
    line(0.25, 0.76, 0.2, 0.3, 0.765, 0.24, 0.004, 0xb9bcbc, 'pole', 'white', 'alloy');
    pole(0.05, 0.758, 0.22, 0.1, 0.008, 0xb0aea6, 'white', 'metal');
    box(0.06, 0.763, 0.21, 0.04, 0.006, 0.006, 0xece4d2, 'white', 0.4);
    plane(-0.05, 0.757, 0.12, 0.2, 0.15, 0xe8dcc0, 'y47tally', 0.2, -pi / 2, 0, 'sign');
    // The chairs, the one at Gio's place turned out where he got up.
    for (const [a, out] of [
      [-pi / 2, 0],
      [pi, 0],
      [0.7, 0.35],
    ]) {
      const r = 0.55 + out,
        x = sin(a + pi) * r,
        z = cos(a + pi) * r;
      group(x, 0, z, a + pi + out * 1.3, () => {
        for (const [u, v] of [
          [-0.18, -0.17],
          [0.18, -0.17],
          [-0.17, 0.17],
          [0.17, 0.17],
        ])
          line(u, 0, v, u * 0.85, 0.45, v * 0.85, 0.022, 0x4a2e1e, 'pole', 'wood');
        pole(0, 0.46, 0, 0.4, 0.03, 0x5a3a26, 'wood');
        ring(0, 0.25, 0, 0.16, 0.011, 0x4a2e1e, pi / 2);
        for (const s of [-1, 1]) line(s * 0.16, 0.46, 0.15, s * 0.15, 0.92, 0.19, 0.022, 0x4a2e1e, 'pole', 'wood');
        box(0, 0.84, 0.19, 0.3, 0.06, 0.02, 0x4a2e1e, 'wood');
        solid(0, 0.23, 0, 0.4, 0.46, 0.4);
      });
    }
    // Under the table, a tuna tin licked clean for the yard cat.
    pole(0.25, 0.015, 0.25, 0.085, 0.03, 0xb9bcbc, 'white', 'alloy');
  });
  return gio;
}

// The herbs, along the fence to 49 on a plank over two milk crates.
function herbs() {
  group(-4.62, 0, -15.1, 0, () => {
    for (const z of [-1.4, 1.4]) {
      box(0, 0.16, z, 0.33, 0.32, 0.33, [0x2b5aa0, 0xb02a24][z > 0 ? 0 : 1], 'white');
      for (const y of [0.08, 0.24]) box(0, y, z, 0.335, 0.04, 0.335, 0x1e1d1c, 'white');
    }
    box(0, 0.335, 0, 0.3, 0.03, 3.4, 0x7a6a58, 'wood');
    solid(0, 0.18, 0, 0.34, 0.36, 3.4);
    const kinds = ['basil', 'rosemary', 'parsley', 'basil', 'chilli', 'oregano', 'basil', 'rosemary', 'parsley', 'chilli', 'basil', 'sage', 'basil', 'oregano', 'rosemary', 'parsley'];
    kinds.forEach((k, i) => herbTin(i % 2 ? 0.06 : -0.06, 0.35, -1.6 + i * 0.21, k, 4700 + i));
  });
  // Bigger tins on the flags at its foot, a fig cutting in a bucket.
  for (const [x, z, k] of [
    [-4.2, -13.6, 'basil'],
    [-4.25, -16.5, 'parsley'],
    [-4.2, -16.2, 'rosemary'],
  ]) {
    herbTin(x, 0, z, k, 4800 + Math.round(z * 10));
    solid(x, 0.09, z, 0.16, 0.18, 0.16);
  }
  // Moss at the foot of the fence on the north side.
  const g = variation(47333);
  for (let k = 0; k < 70; k++) {
    const s = g(0.015, 0.045);
    ball(-4.97 + g(0, 1) ** 2 * 0.4, 0.001, -13.4 - g(0, 3.6), s, s * 0.35, s, [0x4f6e26, 0x6c8a32, 0x3d5a22][k % 3], 'white', 'bryum');
  }
}

// The tap by the bin bay, the green hose off it in loose loops across the
// flags, and the brass nozzle lying where it was put down, dripping.
function hose() {
  const X = 2.78,
    Z = -11.09;
  box(X, 0.6, Z - 0.02, 0.05, 0.05, 0.04, 0xb08a4a, 'white', 0, 0, 0, 'metal');
  line(X, 0.6, Z - 0.04, X, 0.58, Z - 0.12, 0.022, 0xb08a4a, 'pole', 'white', 'metal');
  let on = false;
  const handle = spin(X, 0.645, Z - 0.03, (m) => {
    m.makeRotationY(on ? -pi / 2 : 0);
    return true;
  }, () => box(0, 0.017, 0, 0.07, 0.01, 0.014, 0x2a5a8a, 'white'));
  // A reel of hose on the wall below the tap, the rest run out.
  group(X, 0.32, Z - 0.1, 0, () => {
    for (let k = 0; k < 6; k++) ring(0, 0, -0.03 - k * 0.022, 0.1, 0.011, 0x27442c, 0, 0, 'vinyl');
  });
  const path = [
    [X, 0.12, Z - 0.2],
    [X - 0.1, 0.01, Z - 0.5],
    [X - 0.5, 0.01, Z - 1.3],
    [X - 0.2, 0.01, Z - 2.1],
    [X - 0.9, 0.01, Z - 2.6],
    [X - 1.6, 0.01, Z - 2.4],
    [X - 1.9, 0.01, Z - 3.1],
    [X - 1.4, 0.01, Z - 3.7],
  ];
  for (let k = 0; k + 1 < path.length; k++) line(...path[k], ...path[k + 1], 0.022, 0x27442c, 'pole', 'white', 'vinyl');
  const [nx, , nz] = path[path.length - 1];
  group(nx, 0.012, nz, 0.6, () => {
    line(0, 0, 0, 0.0, 0.0, -0.14, 0.03, 0xc79a4a, 'pole', 'white', 'metal');
    box(0, 0.0, -0.15, 0.018, 0.018, 0.02, 0xa07a3a, 'white', 0, 0, 0, 'metal');
    // The puddle it has made, with a basil leaf in it.
    plane(0.04, -0.0105, -0.32, 0.36, 0.26, 0x7f9095, 'white', 0.3, -pi / 2, 0, 'dew');
    blade(0.1, -0.009, -0.35, 0.04, 0.03, 0.8, -1.45, 0x6a7a2a);
    // Water from the nozzle when the tap is on, a drip when it is shut.
    const run = spin(0, 0, -0.16, (m, t) => {
      m.makeTranslation(0, on ? 0 : -1.5, 0);
      return true;
    }, () => {
      line(0, 0, 0, 0.0, -0.009, -0.12, 0.012, 0xb9cdd2, 'pole', 'white', 'dew');
      plane(0.04, -0.0095, -0.16, 0.12, 0.3, 0xa9bcc2, 'white', 0.3, -pi / 2, 0, 'dew');
    });
    const drip = spin(0, -0.004, -0.162, (m, t) => {
      const p = (t % 1.7) / 1.7,
        swell = 0.2 + 0.8 * Math.min(1, p * 1.3);
      m.makeScale(swell, swell, swell);
      if (on) m.setPosition(0, -1.5, 0);
      return false;
    }, () => ball(0, -0.002, 0, 0.007, 0.008, 0.007, 0xc9dade, 'white', 'dew'), 6);
    const at = point(0, 0.05, -0.2);
    // Kept for the tap's own touch below.
    hose.parts = { run, drip, at };
  });
  touch(X, 0.62, Z - 0.06, 0.06, 1.7, () => (on ? 'Turn off the tap' : 'Turn on the tap'), (audio) => {
    on = !on;
    handle.asleep = false;
    hose.parts.run.asleep = false;
    audio.hand('metal', on);
    const p = hose.parts.at;
    audio.fixture('tap', on, [p.x, p.y, p.z]);
    worked.listen?.('tap', { id: 'yard-47' });
  });
}

// The radio on the sill in the air shaft, on the window of the kitchen.
function radio() {
  let on = false;
  const at = point(4.511, 1.05, -12.609);
  touch(4.511, 1.07, -12.609, 0.17, 1.7, () => (on ? 'Switch off the radio' : 'Switch on the radio'), (audio) => {
    on = !on;
    audio.hand('switch', on);
    audio.fixture('radio', on, [at.x, at.y, at.z]);
    worked.listen?.('radio', { id: 'yard-47' });
  });
}

function papers() {
  canvas('y47tally', 240, 180, (c, w, h) => {
    c.fillStyle = '#e8dcc0';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#9a2a20';
    c.font = 'bold 15px Arial';
    c.fillText("LUCA'S ★★★ WEST VILLAGE", 12, 18);
    const o = { who: 'Mara at Luca\'s', px: 19, tool: 'grease', color: '#1d1a18' };
    write(c, 'MARA    GIO    RAFI', 14, 48, o);
    write(c, '15       20      10|25        5       30|10      35        —|50      60      40', 14, 74, { ...o, px: 17 });
    write(c, 'to 100', 160, 166, { ...o, px: 15 });
    c.strokeStyle = '#1d1a18';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(12, 130);
    c.lineTo(190, 128);
    c.stroke();
  });
}

export function yard47() {
  papers();
  woodStore();
  const gio = staffTable();
  herbs();
  hose();
  radio();
  // Aprons and cloths on a line from the shaft to the fence, three pegged
  // out and the rest still in the basket on the stepladder's foot.
  laundry(-0.95, 2.25, -15.05, 0, 7.9, [
    [-2.2, 0.62, 0.72, 'towel', 0xf2efe6],
    [-1.4, 0.5, 0.55, 'check'],
    [0.3, 0.62, 0.72, 'towel', 0xf2efe6],
  ], false);
  for (const s of [-1, 1]) box(-0.95 + s * 3.95, 2.25, -15.05, 0.03, 0.06, 0.03, 0x3a3836, 'white', 0, 0, 0, 'metal');
  group(0.1, 0, -15.6, 0.3, () => {
    pole(0, 0.13, 0, 0.5, 0.26, 0xd9cfae, 'wood');
    pole(0, 0.13, 0, 0.46, 0.25, 0x6e6250, 'wood');
    for (let k = 0; k < 4; k++) box(0.03 * k - 0.05, 0.25 + k * 0.012, 0.02 * (k % 2), 0.35, 0.03, 0.3, [0xf2efe6, 0xb03a2a, 0xf2efe6, 0xe8e0c8][k], 'linen', k * 0.4);
    solid(0, 0.14, 0, 0.5, 0.28, 0.5);
  });
  // Crates of empties against the fern bed, and the tins that came in them.
  group(-0.4, 0, -16.75, -0.1, () => {
    const crate = label('y47crate', 'POMODORI  •  NAPOLI', '#a98a62', '#5a2a1a', 'Arial', 6);
    for (let k = 0; k < 3; k++) {
      const y = 0.15 + k * 0.3;
      box(0, y, 0, 0.6, 0.29, 0.4, 0xa98a62, 'wood', k * 0.05);
      plane(0, y, 0.201, 0.5, 0.083, 0xffffff, crate, k * 0.05, 0, 0, 'sign');
    }
    for (let k = 0; k < 4; k++) pole(-0.2 + k * 0.13, 0.99, 0, 0.155, 0.18, tin, 'white', 'metal');
    solid(0, 0.45, 0, 0.62, 0.9, 0.42);
  });
  // A string of bulbs over the table, switched where it comes in at the door.
  const lit = [];
  const span = (a, b, n, sag) => {
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    for (let j = 0; j < 20; j++) line(...at(j / 20), ...at((j + 1) / 20), 0.005, 0x23211f, 'twig');
    for (let j = 1; j < n; j++) {
      const [x, y, z] = at(j / n);
      pole(x, y - 0.03, z, 0.02, 0.03, 0x2b2926, 'white');
      lit.push(...capture(() => ball(x, y - 0.07, z, 0.045, 0.06, 0.045, 0xffc677, 'white', 'glow')));
    }
  };
  span([-2.2, 2.6, -11.2], [3.0, 2.4, -14.95], 13, 0.3);
  span([3.0, 2.4, -14.95], [-4.95, 1.95, -17.0], 16, 0.4);
  line(-2.2, 2.6, -11.12, -2.2, 1.15, -11.12, 0.006, 0x23211f, 'twig');
  box(-2.2, 1.08, -11.1, 0.1, 0.13, 0.05, 0x5b5d59, 'white', 0, 0, 0, 'metal');
  box(-2.2, 1.03, -11.15, 0.035, 0.06, 0.025, 0xe9e2d0, 'white');
  let on = true;
  // What the bulbs throw: the table is the warm centre of the yard.
  const throw47 = animateParts(0, 0, 0, (m) => {
    m.makeTranslation(0, on ? 0 : -3, 0);
    return true;
  }, () => {
    pool(-1.45, 0.009, -14.55, 3.3);
    pool(-1.45, 0.0095, -14.55, 2.0);
    pool(-1.45, 0.762, -14.55, 0.9);
    for (const t of [0.3, 0.7]) pool(-2.2 + 5.2 * t, 0.007, -11.2 - 3.75 * t, 2.0);
    for (const t of [0.6, 0.85]) pool(3.0 - 7.95 * t, 0.007, -14.95 - 2.05 * t, 1.8);
  }, 30);
  touch(-2.2, 1.03, -11.15, 0.05, 1.7, () => (on ? 'Switch off the lights' : 'Switch on the lights'), (audio) => {
    on = !on;
    throw47.asleep = false;
    for (const p of lit) tintPart(p, on ? 1 : 0.11);
    yardLit.value[3] = on ? 1 : 0;
    audio.hand('switch', on);
    worked.listen?.('switch', { id: 'yard-47' });
  });
  // The lamp by the door; the lit kitchen window in the air shaft on its
  // own floor and the brick across from it, spilling out into the yard.
  pool(-2.24, 1.75, -11.085, 2.3, pi);
  pool(-2.24, 0.005, -11.85, 2.4);
  pool(4.0, 0.006, -12.35, 1.9);
  pool(3.21, 1.4, -12.35, 2.2, pi / 2);
  pool(4.0, 0.0065, -11.2, 1.4);
  // Luca's kitchen behind the back door: light under the door and round
  // its edges on the step, and the extract fan breathing steam above it.
  pool(-3.06, 0.004, -11.45, 1.9);
  pool(-3.06, 0.0045, -11.3, 1.1);
  plane(-3.06, 0.012, -11.105, 0.86, 0.012, 0xffc07a, 'white', 0, -pi / 2, 0, 'glow');
  box(-4.15, 2.45, -11.15, 0.34, 0.34, 0.14, 0x6f716c, 'white', 0, 0, 0, 'metal');
  for (let k = 0; k < 5; k++) box(-4.15, 2.33 + k * 0.06, -11.225, 0.3, 0.012, 0.02, 0x4a4b48, 'white', 0, -0.5, 0);
  box(-4.15, 2.45, -11.08, 0.2, 0.2, 0.01, 0x2a2a28, 'white');
  steam(-4.15, 2.5, -11.28, 1.3);
  steam(-3.95, 2.6, -11.32, 0.9);
  // The ground: old brick under the table, gravel under the herbs, stones
  // from the door to the table, a puddle, fig leaves, bark from the block.
  bricks(-1.45, -14.55, 2.7, 2.5, 0.2);
  gravel(-4.62, -13.25, -4.62, -17.1, 0.66);
  // Clear of the door: the smallest visitors come out under it in a
  // straight line, and a stone 12 mm proud is a wall to them.
  steppers([[-3.0, -12.4], [-2.5, -13.45]], 4791);
  puddle(0.3, -12.95, 0.65, 4792);
  mossJoints(18, 13, -5, -2.6, 4793);
  const fig = [0xc9a032, 0xa8832a, 0x8a6a2a, 0xd8b84a, 0x6e5a2a];
  drift(1.9, -15.3, 1.1, 0.3, 50, 4794, fig);
  drift(-4.4, -17.6, 0.5, 0.25, 30, 4795, fig);
  drift(4.4, -17.55, 0.5, 0.3, 30, 4796, fig);
  drift(-0.75, -12.35, 0.55, 0.5, 40, 4797, [0x5a3a26, 0x7a5a3e, 0xc7a070]);
  // Laying down the hand that was left standing shows what Gio held.
  const prior = gio.then;
  gio.then = (open, audio, notify) => {
    prior?.(open, audio, notify);
    if (open && !gio.told) {
      gio.told = true;
      worked.listen?.('egg', { id: 'gio-47', name: 'Double six', line: 'You turned over the hand left on the staff table behind Luca\'s: Gio was sitting on the double six.' });
    }
  };
}
