import { gardenSnail } from '../assets/sapling.js';
import { ribbon } from '../assets/minuscule.js';
import { loft } from '../assets/profiles.js';
import { vessel } from '../assets/miniatures.js';
// The back yard of 50 Hudson (Lenox Books; Artie North, Gia and Gita, Dee
// Ruiz above). Yard frame: x across the lot, -5 the fence to 48 on the
// south, +5 the brick wall on the north; z from the rear wall (-11) to the
// back wall (-17.87). See agents/claude/lore/yards-plan.md.
//
// The shop uses the near half: a reading bench on the fence, and a rack of
// books drying out after a leak at an estate on Bank Street. A path of old
// millstone pavers runs from the door round the birches and along the back
// wall to a gate in a screen of shutters. Behind the screen, in the north
// corner, is the dwarf bamboo the shop's founder planted in 1972: knee high,
// a forest at 7 cm, with a bench, a lamp and a deer-scarer in it.
import { box, add, solid, plane, group, pole, ball, ring, line, pi, canvas, capture, tintPart } from '../render.js';
import { blade, creeper, fern } from '../vines.js';
import { variation } from '../street-trees.js';
import { mover, swing, slide, worked } from '../works.js';
import { touch } from '../touch.js';
import { silver } from '../moss.js';
import { write } from '../handwriting.js';
import { peg } from '../drying.js';
import { pot } from './yard-44.js';
import { floorPool, wallPool, doorLampPools } from './pools.js';

const { sin, cos, hypot, min } = Math;
const shutterGreen = [0x9fb4a4, 0x93a898, 0xaabba8, 0x8ca290],
  culmGreens = [0x7c8f3e, 0x6b8236, 0x8f9a48, 0x5d7431, 0xa39a52],
  leafGreens = [0x3f6a34, 0x4f7a39, 0x2f5a2e, 0x5d8a3e, 0x6f9446, 0xd2caa0],
  stoneGrey = [0x8f8b84, 0x7f7b74, 0x9c968c, 0x86827a];

// The screen and the grove. Screen A along z -14.95 from x 1.0 to the wall,
// screen B along x 1.0 back to z -16.62, then the gate to the back wall.
const grove = { x0: 1.06, x1: 4.84, z0: -15.02, z1: -17.84 };
const gate = { x: 1.0, z0: -16.66, z1: -17.8 };
// The full-size way through the grove, from the gate to the stone bench.
const walk = [
  [0.5, -17.2],
  [1.5, -17.22],
  [2.35, -16.75],
  [3.15, -16.2],
  [3.95, -16.25],
];
// The 7 cm trail that leaves it and winds through the thick of the canes.
const trail = [
  [2.35, -16.75],
  [2.0, -16.1],
  [1.55, -15.55],
  [2.2, -15.3],
  [2.9, -15.5],
  [3.5, -15.3],
  [4.2, -15.45],
];
const bench = { x: 4.5, z: -16.5 };
const basin = { x: 3.55, z: -17.4 };
const lamp = { x: 4.8, y: 1.32, z: -15.55 };

function nearPath(path, x, z) {
  let best = 9;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1],
      [bx, bz] = path[i];
    const dx = bx - ax,
      dz = bz - az,
      t = Math.max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = min(best, hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}

// Old louvred shutters out of the shop's front, wired post to post.
function shutters() {
  const r = variation(5003);
  const panel = (x, z, yaw, w, k) =>
    group(x, 0, z, yaw, () => {
      const c = shutterGreen[k % 4];
      for (const s of [-1, 1]) box((s * (w - 0.05)) / 2, 0.98, 0, 0.05, 1.86, 0.035, c, 'wood');
      for (const y of [0.1, 0.95, 1.88]) box(0, y, 0, w, 0.06, 0.035, c, 'wood');
      for (let j = 0; j < 44; j++) {
        const y = j < 21 ? 0.15 + j * 0.037 : 0.996 + (j - 21) * 0.037;
        if (y > 1.84) break;
        box(0, y, 0, w - 0.08, 0.032, 0.008, j === 7 && k === 2 ? 0x9a9488 : c, 'wood', 0, 0.55);
      }
      // A hinge pin and a lost slat.
      box((-w + 0.02) / 2, 1.5, 0.02, 0.02, 0.07, 0.01, 0x6a5a48, 'white', 0, 0, 0, 'metal');
    });
  // Screen A, five leaves, staggered a few centimetres like a folded screen.
  for (let k = 0; k < 5; k++) panel(1.4 + k * 0.76, -14.95 + (k % 2) * 0.03, r(-0.02, 0.02), 0.74, k);
  solid(2.93, 0.98, -14.95, 3.86, 1.9, 0.07);
  // Screen B, two leaves, to the gate post.
  for (let k = 0; k < 2; k++) panel(1.0, -15.36 - k * 0.65, pi / 2, 0.64, k + 2);
  solid(1.0, 0.98, -15.8, 0.07, 1.9, 1.7);
  // Posts.
  for (const [x, z] of [
    [1.0, -14.95],
    [1.0, -16.66],
    [1.0, -17.82],
  ]) {
    box(x, 1.0, z, 0.08, 2.0, 0.08, 0x5a4a3a, 'wood');
    solid(x, 1.0, z, 0.08, 2.0, 0.08);
  }
  // Hops gone brown on screen A's face, a hand's width of green at the foot.
  for (let k = 0; k < 4; k++) group(1.3 + k * 0.95, 0, -14.9, 0, () => creeper(0, 0, 0, 1.9, 5010 + k, k % 2 === 0));
}

