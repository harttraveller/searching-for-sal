import { houseSparrow } from '../assets/perching.js';
import { tub, spray, gardenSnail } from '../assets/sapling.js';
import { pipe } from '../assets/profiles.js';
import { vessel } from '../assets/miniatures.js';
import { milkCrate, stain } from '../assets/miniatures.js';
// The back yard of 48 Hudson (Village Coffee; Mina Adler, Ari and Luis,
// Celeste above). Yard frame: x across the lot, -5 the fence to 46 on the
// south, +5 the fence to 50 on the north; z from the rear wall (-11) to the
// back wall (-17.87). See agents/claude/lore/yards-plan.md.
//
// The café's staff take their breaks on two milk crates by the 50 fence.
// The rear wall of the house is gone under Boston ivy forty years old, in
// its October red, the brick showing through: sparrows roost in it, a
// spider has the corner by the drainpipe, a bulkhead lamp is half swallowed,
// and the short lease runs a lift up it to the lamp's conduit.
import { box, add, solid, plane, group, pole, ball, ring, line, pi, canvas, capture, tintPart, animateParts } from '../render.js';
import { blade } from '../vines.js';
import { variation } from '../street-trees.js';
import { mover, swing, worked } from '../works.js';
import { touch } from '../touch.js';
import { silver } from '../moss.js';
import { write } from '../handwriting.js';
import { pot } from './yard-44.js';
import { floorPool, wallPool, doorLampPools } from './pools.js';

const { sin, cos, min, max } = Math;
const face = -11.09;
const ivyRed = [0xa8241c, 0xc0391f, 0x8a1c1e, 0xd2562a, 0x7a2420, 0xb84a24, 0x9a3a1e],
  ivyGreen = [0x4f6a2e, 0x5e7a34, 0x6a5a2a];
const nest = { x: -0.9, y: 2.55 };
const bulkhead = { x: -3.3, y: 2.25 };

// Boston ivy up the rear wall: four old stems out of the fern bed, a
// random walk upward with side branches, leaves facing the yard.
function ivyWall() {
  const r = variation(4801);
  const stems = [];
  const grow = (x, y, len, w, lean, depth) => {
    let px = x,
      py = y;
    const n = Math.ceil(len / 0.14);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      let nx = px + lean * 0.14 + r(-0.05, 0.05),
        ny = py + 0.14 * (depth ? 0.65 + r(0, 0.5) : 1);
      nx = max(-4.62, min(1.4, nx));
      if (ny > 7.6) break;
      const pz = face - 0.012 - w,
        nz = face - 0.012 - w * 0.9;
      line(px, py, pz, nx, ny, nz, w * (1 - 0.5 * t), depth ? 0x5a3a2a : 0x4a3428, 'twig');
      stems.push([nx, ny, depth]);
      if (!depth && i > 3 && i % 3 === 1) grow(nx, ny, r(1.0, 2.6), w * 0.45, r(-1.4, 1.4), 1);
      else if (depth === 1 && i % 3 === 2) grow(nx, ny, r(0.4, 1.1), w * 0.6, r(-1.6, 1.6), 2);
      px = nx;
      py = ny;
    }
  };
  for (const [x, h] of [
    [-4.3, 5.2],
    [-3.6, 6.6],
    [-2.6, 4.4],
    [-2.05, 7.3],
    [-1.2, 5.8],
    [-0.45, 6.8],
    [0.4, 4.9],
    [1.25, 5.6],
  ])
    grow(x, 0.15, h, 0.032, r(-0.25, 0.25), 0);
  // Leaves on every node above the fern bed, thinner low down; none on the
  // patch over the nest, which has its own flap.
  for (const [x, y] of stems) {
    if (y < 0.6) continue;
    const k = y < 1.0 ? 2 : 6 + Math.floor(r(0, 3));
    for (let j = 0; j < k; j++) {
      const lx = x + r(-0.2, 0.2),
        ly = y + r(-0.14, 0.12);
      if (Math.abs(lx - nest.x) < 0.3 && Math.abs(ly - nest.y) < 0.26) continue;
      if (Math.hypot(lx - bulkhead.x, ly - bulkhead.y) < 0.29) continue;
      const s = r(0.13, 0.24),
        red = ly > 1.6 || r() < 0.5;
      blade(lx, ly, face - r(0.02, 0.14), s, s * 1.05, pi + r(-0.9, 0.9), r(0.2, 1.4), red ? ivyRed[Math.floor(r(0, 7))] : ivyGreen[Math.floor(r(0, 3))], 'figLeaf', r(-0.5, 0.5));
    }
  }
  // Suckers' scars where a stem was pulled off the brick years ago.
  for (let k = 0; k < 30; k++) ball(r(-4.5, 1.8), r(0.4, 5), face - 0.002, 0.006, 0.006, 0.002, 0x6a4a3a, 'white', 'porcelain');
}

// The sparrows' roost: a flap of leaves that parts on the old nest.
function sparrows() {
  const { x, y } = nest;
  // The nest in the crook of two stems.
  group(x, y, face - 0.08, 0, () => {
    add('cap', 0, 0, 0, 0.16, 0.08, 0.14, 0x6a5232, 'sisal', pi);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * 2 * pi;
      line(0.08 * cos(a), 0.03, 0.07 * sin(a), 0.085 * cos(a + 0.9), 0.045, 0.075 * sin(a + 0.9), 0.003, k % 3 ? 0x8a7048 : 0xb89a62, 'twig');
    }
    pole(0, 0.035, 0, 0.055, 0.002, 0x4a3a28, 'stone');
    // Woven in: green wool from upstairs, a tuft of grey cat, a feather.
    for (let k = 0; k < 4; k++) line(-0.07 + k * 0.04, 0.02 + k * 0.006, 0.07, -0.04 + k * 0.035, 0.05, -0.05, 0.0012, 0x2f6a3a, 'twig');
    line(0.06, 0.04, 0.03, 0.09, 0.07, 0.05, 0.0018, 0x9a948a, 'twig', 'white', 'fur');
    plane(0.02, 0.06, 0.01, 0.012, 0.05, 0x8a7a62, 'white', 0.4, -0.8, 0.3, 'petal');
    // The café's napkin, a corner of it, printed green.
    plane(-0.05, 0.045, -0.02, 0.03, 0.03, 0xf0ece0, 'white', 0.7, -1.2, 0, 'porcelain');
  });
  // The flap over it, hinged on its stem.
  const r = variation(4811);
  let found = false;
  swing(
    x - 0.28,
    y,
    face - 0.16,
    -1.2,
    {
      title: ['Part the leaves', 'Let the leaves go'],
      sound: 'cloth',
      kind: 'leaves',
      time: 0.5,
      reach: 1.9,
      hit: [x, y, face - 0.16, 0.5, 0.45, 0.12],
      then(open) {
        if (open && !found) {
          found = true;
          worked.listen?.('egg', {
            id: 'y48nest',
            name: 'Sparrows behind the coffee shop',
            line: 'Parted the ivy behind Village Coffee and found the sparrows’ nest, green wool in it.',
          });
        }
      },
    },
    () => {
      line(x - 0.28, y - 0.26, face - 0.16, x - 0.24, y + 0.26, face - 0.16, 0.007, 0x4a3428, 'twig');
      for (let k = 0; k < 22; k++) {
        const s = r(0.11, 0.17);
        blade(x - 0.24 + r(0, 0.5), y + r(-0.22, 0.22), face - 0.16 - r(0, 0.05), s, s, pi + r(-0.7, 0.7), r(0.3, 1.2), ivyRed[k % 7], 'figLeaf', r(-0.4, 0.4));
      }
    },
  );
  // Two cock sparrows on the stems, the third on the coping of the bin bay.
  const bird = (bx, by, bz, yaw) =>
    group(bx, by, bz, yaw, () => {
      houseSparrow();
    });
  bird(-2.25, 3.42, face - 0.07, pi + 0.4);
  bird(0.32, 4.62, face - 0.07, pi - 0.5);
  bird(1.3, 1.36, -11.6, 0.9);
}