// The wicket into the grove. Its latch is the reason for the sign.
function wicket() {
  const w = gate.z0 - gate.z1;
  swing(
    gate.x,
    0,
    gate.z0,
    -1.75,
    {
      title: ['Open the gate', 'Close the gate'],
      sound: 'door',
      kind: 'gate',
      time: 0.7,
      reach: 1.8,
      shut: [gate.x, 0.66, (gate.z0 + gate.z1) / 2, 0.06, 1.04, w],
      then(open) {
        worked.listen?.('yard-gate', { yard: 50, open });
      },
    },
    () =>
      group(gate.x, 0, gate.z0, pi / 2, () => {
        // Pickets on two rails, the bottom ones stopping short for the cats.
        for (let j = 0; j < 9; j++)
          box(0.06 + j * 0.122, 0.66, 0, 0.075, 1.02 - (j % 2) * 0.05, 0.022, 0xc8c4b0, 'wood');
        for (let j = 0; j < 9; j++) {
          const x = 0.06 + j * 0.122;
          box(x, 1.171 - (j % 2) * 0.025, 0, 0.074, 0.002, 0.021, 0xb19f80, 'white');
          for (const y of [0.34, 0.98])
            add('pole', x, y, -0.011, 0.01, 0.004, 0.01, 0x5d5443, 'white', pi / 2, 0, 0, 'metal');
        }
        for (const y of [0.34, 0.98]) box(w / 2, y, 0.02, w - 0.02, 0.07, 0.022, 0xb8b4a0, 'wood');
        line(0.06, 0.34, 0.03, w - 0.06, 0.98, 0.03, 0.012, 0x7a8a76, 'pole', 'wood');
        // A thumb latch and a bit of string to lift it from the far side.
        box(w - 0.05, 0.92, 0.04, 0.09, 0.016, 0.012, 0x3a3632, 'white', 0, 0, 0, 'metal');
        line(w - 0.05, 0.92, -0.02, w - 0.08, 0.7, -0.03, 0.0015, 0xd8cfb0, 'twig');
      }),
  );
}

// Pavers: worn millstone rounds and old flags, set in thyme and moss.
function path() {
  const r = variation(5005);
  const way = [
    [-3.8, -12.1],
    [-3.6, -12.75],
    [-3.45, -13.4],
    [-3.3, -14.05],
    [-3.1, -14.7],
    [-2.8, -15.3],
    [-2.3, -15.85],
    [-1.75, -16.3],
    [-1.1, -16.7],
    [-0.45, -17.0],
    [0.2, -17.15],
    [0.75, -17.22],
    // Through the gate, the grove's own stones, smaller.
    [1.45, -17.24],
    [2.0, -17.0],
    [2.5, -16.68],
    [3.0, -16.35],
    [3.55, -16.18],
    [4.05, -16.3],
  ];
  way.forEach(([x, z], i) => {
    const inside = x > 1.2;
    const rad = inside ? r(0.15, 0.19) : r(0.21, 0.26),
      c = stoneGrey[i % 4];
    pole(x, 0.012, z, rad, 0.024, c, 'stone');
    // The worn dish in the middle of each, darker.
    pole(x + r(-0.02, 0.02), 0.0245, z + r(-0.02, 0.02), rad * 0.62, 0.001, c - 0x0a0a0a, 'stone', 'dew');
    // Thyme and moss round the edge.
    for (let k = 0; k < (inside ? 6 : 10); k++) {
      const a = r(0, 2 * pi),
        d = rad + r(0.01, 0.06);
      if (k % 2) silver(x + d * cos(a), 0.001, z + d * sin(a), r(0.02, 0.05), r(0.015, 0.04), 0.012, [0x5d7a2a, 0x4d6420, 0x6f8a36][k % 3]);
      else blade(x + d * cos(a), 0.003, z + d * sin(a), r(0.03, 0.05), 0.012, a, -1.3, 0x6b7f56, 'lanceolate');
    }
  });
}

// The dwarf bamboo. Culms are trunks at 7 cm, spaced so a small visitor
// can walk among them, and kept off the full-size way and the trail.
function bamboo() {
  const r = variation(5021);
  const culms = [];
  for (let n = 0; n < 3000 && culms.length < 330; n++) {
    const x = r(grove.x0 + 0.05, grove.x1 - 0.04),
      z = r(grove.z1 + 0.05, grove.z0 - 0.05);
    const dw = nearPath(walk, x, z),
      dt = nearPath(trail, x, z);
    if (dw < 0.36 || dt < 0.07) continue;
    if (hypot(x - bench.x, z - bench.z) < 0.55 || hypot(x - basin.x, z - basin.z) < 0.45) continue;
    if (culms.some(([u, v]) => hypot(u - x, v - z) < 0.065)) continue;
    // Taller toward the walls, low where it meets the path.
    const h = min(1.15, 0.3 + dw * 0.7 + r(-0.12, 0.18));
    culms.push([x, z, h]);
  }
  // A pair of low path lights tucked clear of the small trail. Kept
  // separate from the hurricane lamp, which can be turned down.
  for (const [x, z] of [[1.54, -16.62], [3.17, -16.89]]) {
    pole(x, .035, z, .086, .07, 0x595743, 'stone');
    pole(x, .14, z, .029, .17, 0x453628, 'wood');
    pole(x, .212, z, .077, .023, 0x443d31);
    pole(x, .275, z, .057, .105, 0xffdd99, 'white', 'glow');
    for (let i = 0; i < 6; i++)
      pole(x + .06 * cos(i * pi / 3), .276, z + .06 * sin(i * pi / 3), .005, .119, 0x382b20);
    add('cap', x, .351, z, .194, .061, .194, 0x38483f, 'white', 0, 0, 0, 'metal');
    ball(x, .395, z, .032, .041, .032, 0x594129);
  }
  for (const [x, z, h] of culms) {
    if (hypot(x - 1.54, z + 16.62) < .13 || hypot(x - 3.17, z + 16.89) < .13) continue;
    const lean = r(-0.12, 0.12),
      tip = [x + lean, h, z + r(-0.12, 0.12)],
      c = culmGreens[Math.floor(r(0, 5))];
    const rad = 0.0037 + h * 0.0038;
    // Pale dry sheaths at the foot of the cane.
    for (let j = 0; j < 3; j++)
      blade(x, .003, z, .043 + h*.024, rad*1.8, 2.094*j+lean*21, -1.19,
        [0x978248,0x796438,0xaf945e][j], 'lanceolate');
    const nodes = Math.max(3, Math.round(h / 0.11));
    let px = x,
      py = 0,
      pz = z;
    for (let k = 1; k <= nodes; k++) {
      const t = k / nodes,
        bend = t * t;
      const nx = x + (tip[0] - x) * bend,
        ny = h * t,
        nz = z + (tip[2] - z) * bend;
      line(px, py, pz, nx, ny, nz, rad * (1 - 0.4 * t), c, 'twig');
      // A node ring on the lower culm, where it can be seen at 7 cm.
      if (k < 4) ring(nx, ny, nz, rad * (1.03 - .38*t), rad * .28, 0xb1a265, pi / 2, 0, 'sprig');
      // Leaves in fans from the upper nodes.
      if (t > 0.25) {
        const fan = t > 0.7 ? 6 : 3;
        const direction = x * 76 + z * 34 + k * 2.4;
        const endX = nx + .066 * sin(direction), endZ = nz + .066 * cos(direction);
        line(nx, ny, nz, endX, ny + .038, endZ, rad*.28, c, 'twig');
        for (let j = 0; j < fan; j++) {
          const len = r(0.11, 0.2) * (0.75 + h * 0.25);
          blade(
            endX,
            ny + .038,
            endZ,
            len,
            len * 0.18,
            direction + r(-1.44, 1.44),
            r(-0.25, 0.35),
            leafGreens[Math.floor(r(0, 6))],
            'lanceolate',
            r(-0.3, 0.3),
          );
        }
      }
      px = nx;
      py = ny;
      pz = nz;
    }
  }
  // Last year's leaves under it, pale and curled, and moss by the wall.
  for (let k = 0; k < 420; k++) {
    const x = r(grove.x0, grove.x1),
      z = r(grove.z1, grove.z0);
    if (nearPath(walk, x, z) < 0.25) continue;
    const d = r(0.05, 0.09);
    plane(x, r(0.001, 0.004), z, d, d, [0xa89a62, 0x8a7a4a, 0xb8a878, 0x6a6a3a][k % 4], 'maple', r(0, 2 * pi), -pi / 2, 0, 'petal');
  }
  for (let k = 0; k < 70; k++) {
    const a = r(0, pi / 2),
      d = r(0, 0.6) ** 1.4;
    const s = r(0.01, 0.04);
    silver(4.84 - d * cos(a), 0.001, -17.84 + d * sin(a), s, s * r(0.6, 1), s * 0.5, [0x5d7a2a, 0x6f8a36, 0x4d6420][k % 3]);
  }
}

// A slab bench in the corner, the shop's blanket folded on it.
function stoneBench() {
  group(bench.x, 0, bench.z, pi / 2, () => {
    box(0, 0.42, 0, 1.15, 0.07, 0.4, 0x9a958c, 'stone');
    for (const s of [-1, 1]) box(0.42 * s, 0.2, 0, 0.16, 0.39, 0.32, 0x847f76, 'stone');
    box(0.25, 0.48, 0.02, 0.36, 0.05, 0.3, 0x6a3a32, 'velvet');
    box(0.25, 0.51, 0.02, 0.34, 0.012, 0.28, 0x7a4a3a, 'velvet');
    // A tin mug, cold, and the window envelope used as a bookmark.
    vessel(-0.3, 0.465, 0.05, 0.035, 0.08, 0xe8e2d4, 'mug', 'metal');
    ring(-0.26, 0.506, 0.05, 0.018, 0.004, 0xe8e2d4, 0, 0, 'metal');
    ring(-0.3, 0.544, 0.05, 0.033, 0.002, 0x354258, pi / 2, 0, 'metal');
    pole(-0.3, 0.54, 0.05, 0.03, 0.002, 0x3a2418, 'white', 'dew');
  });
  solid(bench.x, 0.23, bench.z, 0.4, 0.46, 1.15);
}