// The spider's web between the drainpipe and the first stem.
function web() {
  const cx = -4.42,
    cy = 1.55,
    z = face - 0.06,
    R = 0.22;
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 2 * pi;
    line(cx, cy, z, cx + R * cos(a), cy + R * sin(a), z, 0.00035, 0xdfe4e4, 'twig', 'white', 'dew');
  }
  let p = null;
  for (let k = 0; k <= 14 * 5; k++) {
    const a = (k / 14) * 2 * pi,
      d = 0.03 + (k / 70) * (R - 0.04);
    const q = [cx + d * cos(a), cy + d * sin(a), z];
    if (p) line(...p, ...q, 0.0003, 0xdfe4e4, 'twig', 'white', 'dew');
    p = q;
  }
  for (const [a, b] of [
    [-4.64, 1.72],
    [-4.2, 1.75],
  ])
    line(cx, cy + R, z, a, b, z, 0.0003, 0xdfe4e4, 'twig', 'white', 'dew');
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const knee = [cx + 0.02 + s * 0.009, cy - 0.011 + k * 0.005, z - 0.007];
      line(cx + 0.02, cy - 0.004, z - 0.004, ...knee, 0.0009, 0x6a4229);
      line(...knee, cx + 0.02 + s * 0.015, cy - 0.017 + k * 0.008, z, 0.00055, 0x4b301e);
    }
  ball(cx + 0.02, cy - 0.01, z - 0.004, 0.012, 0.014, 0.008, 0x6a5232, 'white', 'porcelain');
  ball(cx + 0.02, cy - 0.001, z - 0.004, 0.008, 0.008, 0.006, 0x4a3a22, 'white', 'porcelain');
}

// The old bulkhead lamp over the fern bed, ivy over its cage. Its conduit
// runs into the brick: the short lease's way into the riser.
function lamp() {
  const { x, y } = bulkhead;
  group(x, y, face, 0, () => {
    box(0, 0, -0.07, 0.22, 0.16, 0.14, 0x2a2e2a, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 3; k++)
      box(0, -0.05 + k * 0.05, -0.173, 0.2, 0.008, 0.008, 0x1f221f, 'white', 0, 0, 0, 'metal');
    line(0.11, 0, -0.02, 0.4, 0, -0.02, 0.012, 0x6a6a62, 'pole', 'white', 'metal');
    line(0.4, 0, -0.02, 0.4, -0.25, -0.02, 0.012, 0x6a6a62, 'pole', 'white', 'metal');
  });
  let on = true;
  const bulb = capture(() => {
    box(x, y, face - 0.152, 0.17, 0.12, 0.036, 0xffd59a, 'white', 0, 0, 0, 'glow');
    wallPool(x, y - 0.2, face - 0.04, 1.65, 1.55, 0x513416, pi);
    floorPool(x, 0.0, -11.9, 1.6, 1.4, 0x3a2410);
  });
  // The pull cord, a bootlace with a cotton reel on the end.
  line(x + 0.08, y - 0.08, face - 0.07, x + 0.08, y - 0.72, face - 0.07, 0.0015, 0x2a2622, 'twig');
  for (const v of [0.707, 0.733]) pole(x + 0.08, y - v, face - 0.07, 0.015, 0.004, 0x966c40, 'wood');
  pole(x + 0.08, y - 0.72, face - 0.07, 0.012, 0.025, 0xc8a26a, 'wood');
  touch(
    x + 0.08,
    y - 0.7,
    face - 0.07,
    0.06,
    1.8,
    () => (on ? 'Pull the cord' : 'Pull the cord'),
    (audio) => {
      on = !on;
      for (const p of bulb) tintPart(p, on ? 1 : 0.11);
      audio.hand('switch', on);
      worked.listen?.('lamp', { yard: 48, on });
    },
  );
}