// The hurricane lamp on a hook in the brick, above the bench.
function lantern() {
  const { x, y, z } = lamp;
  line(x + 0.04, y + 0.28, z, x - 0.02, y + 0.26, z, 0.004, 0x2a2622, 'pole', 'white', 'metal');
  line(x - 0.02, y + 0.26, z, x - 0.02, y + 0.2, z, 0.002, 0x2a2622, 'twig');
  pole(x - 0.02, y + 0.02, z, 0.05, 0.03, 0x8a2a22, 'white', 'metal');
  pole(x - 0.02, y + 0.18, z, 0.03, 0.02, 0x8a2a22, 'white', 'metal');
  vessel(x - 0.02, y + 0.033, z, 0.041, 0.14, 0xe8eee8, 'tin', 'bottleglass');
  pole(x - 0.02, y + 0.044, z, 0.022, 0.018, 0x865124, 'white', 'metal');
  pole(x - 0.02, y + 0.06, z, 0.004, 0.023, 0xa99168);
  ring(x - 0.02, y + 0.2, z, 0.04, 0.003, 0x2a2622, 0, 0, 'metal');
  let lit = true;
  const flame = capture(() => {
    ball(x - 0.02, y + 0.09, z, 0.018, 0.04, 0.018, 0xffc874, 'white', 'glow');
    plane(x - 0.02, y + 0.09, z, 0.03, 0.05, 0xffffff, 'white', pi / 2, 0, 0, 'fire');
    wallPool(4.835, 1.15, -15.7, 1.8, 1.9, 0x7a4c1a, -pi / 2);
    floorPool(4.2, 0, -15.9, 2.2, 2.0, 0x5a3814);
    floorPool(bench.x, 0.46, bench.z, 0.6, 1.3, 0x5a3814);
  });
  touch(
    x - 0.02,
    y + 0.1,
    z,
    0.1,
    1.7,
    () => (lit ? 'Turn down the lamp' : 'Light the lamp'),
    (audio) => {
      lit = !lit;
      for (const p of flame) tintPart(p, lit ? 1 : 0.0);
      audio.hand(lit ? 'key' : 'metal', lit);
      worked.listen?.('lamp', { yard: 50, on: lit });
    },
  );
}

// A deer-scarer on the stone basin: a cane rocks under the spout, fills,
// tips, and knocks on the stone. Touched, it tips once and comes back.
function scarer() {
  const { x, z } = basin;
  vessel(x, 0, z, 0.28, 0.28, 0x8a867e, 'bowl', 'lit', 'stone');
  pole(x, 0.27, z, 0.22, 0.004, 0x5a6a64, 'white', 'dew');
  for (let k = 0; k < 6; k++)
    ball(x + 0.15 * cos(k * 1.1), 0.27, z + 0.12 * sin(k * 1.1), 0.05, 0.02, 0.04, 0x3a4a2a, 'white', 'sprig');
  solid(x, 0.14, z, 0.5, 0.28, 0.46);
  // The feed: a cane pipe out of the back wall, the pump cord down the brick.
  line(x - 0.05, 0.62, -17.84, x - 0.05, 0.62, z, 0.014, 0xa89a5a, 'pole', 'white');
  line(x - 0.05, 0.62, -17.84, x - 0.05, 0.02, -17.84, 0.004, 0x1f1d1b, 'twig');
  // The frame: two forked stakes.
  const px = x + 0.24;
  for (const s of [-1, 1]) line(px, 0, z + 0.06 * s, px, 0.5, z + 0.06 * s, 0.01, 0x8a7a4a, 'twig');
  line(px, 0.42, z - 0.07, px, 0.42, z + 0.07, 0.004, 0x5a4a3a, 'pole', 'white', 'metal');
  mover(
    px,
    0.42,
    z,
    (m, s) => m.makeRotationZ(0.55 * sin(pi * s)),
    {
      title: ['Tip the cane', 'Tip the cane'],
      sound: 'thud',
      kind: 'scarer',
      time: 1.4,
      reach: 1.6,
      hit: [x, 0.5, z, 0.6, 0.25, 0.2],
      then(_, audio) {
        audio.hand('thud');
        worked.listen?.('scarer', { yard: 50 });
      },
    },
    () => {
      // The cane, open at the spout end, its node closing the far end.
      line(
        px - 0.3,
        0.5,
        z,
        px + 0.16,
        0.38,
        z,
        0.022,
        0xb8a65e,
        loft(
          'bambooSpout',
          [
            [-0.5, 0.5],
            [0.5, 0.5],
            [0.5, 0.41],
            [-0.5, 0.41],
            [-0.5, 0.5],
          ],
          18,
        ),
        'white',
      );
      ring(px - 0.3, 0.5, z, 0.022, 0.003, 0x8a7a3a, 0, pi / 2);
      ring(px + 0.02, 0.42, z, 0.024, 0.003, 0x8a7a3a, 0, pi / 2);
    },
  );
  // The stone it knocks on.
  ball(px + 0.18, 0.06, z, 0.12, 0.12, 0.1, 0x6e6a62, 'stone');
}