// The short lease's lift: a cotton reel turned by a sardine key on hairpin
// cheeks, a brass thimble on buttonhole twist up to a reel under the lamp.
function lift() {
  const x = bulkhead.x - 0.22,
    z = face - 0.05,
    top = bulkhead.y - 0.12;
  // The brick it stands on, and the works.
  box(x, 0.032, z - 0.02, 0.2, 0.065, 0.1, 0x9a4a36, 'stone');
  group(x, 0.065, z - 0.02, 0, () => {
    for (const s of [-1, 1]) {
      line(0.02 * s, 0, -0.012, 0.02 * s, 0.035, 0, 0.0007, 0x2a2622, 'pole', 'white', 'metal');
      line(0.02 * s, 0, 0.012, 0.02 * s, 0.035, 0, 0.0007, 0x2a2622, 'pole', 'white', 'metal');
    }
    add('pole', 0, 0.033, 0, 0.034, 0.03, 0.014, 0xc8a26a, 'wood', 0, 0, pi / 2);
    add('pole', 0, 0.033, 0, 0.026, 0.024, 0.012, 0x2f6a3a, 'white', 0, 0, pi / 2);
    // The key, with its slot and its loop: the crank.
    line(-0.021, 0.033, 0, 0.036, 0.033, 0, 0.002, 0x878681, 'pole', 'white', 'metal');
    box(0.034, 0.033, 0, 0.004, 0.006, 0.045, 0x9a9a92, 'white', 0, 0, 0, 'metal');
    ring(0.036, 0.033, 0.028, 0.008, 0.0012, 0x9a9a92, 0, pi / 2, 'metal');
    // Mended: a wrap of electrician's tape on one cheek.
    pole(-0.02, 0.02, 0, 0.002, 0.008, 0x1a1a1a);
  });
  // The tag, tied to a cheek.
  plane(x - 0.035, 0.09, z - 0.05, 0.018, 0.03, 0xffffff, 'y48tag', 0.3, 0, 0.1, 'sign');
  // The top reel, nailed under the lamp, and the twist from reel to reel.
  add('pole', x, top, z, 0.03, 0.022, 0.012, 0xc8a26a, 'wood', 0, 0, pi / 2);
  line(x, top, z - 0.006, x, top + 0.04, face, 0.001, 0x6a6a62, 'twig');
  line(x + 0.012, 0.1, z - 0.02, x + 0.012, top, z, 0.0004, 0x2f6a3a, 'twig');
  line(x - 0.012, 0.1, z - 0.02, x - 0.012, top, z, 0.0004, 0x2f6a3a, 'twig');
  // The car: a thimble, a sugar cube and two beans in it.
  let trips = 0;
  mover(
    x,
    0,
    z,
    (m, s) => m.makeTranslation(0, s * (top - 0.24), 0),
    {
      title: ['Wind the lift up', 'Let the lift down'],
      sound: 'metal',
      kind: 'lift',
      time: 5,
      reach: 1.8,
      hit: [x, 0.1, z - 0.02, 0.14, 0.14, 0.12],
      then(up) {
        if (up) trips++;
        worked.listen?.('lift', { yard: 48, up, trips });
      },
    },
    () => {
      add('cap', x - 0.012, 0.13, z - 0.02, 0.018, 0.02, 0.018, 0xb8964a, 'white', pi, 0, 0, 'metal');
      box(x - 0.012, 0.142, z - 0.02, 0.008, 0.008, 0.008, 0xf4f2ec);
      ball(x - 0.009, 0.141, z - 0.016, 0.005, 0.003, 0.004, 0x3a2418);
      line(x - 0.012, 0.142, z - 0.02, x - 0.012, 0.2, z - 0.02, 0.0004, 0x2f6a3a, 'twig');
    },
  );
}