// The bookshop's bench on the fence, with a reader just gone in.
function readingBench() {
  const x = -4.55,
    z = -15.25;
  group(x, 0, z, pi / 2, () => {
    box(0, 0.44, 0, 1.4, 0.04, 0.38, 0x7a6248, 'wood');
    box(0, 0.8, -0.18, 1.4, 0.3, 0.03, 0x6e5840, 'wood', 0, -0.12);
    for (const s of [-1, 1]) {
      box(0.64 * s, 0.22, 0, 0.05, 0.44, 0.36, 0x5e4a36, 'wood');
      box(0.64 * s, 0.6, -0.17, 0.05, 0.4, 0.04, 0x5e4a36, 'wood');
    }
    // A cushion with the dent in it, and a cardigan over the arm.
    box(-0.2, 0.47, 0.01, 0.48, 0.035, 0.34, 0x6e7a5a, 'velvet');
    box(-0.2, 0.488, 0.02, 0.3, 0.006, 0.22, 0x5e6a4c, 'velvet');
    box(0.64, 0.67, 0, 0.068, 0.038, 0.37, 0x5e4938, 'wood');
    box(0.64, 0.561, 0.15, 0.044, 0.215, 0.046, 0x5e4938, 'wood');
    group(0.64, 0.693, 0, 0, () => {
      for (let j = 0; j < 16; j++) {
        ribbon(
          'cardiganFold' + j,
          18,
          (t, s) => {
            const v = (s + j) / 16,
              a = pi * t;
            return [
              0.075 * cos(a) + 0.007 * sin(v * 25),
              -0.38 * Math.abs(2 * t - 1) ** 3 + 0.007 * sin(v * 25 + 3 * t),
              v * 0.34 - 0.17,
            ];
          },
          j % 4 ? 0x9a8565 : 0x876e54,
        );
      }
      add('ball', 0.082, -0.233, 0.06, 0.066, 0.386, 0.078, 0x998465, 'white', -0.28, 0, 0, 'velvet');
    });
    // A pencil and the stamp pad from the desk.
    line(0.25, 0.462, 0.1, 0.38, 0.462, 0.05, 0.0035, 0xd9a33a);
    box(0.4, 0.468, -0.08, 0.1, 0.016, 0.06, 0x2a2a3a, 'white', 0, 0, 0, 'metal');
  });
  solid(x, 0.23, z, 0.38, 0.46, 1.4);
  // The book, face down and open on the seat; turned over, it is a ledger
  // of the Bank Street boxes in pencil.
  const bx = x + 0.02,
    bz = z + 0.2,
    by = 0.491 + 0.0103;
  mover(
    bx,
    by,
    bz,
    (m, s) => {
      // Lift by at least the sweep of the longer edge about the spine.
      m.makeRotationZ(-pi * s);
      m.setPosition(0, 0.19 * sin(pi * s), 0);
    },
    {
      title: ['Turn the book over', 'Put the book face down'],
      sound: 'paper',
      kind: 'book',
      time: 0.75,
      reach: 1.5,
    },
    () => {
      group(bx, by, bz, 0, () => {
        for (const s of [-1, 1]) {
          box(0.073 * s, -0.0015, 0, 0.145, 0.017, 0.22, 0xf0e8d4);
          box(0.075 * s, 0.0085, 0, 0.15, 0.003, 0.225, 0x2a4a5a);
        }
        box(0, 0.004, 0, 0.005, 0.012, 0.225, 0x243745);
        plane(-0.073, -0.0103, 0, 0.14, 0.2, 0xffffff, 'y50list', 0, pi / 2, pi, 'sign');
      });
    },
  );
}

// Fourteen books from Bank Street, fanned open on a baker's rack to dry,
// paper towel between the leaves, more pegged on a line.
function dryingRack() {
  const r = variation(5031);
  const x = 2.55,
    z = -14.68;
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      line(x + 0.6 * s, 0, z + 0.18 * t, x + 0.6 * s, 1.5, z + 0.18 * t, 0.009, 0x4a4a46, 'pole', 'white', 'metal');
  const covers = [0x2a4a6a, 0x7a2a22, 0x2f4a32, 0x8a7a5a, 0x1d1d22, 0x6a5a8a, 0x9a6a3a];
  for (let k = 0; k < 4; k++) {
    const y = 0.12 + k * 0.42;
    for (const side of [-1, 1])
      line(x + side * 0.6, y, z - 0.18, x + side * 0.6, y, z + 0.18, 0.006, 0x63635c, 'pole', 'white', 'metal');
    for (let j = 0; j < 8; j++)
      line(x - 0.6, y, z - 0.17 + j * 0.05, x + 0.6, y, z - 0.17 + j * 0.05, 0.003, 0x5a5a56, 'pole', 'white', 'metal');
    if (k === 0) continue;
    const n = 4 + (k % 2);
    for (let j = 0; j < n; j++) {
      const bx = x - 0.48 + j * (0.96 / (n - 1)),
        c = covers[(k * 3 + j) % 7],
        spread = r(0.45, 0.8),
        hgt = r(0.17, 0.24);
      group(bx, y + 0.004, z, r(-0.15, 0.15), () => {
        for (const s of [-1, 1]) {
          // Cover and page block, fanned about the spine.
          box(s * 0.04, hgt / 2, 0, 0.004, hgt, 0.15, c, 'white', 0, 0, s * spread);
          for (let p = 0; p < 4; p++)
            box(
              s * (0.015 + p * 0.006),
              hgt / 2 - 0.004,
              0,
              0.002,
              hgt - 0.01,
              0.14,
              p % 2 ? 0xe8dcc0 : 0xd8ccae,
              'white',
              0,
              0,
              s * spread * (0.25 + p * 0.18),
            );
        }
        // A sheet of paper towel standing out of the leaves.
        if (j % 2) box(0.004, hgt * 0.55, 0.01, 0.002, hgt * 0.6, 0.13, 0xf4f2ec, 'white', 0, 0, 0.1);
      });
    }
  }
  solid(x, 0.75, z, 1.24, 1.5, 0.4);
  // The tag tied to the rack.
  line(x + 0.6, 1.2, z - 0.19, x + 0.62, 1.08, z - 0.2, 0.0008, 0xd8cfb0, 'twig');
  plane(x + 0.62, 1.03, z - 0.205, 0.075, 0.13, 0xffffff, 'y50tag', pi, 0, 0.05, 'sign');
  // The line from the shutters to the drainpipe, pages pegged on it.
  const a = [1.0, 1.78, -14.92],
    b = [4.74, 2.1, -11.2];
  line(...a, ...b, 0.0015, 0xd8d2c0, 'twig');
  for (let k = 1; k < 8; k++) {
    const t = k / 8 + r(-0.02, 0.02),
      p = a.map((u, i) => u + t * (b[i] - u) - (i === 1 ? 0.18 * 4 * t * (1 - t) : 0));
    const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) + pi / 2;
    plane(
      p[0],
      p[1] - 0.11,
      p[2],
      0.15,
      0.22,
      k % 3 ? 0xece2c8 : 0xe2d4b0,
      'white',
      yaw,
      0,
      r(-0.05, 0.05),
      'porcelain',
    );
    // A tide line across each, where the water got to.
    plane(p[0] + 0.001, p[1] - 0.17, p[2], 0.15, 0.06, 0xc8b48a, 'white', yaw, 0, 0, 'porcelain');
    group(p[0], p[1] - 0.005, p[2], yaw + pi / 2, () => peg(0, 0, 0));
  }
}

// The loose brick in the corner, behind the lamp. In the tin behind it, the
// nursery's bill for the bamboo.
function looseBrick() {
  const x = 4.86,
    y = 0.68,
    z = -16.08;
  // The hole, dark, and the tin in it.
  box(x + 0.107, y, z, 0.006, 0.065, 0.2, 0x231710);
  for (const side of [-1, 1]) {
    box(x + 0.059, y + 0.031 * side, z, 0.099, 0.004, 0.2, 0x362920);
    box(x + 0.059, y, z + 0.095 * side, 0.099, 0.06, 0.009, 0x292017);
  }
  group(x + 0.05, y - 0.01, z, 0, () => {
    box(0, 0, 0, 0.06, 0.03, 0.1, 0x8a6a3a, 'white', 0, 0, 0, 'metal');
    plane(0, 0.0155, 0, 0.055, 0.09, 0xffffff, 'y50bill', pi / 2, -pi / 2, 0, 'sign');
  });
  let found = false;
  slide(
    x,
    y,
    z,
    [-0.16, 0, 0],
    {
      title: ['Pull the loose brick', 'Push the brick back'],
      sound: 'thud',
      kind: 'brick',
      time: 0.5,
      reach: 1.4,
      then(open) {
        if (open && !found) {
          found = true;
          worked.listen?.('egg', {
            id: 'y50brick',
            name: 'The loose brick',
            line: 'Pulled a loose brick in the bamboo corner behind Lenox Books and found the nursery bill for the bamboo.',
          });
        }
      },
    },
    () => box(x - 0.02, y, z, 0.1, 0.066, 0.2, 0x9a4a36, 'stone'),
  );
}