// The hose tap at the foot of the wall, the hose across to the pots and its
// rose left on the flags, still running a drip.
function tap() {
  const x = -4.05,
    y = 0.55,
    z = -11.1;
  box(x, y, z - 0.03, 0.05, 0.05, 0.06, 0x8c7a4a, 'white', 0, 0, 0, 'metal');
  line(x, y, z - 0.06, x, y - 0.05, z - 0.11, 0.011, 0x9c8655, 'pole', 'white', 'metal');
  const trail = pipe(
    'tealHose',
    [
      [0, -0.05, -0.11],
      [-0.02, -0.32, -0.17],
      [-0.15, -0.53, -0.4],
      [-0.3, -0.538, -1.2],
      [0.18, -0.532, -1.844],
    ],
    0.011,
    64,
  );
  add(trail, x, y, z, 1, 1, 1, 0x2f5a6a);
  line(x, y - 0.05, z - 0.11, x - 0.003, y - 0.087, z - 0.119, 0.017, 0xb49550, 'pole', 'white', 'metal');
  // The rose, a puddle, and one drop forming and falling.
  add('cap', -3.85, 0.02, -12.97, 0.035, 0.07, 0.035, 0x3a6a3a, 'white', pi / 2, -0.6, 0, 'metal');
  stain(-3.82, 0.0015, -13.08, 0.16, 0.113, 0x3a3a38, 0.4, 'dew');
  animateParts(
    -3.83,
    0.03,
    -13.0,
    (m, t) => {
      const f = (t * 0.7) % 1;
      m.makeTranslation(0, f < 0.8 ? 0 : -(f - 0.8) * 0.12, 0);
      m.scale({ x: 1, y: 0.6 + min(f, 0.8) * 0.5, z: 1 });
    },
    () => ball(-3.83, 0.025, -13.0, 0.005, 0.007, 0.005, 0xcfe0e2, 'white', 'dew'),
  );
  mover(
    x,
    y - 0.06,
    z - 0.12,
    (m, s) => m.makeScale(1, Math.max(0.002, s), 1),
    {
      title: ['Turn on the tap', 'Turn off the tap'],
      sound: 'metal',
      kind: 'tap',
      time: 0.35,
      reach: 1.5,
      hit: [x, y, z - 0.05, 0.12, 0.12, 0.12],
    },
    () => pole(x, y - 0.06 - 0.12, z - 0.12, 0.006, 0.24, 0xcfe0e2, 'white', 'dew'),
  );
}

// The break: two milk crates, an apron, an espresso gone cold, a bun.
function crates() {
  const crate = (cx, cz, yaw, c) =>
    group(cx, 0, cz, yaw, () => {
      milkCrate(0, 0, 0, 0.33, 0.3, 0.33, c);
    });
  crate(4.45, -12.45, 0.2, 0x2a5a9a);
  crate(4.2, -13.05, -0.35, 0xb8302a);
  solid(4.45, 0.15, -12.45, 0.36, 0.3, 0.36);
  solid(4.2, 0.15, -13.05, 0.36, 0.3, 0.36);
  // The apron folded on the blue one, a pen in its pocket.
  box(4.45, 0.315, -12.45, 0.26, 0.02, 0.2, 0x2f3f34, 'velvet', 0.2);
  line(4.4, 0.33, -12.4, 4.47, 0.33, -12.36, 0.003, 0x1a1a2a);
  // On the red one: cup and saucer, the bun on a napkin, a phone face down.
  group(4.2, 0.302, -13.05, -0.35, () => {
    pole(-0.06, 0.004, 0.03, 0.05, 0.006, 0xf2efe8, 'white', 'porcelain');
    vessel(-0.06, 0.007, 0.03, 0.03, 0.048, 0xf2efe8, 'mug', 'porcelain');
    pole(-0.06, 0.046, 0.03, 0.026, 0.001, 0x3a2418, 'white', 'dew');
    ring(-0.03, 0.032, 0.03, 0.012, 0.003, 0xf2efe8, 0, 0, 'porcelain');
    plane(0.07, 0.002, -0.04, 0.12, 0.12, 0xf0ece0, 'white', 0.3, -pi / 2, 0, 'porcelain');
    ball(0.07, 0.022, -0.04, 0.08, 0.04, 0.07, 0xb07a3a);
    ball(0.11, 0.018, -0.03, 0.03, 0.03, 0.03, 0xc89a5a);
    box(0.02, 0.005, 0.1, 0.075, 0.008, 0.15, 0x1a1a1c, 'white', 0.2, 0, 0, 'metal');
  });
}