// The shop's papers on one sheet: Gita's tag (left), the pencil list in the
// book (middle), the nursery bill from 1972 (right).
function sheet() {
  // Gita's tag on the rack: manila, string hole.
  canvas(
    'y50tag',
    150,
    260,
    (c, w, h) => {
      c.fillStyle = '#d9c08a';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f4efe2';
      c.beginPath();
      c.arc(w / 2, 16, 7, 0, 2 * pi);
      c.fill();
      let y = 40;
      for (const t of ['Bank St. estate', 'water from above', 'Oct 26 · 14 vols.', 'Towel every 20 pp.', 'Turn Fri a.m.', 'Do NOT stack.', 'Atlas stuck 41–60,', 'leave it. — Gita']) {
        write(c, t, 8, y, { who: 'gita', px: 15, color: '#22304a', width: 140 });
        y += 27;
      }
    },
    false,
    150 * 260,
  );
  // The endpaper of the book on the bench: a pencil list.
  canvas(
    'y50list',
    240,
    340,
    (c, w, h) => {
      c.fillStyle = '#efe6cf';
      c.fillRect(0, 0, w, h);
      let y = 34;
      for (const t of ['Bank St. — 3 boxes', 'Box 1 dry. Shelve', 'Box 2 rack, 14', 'Box 3 mould — ask', '  Dee re: photos', 'Offer $340 the lot?', 'Mrs. Kahn says no', 'to the Audubon.']) {
        write(c, t, 12, y, { who: 'artie', px: 17, tool: 'pencil', color: '#55534e', width: 220 });
        y += 38;
      }
    },
    false,
    240 * 340,
  );
  // The nursery's bill, its head printed, filled in by hand.
  canvas(
    'y50bill',
    240,
    360,
    (c, w, h) => {
      c.fillStyle = '#ece4cc';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#4a3a2a';
      c.font = 'bold 17px Georgia';
      c.textAlign = 'center';
      c.fillText('HOSHINO NURSERY', w / 2, 28);
      c.font = '12px Georgia';
      c.fillText('Route 46 · Totowa, N.J.', w / 2, 46);
      c.fillText('Bamboos · Maples · Dwarf Conifers', w / 2, 62);
      c.fillRect(10, 72, w - 20, 1);
      c.textAlign = 'left';
      let y = 100;
      for (const t of ['May 6, 1972', 'Lenox Book Shop, Hudson St.', 'Sasa veitchii 3 @ 1.50 — 4.50', 'Pleioblastus pygmaeus', '   2 @ 1.25 — 2.50', '              7.00', 'Shade. Keep wet the first', 'summer. It will run.', 'Paid, thank you — K. Hoshino']) {
        write(c, t, 10, y, { who: 'K. Hoshino', px: 15, color: '#2a3a6a', width: 225 });
        y += 29;
      }
    },
    false,
    240 * 360,
  );
}

// Pots by the door and along the fence: the shop's, a few of the flats'.
function pots() {
  const r = variation(5041);
  const kinds = ['geranium', 'rosemary', 'thyme', 'succulent', 'grass', 'spent', 'cutting'];
  // A crowd at the door's left, kept off its swing.
  for (let i = 0; i < 9; i++) pot(r, -2.95 + (i % 3) * 0.28, -11.35 - Math.floor(i / 3) * 0.3, r(0.11, 0.24), kinds[i % 7], 0, i % 4 === 0);
  // Down the fence below the bench, small to large.
  for (let i = 0; i < 6; i++) pot(r, -4.72, -16.15 - i * 0.28, 0.12 + i * 0.03, kinds[(i + 2) % 7], 0, i % 2 === 0);
  // By the screen's foot on the yard side, beside the rack.
  for (let i = 0; i < 4; i++) pot(r, 3.35 + i * 0.25, -14.72, r(0.1, 0.18), kinds[(i + 4) % 7], 0, false);
}

// The cats' way at 34 cm: the gap from 48, a stone set as a step under it,
// and the worn line across to the birches. At 8 mm, a saucer of water.
function smallWorlds() {
  const r = variation(5051);
  // Grey fur caught on the board end over the gap (the gap is 48's fence).
  for (let k = 0; k < 6; k++)
    line(
      -4.95,
      0.15,
      -14.3 + k * 0.004,
      -4.93 + r(-0.01, 0.01),
      0.13 + r(0, 0.02),
      -14.3 + k * 0.005,
      0.0006,
      0x8a847a,
      'twig',
      'white',
      'fur',
    );
  // A run of pressed-flat leaves where the cats go, cleaner flags either side.
  for (let k = 0; k < 18; k++) {
    const t = k / 18;
    plane(
      -4.5 + t * 1.6 + r(-0.05, 0.05),
      0.0012,
      -14.3 - t * 2.6 + r(-0.05, 0.05),
      0.05,
      0.05,
      0x6a5a3a,
      'maple',
      r(0, 6),
      -pi / 2,
      0,
      'petal',
    );
  }
  // A saucer under the last fence pot, holding rain, a leaf afloat.
  pole(-4.4, 0.004, -17.6, 0.12, 0.006, 0x9a5a3e, 'stone', 'porcelain');
  pole(-4.4, 0.0075, -17.6, 0.105, 0.001, 0x6a7a7e, 'white', 'dew');
  plane(-4.37, 0.0085, -17.58, 0.056, 0.049, 0xd0b03a, 'maple', 0.7, -pi / 2, 0, 'petal');
  // A snail on the screen's foot and its silver going up a slat.
  group(4.5, 0, -14.9, 0, () => {
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      plane(0.1 * sin(t * 4), 0.04 + t * 0.4, 0.004, 0.007, 0.02, 0xc8d2d4, 'white', 0, 0, 0.5 * cos(t * 4), 'dew');
    }
    group(0.1 * sin(4), 0.44, 0.004, 0, () => gardenSnail(0, 0, 0, pi), 1, pi / 2);
  });
}

// Ferns and hellebores along the back wall and the fence, the path's edge.
function borders() {
  for (const [x, z, h, seed] of [
    [-1.5, -17.55, 0.55, 5061],
    [-0.8, -17.6, 0.45, 5062],
    [-0.1, -17.55, 0.6, 5063],
    [0.55, -17.6, 0.4, 5064],
    [-4.6, -13.3, 0.5, 5065],
    [-4.55, -12.7, 0.42, 5066],
    [-2.0, -17.6, 0.38, 5067],
    [-1.25, -16.05, 0.3, 5068],
    [-2.4, -14.9, 0.34, 5069],
  ])
    fern(x, 0, z, h, seed, seed % 3 === 0);
}