// The bucket of spent grounds for Ruth's tree pits, its lid on a hinge.
function grounds() {
  const x = 4.58,
    z = -11.55;
  vessel(x, 0, z, 0.151, 0.38, 0xe8e6e0, 'tin', 'porcelain');
  ring(x, 0.375, z, 0.15, 0.008, 0xd8d6d0, pi / 2, 0, 'porcelain');
  pole(x, 0.34, z, 0.14, 0.002, 0x2a1c14, 'white', 'stone');
  for (let k = 0; k < 9; k++)
    ball(
      x + 0.09 * cos(k * 2.3) * (k / 9),
      0.343,
      z + 0.09 * sin(k * 2.3) * (k / 9),
      0.05,
      0.015,
      0.05,
      0x2f2018,
      'white',
      'stone',
    );
  solid(x, 0.19, z, 0.3, 0.38, 0.3);
  // The handle and Teo's tag.
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * pi,
      b = ((k + 1) / 8) * pi;
    line(
      x + 0.15 * cos(a),
      0.38 + 0.12 * sin(a),
      z,
      x + 0.15 * cos(b),
      0.38 + 0.12 * sin(b),
      z,
      0.002,
      0x8a8a84,
      'twig',
      'white',
      'metal',
    );
  }
  line(x + 0.02, 0.5, z, x + 0.04, 0.42, z + 0.002, 0.0008, 0xd8cfb0, 'twig');
  plane(x + 0.05, 0.36, z + 0.155, 0.07, 0.11, 0xffffff, 'y48ruth', 0, 0, 0.08, 'sign');
  swing(
    x - 0.15,
    0.385,
    z,
    1.9,
    { title: ['Lift the lid', 'Put the lid on'], sound: 'lid', kind: 'lid', time: 0.4, reach: 1.6, axis: 'z' },
    () => {
      pole(x, 0.39, z, 0.158, 0.014, 0xe0ded8, 'white', 'porcelain');
      box(x, 0.4, z, 0.05, 0.01, 0.2, 0xd0cec8, 'white', 0, 0, 0, 'porcelain');
    },
  );
  // A cat walked through the spill: prints toward the gap in the 50 fence.
  for (let k = 0; k < 9; k++) {
    const t = k / 9,
      s = k % 2 ? 1 : -1;
    const px = 4.5 + t * 0.3 + s * 0.03,
      pz = -11.85 - t * 1.85;
    for (let j = 0; j < 4; j++)
      ball(
        px + 0.012 * cos(j * 1.2 - 0.6),
        0.0008,
        pz - 0.014 + 0.006 * sin(j * 1.2),
        0.008,
        0.001,
        0.008,
        0x2a1c14,
        'white',
        'petal',
      );
    ball(px, 0.0008, pz, 0.018, 0.001, 0.016, 0x2a1c14, 'white', 'petal');
  }
  // A spill of grounds by the bucket foot.
  for (let k = 0; k < 14; k++)
    ball(
      x - 0.12 + 0.1 * cos(k),
      0.002,
      z - 0.12 + 0.08 * sin(k * 1.7),
      0.03,
      0.004,
      0.025,
      0x2f2018,
      'white',
      'petal',
    );
}

// Pots along the 46 fence, two and three deep, and café tins of herbs.
function pots() {
  const r = variation(4821);
  const kinds = ['geranium', 'rosemary', 'thyme', 'succulent', 'grass', 'spent', 'cutting', 'bulbs'];
  for (let i = 0; i < 9; i++) {
    const z = -11.75 - i * 0.18;
    pot(r, -4.78, z, r(0.14, 0.3), kinds[i % 8], 0, i % 3 === 0);
    if (i % 2) pot(r, -4.5, z - 0.08, r(0.1, 0.18), kinds[(i + 3) % 8], 0, i % 4 === 1);
  }
  // On a plank over two bricks, the herbs the kitchen uses.
  box(-4.62, 0.13, -13.1, 0.24, 0.025, 0.36, 0x7a6248, 'wood');
  for (const z of [-12.96, -13.24]) box(-4.62, 0.06, z, 0.2, 0.12, 0.09, 0x9a4a36, 'stone');
  solid(-4.62, 0.07, -13.1, 0.24, 0.14, 0.36);
  // Coffee tins on the plank, holes punched in the bottoms, mint and basil.
  for (let k = 0; k < 3; k++) {
    const z = -12.98 - k * 0.12;
    pole(-4.62, 0.2, z, 0.05, 0.12, [0xd8b03a, 0xb8302a, 0x2a4a3a][k], 'white', 'metal');
    pole(-4.62, 0.255, z, 0.046, 0.003, 0x2f2018, 'white', 'stone');
    for (let j = 0; j < 7; j++) blade(-4.62, 0.26, z, r(0.04, 0.07), 0.035, j * 2.4, -0.6, j % 2 ? 0x4f7a39 : 0x3f6a34, 'cordate');
  }
  // By the crates, a big pot of rosemary they pick at, and two little ones.
  pot(r, 4.6, -13.55, 0.3, 'rosemary', 0, true);
  pot(r, 4.25, -13.55, 0.14, 'thyme', 0, false);
}

// Moss in the north corner, a saucer of rain, a snail on the brick.
function smallWorlds() {
  const r = variation(4831);
  for (let k = 0; k < 50; k++) {
    const a = r(0, pi / 2),
      d = r(0, 0.45) ** 1.4;
    const s = r(0.008, 0.03);
    silver(
      4.92 - d * cos(a),
      0.001,
      -17.84 + d * sin(a),
      s,
      s * r(0.6, 1),
      s * 0.5,
      [0x5d7a2a, 0x6f8a36, 0x4d6420][k % 3],
    );
  }
  stain(4.6, 0.002, -13.55, 0.12, 0.097, 0x7a8a8e, 0.28, 'dew');
  // Fur on the board end over the gap to 50.
  for (let k = 0; k < 6; k++)
    line(
      4.96,
      0.152,
      -14.3 + k * 0.004,
      4.94 + r(-0.01, 0.01),
      0.13 + r(0, 0.02),
      -14.3 + k * 0.005,
      0.0006,
      0x9a948a,
      'twig',
      'white',
      'fur',
    );
  group(0.4, 0, face - 0.002, pi, () => {
    for (let k = 0; k < 26; k++) {
      const t = k / 26;
      plane(0.15 * sin(t * 3), 0.05 + t * 0.5, 0.002, 0.008, 0.02, 0xc8d2d4, 'white', 0, 0, 0.6 * cos(t * 3), 'dew');
    }
    group(0.15 * sin(3), 0.55, 0.001, 0, () => gardenSnail(0, 0, 0), 1, pi / 2);
  });
}