// The ground: a bed cut into the flags either side of the path, brick
// edged, thyme, moss and hellebores in it; earth under the bamboo; leaves
// drifted in the corners; a puddle by the bins.
function ground() {
  const r = variation(5071);
  // The grove floor: earth, not flags.
  plane(
    (grove.x0 + grove.x1) / 2,
    0.0012,
    (grove.z0 + grove.z1) / 2,
    grove.x1 - grove.x0,
    grove.z0 - grove.z1,
    0x594334,
    'humus',
    0,
    -pi / 2,
  );
  for (let i = 0; i < 65; i++) {
    const t = i / 64;
    add(
      'pebble',
      grove.x0 + (grove.x1 - grove.x0) * t,
      0.002,
      grove.z0,
      0.125,
      0.013,
      0.071 + 0.041 * sin(i * 3.62),
      0x453325,
      'humus',
      0,
      i,
    );
  }
  // Two beds cut into the paving, right of the path from the door, and
  // between the path and the back wall.
  const beds = [
    [-1.45, -13.6, 2.6, 2.3],
    [0.05, -15.3, 1.6, 1.2],
  ];
  for (const [cx, cz, w, d] of beds) {
    plane(cx, 0.0015, cz, w, d, 0x34281c, 'white', 0, -pi / 2, 0, 'petal');
    for (let k = 0; k < Math.round(((w + d) * 2) / 0.23); k++) {
      const t = (k * 0.23) / (2 * (w + d));
      let x, z, yaw;
      if (t < w / (2 * (w + d))) [x, z, yaw] = [cx - w / 2 + t * 2 * (w + d), cz + d / 2, 0];
      else if (t < 0.5) [x, z, yaw] = [cx + w / 2, cz + d / 2 - (t - w / (2 * (w + d))) * 2 * (w + d), pi / 2];
      else if (t < 0.5 + w / (2 * (w + d))) [x, z, yaw] = [cx + w / 2 - (t - 0.5) * 2 * (w + d), cz - d / 2, 0];
      else [x, z, yaw] = [cx - w / 2, cz - d / 2 + (t - 0.5 - w / (2 * (w + d))) * 2 * (w + d), pi / 2];
      box(x, 0.02, z, 0.21, 0.04, 0.09, [0x8a3a2a, 0x9a4a32, 0x7a3428][k % 3], 'stone', yaw + r(-0.08, 0.08));
    }
    // Planting: moss and thyme over the whole, hellebores and ferns in it.
    for (let k = 0; (k < w * d * 40) | 0; k++) {
      const x = cx + r(-w / 2 + 0.06, w / 2 - 0.06),
        z = cz + r(-d / 2 + 0.06, d / 2 - 0.06);
      if (k % 2) silver(x, 0.002, z, r(0.03, 0.08), r(0.03, 0.06), 0.02, [0x4d6420, 0x5d7a2a, 0x6f8a36][k % 3]);
      else blade(x, 0.004, z, r(0.04, 0.07), 0.02, r(0, 6.3), -1.25, 0x6b7f56, 'lanceolate');
    }
    for (let k = 0; (k < w * d * 1.6) | 0; k++) {
      const x = cx + r(-w / 2 + 0.2, w / 2 - 0.2),
        z = cz + r(-d / 2 + 0.2, d / 2 - 0.2);
      for (let j = 0; j < 8; j++)
        blade(
          x,
          0.01,
          z,
          r(0.16, 0.26),
          0.12,
          j * 0.8 + r(-0.2, 0.2),
          r(-0.9, -0.3),
          [0x2f5a2e, 0x3f6a34, 0x2a4a2a][j % 3],
          'cordate',
        );
      if (k % 2)
        for (let j = 0; j < 3; j++)
          ball(
            x + 0.06 * cos(j * 2),
            0.2,
            z + 0.06 * sin(j * 2),
            0.04,
            0.03,
            0.04,
            [0xd8c8d0, 0x8a4a6a, 0xe0d8c0][j],
            'white',
            'petal',
          );
    }
  }
  // Leaves drifted into the corners and along the fence.
  const tones = [0xd8b040, 0xc09030, 0xa87a2a, 0x8a5a2a];
  for (let k = 0; k < 260; k++) {
    const c = k % 3;
    const x = c === 0 ? r(-4.9, -4.2) : c === 1 ? r(-4.9, -1.5) : r(-3.0, 0.9),
      z = c === 0 ? r(-17.8, -12.2) : c === 1 ? r(-17.85, -17.3) : r(-14.85, -14.4);
    const d = r(0.06, 0.12);
    plane(x, r(0.001, 0.006), z, d, d, tones[k % 4], 'maple', r(0, 6.3), -pi / 2, r(-0.2, 0.2), 'petal');
  }
  // A puddle by the bin bay that holds the sky.
  ball(1.2, 0.0005, -12.9, 1.1, 0.002, 0.6, 0x5a6a78, 'white', 'dew');
  doorLampPools(-3.817, 1);
}

export function yard50() {
  ground();
  borders();
  sheet();
  shutters();
  wicket();
  path();
  bamboo();
  stoneBench();
  lantern();
  scarer();
  readingBench();
  dryingRack();
  looseBrick();
  pots();
  smallWorlds();
}