function papers() {
  // The lift's inspection tag, in the association secretary's hand.
  canvas(
    'y48tag',
    120,
    200,
    (c, w, h) => {
      c.fillStyle = '#e8dcb8';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#7a6a4a';
      c.beginPath();
      c.arc(w / 2, 12, 5, 0, 2 * pi);
      c.fill();
      let y = 34;
      for (const t of ['S.L.T.A.', 'Lift No. 3', '48 rear, to riser', '40 g. No riders.', 'Insp. 12 Aug 26', 'cheek re-taped', 'O. Pell, Sec.']) {
        write(c, t, 6, y, { who: 'O. Pell', px: 13, color: '#2a2a3a', width: 110 });
        y += 23;
      }
    },
    false,
    120 * 200,
  );
  // The barista's tag on the grounds bucket.
  canvas(
    'y48ruth',
    150,
    230,
    (c, w, h) => {
      c.fillStyle = '#f2efe6';
      c.fillRect(0, 0, w, h);
      let y = 30;
      for (const t of ['RUTH —', '2 buckets Fri', 'for the tree pits', '(this + one in', 'the walk-in)', 'Lids ON. Rats.', '— Teo, V.C.']) {
        write(c, t, 8, y, { who: 'Teo', px: 16, color: '#1a1a1a', width: 138 });
        y += 28;
      }
    },
    false,
    150 * 230,
  );
}

// The ground under the pergola: the grape's leaves are down, drifted at
// the fence feet and trodden flat on the way to the crates; a puddle by
// the bin bay; pea gravel along the 46 fence where the pots stand.
function ground() {
  const r = variation(4841);
  const hide = [-1.01, -14.78];
  const tones = [0xc98a2c, 0xa8642a, 0x8a5a2a, 0xd8a640, 0x6a4a2a, 0xb87a34];
  for (let k = 0; k < 560; k++) {
    let x = r(-4.8, 4.8),
      z = r(-17.7, -12.0);
    // Thicker at the edges and the back.
    if (k % 3 === 0) x = (k % 2 ? 1 : -1) * r(3.9, 4.85);
    if (k % 5 === 0) z = r(-17.75, -16.9);
    if (Math.hypot(x - hide[0], z - hide[1]) < 0.75) continue;
    const d = r(0.12, 0.26);
    plane(x, r(0.001, 0.005), z, d, d, tones[k % 6], 'maple', r(0, 2 * pi), -pi / 2, r(-0.2, 0.2), 'petal');
  }
  // Pea gravel along the fence foot, the pots on it.
  plane(-4.6, 0.0015, -12.4, 0.75, 1.6, 0x9a907e, 'stone', 0, -pi / 2, 0, 'petal');
  for (let k = 0; k < 90; k++)
    ball(
      r(-4.95, -4.25),
      0.003,
      r(-13.2, -11.6),
      0.014,
      0.008,
      0.012,
      [0x8a8070, 0xb0a690, 0x6a6458][k % 3],
      'white',
      'petal',
    );
  // The puddle that holds the sky, where the flags have sunk.
  stain(0.15, 0.001, -12.75, 0.5, 0.31, 0x5a6a78, 0.39, 'dew');
  // The warm centre: the bulb strings over the crates and the walk.
  floorPool(0.2, 0, -13.5, 8.4, 2.6, 0x5a3a14);
  floorPool(0.0, 0, -15.6, 7.4, 3.6, 0x3a2610);
  // A shaded work light screwed to the fence over the milk crates.
  box(4.865, 1.58, -13.1, 0.065, 0.23, 0.14, 0x273633, 'white', 0, 0, 0, 'metal');
  line(4.86, 1.64, -13.1, 4.598, 1.64, -13.1, 0.016, 0x263732);
  pole(4.598, 1.603, -13.1, 0.031, 0.1, 0x182f29);
  add('cap', 4.598, 1.52, -13.1, 0.301, 0.12, 0.301, 0x385047, 'white', 0, 0, 0, 'metal');
  ball(4.598, 1.465, -13.1, 0.123, 0.124, 0.123, 0xffdc99, 'white', 'glow');
  floorPool(4.3, 0.31, -12.8, 1.36, 1.4, 0x483214);
  wallPool(4.864, 1.08, -13.1, 1.88, 1.48, 0x42290f, -pi / 2);
  doorLampPools(2.517, -1);
}

export function yard48() {
  papers();
  ground();
  ivyWall();
  sparrows();
  web();
  lamp();
  lift();
  tap();
  crates();
  grounds();
  pots();
  smallWorlds();
}
