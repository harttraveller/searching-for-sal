import { loft, pipe } from '../assets/profiles.js';
// The wall of wooden animals over the tunnel on the left of Tiny Town, and
// the kites tied up under its ceiling.
import * as T from 'three';
import { add, box, ball, pole, line, ring, group, shapes, pi } from '../render.js';
import { paint, generator } from './kit.js';

const { sin, cos, floor } = Math;
const woods = [paint.beech, 0xc8925a, paint.pine, 0xe3c08a, paint.walnut];
const dyes = [paint.red, paint.blue, paint.gold, paint.olive, 0x2d7a5a, 0xd86a2a];

// One animal, facing +z, its feet at the origin, about 'u' metres long.
function animal(kind, u, wood, dye) {
  const leg = (x, z, h, c = wood) => pole(x, h / 2, z, 0.07 * u, h, c, 'wood');
  if (kind !== 7) {
    const [dx, y, z, r] = [
      [0.127, 0.56, 0.542, 0.046],
      [0.057, 1.35, 0.396, 0.026],
      [0.086, 0.516, 0.292, 0.042],
      [0.17, 0.244, 0.263, 0.061],
      [0.071, 0.708, 0.151, 0.033],
      [0.068, 0.886, 0.437, 0.033],
      [0.061, 0.392, 0.373, 0.028],
    ][kind];
    for (const s of [-1, 1]) ball(s * dx * u, y * u, z * u, r * u, r * u, r * u, paint.ink);
  }
  if (kind === 0) {
    // elephant
    ball(0, 0.42 * u, 0, 0.55 * u, 0.45 * u, 0.85 * u, wood, 'wood');
    ball(0, 0.5 * u, 0.45 * u, 0.36 * u, 0.36 * u, 0.32 * u, wood, 'wood');
    add(
      pipe(
        'carvedTrunk',
        [
          [0, 0.486, 0.546],
          [0, 0.4, 0.61],
          [0, 0.202, 0.658],
          [0, 0.128, 0.72],
          [0, 0.186, 0.8],
        ],
        0.047,
        16,
      ),
      0,
      0,
      0,
      u,
      u,
      u,
      wood,
    );
    for (const s of [-1, 1]) {
      add('ball', s * 0.2 * u, 0.52 * u, 0.4 * u, 0.06 * u, 0.32 * u, 0.26 * u, dye, 'white', 0, s * 0.4);
      for (const z of [-0.25, 0.25]) leg(s * 0.15 * u, z * u, 0.25 * u);
    }
  } else if (kind === 1) {
    // giraffe
    ball(0, 0.6 * u, 0, 0.3 * u, 0.3 * u, 0.6 * u, wood, 'wood');
    line(0, 0.65 * u, 0.2 * u, 0, 1.3 * u, 0.32 * u, 0.06 * u, wood, 'pole', 'wood');
    ball(0, 1.33 * u, 0.4 * u, 0.13 * u, 0.12 * u, 0.24 * u, wood, 'wood');
    for (const s of [-1, 1]) {
      line(0.031 * u * s, 1.37 * u, 0.35 * u, 0.04 * u * s, 1.45 * u, 0.33 * u, 0.012 * u, dye);
      ball(0.04 * u * s, 1.45 * u, 0.33 * u, 0.046 * u, 0.046 * u, 0.046 * u, dye);
    }
    for (let k = 0; k < 5; k++)
      ball(0.13 * u * (k % 2 ? 1 : -1), 0.62 * u, (-0.2 + 0.1 * k) * u, 0.08 * u, 0.08 * u, 0.04 * u, dye, 'white');
    for (const s of [-1, 1]) for (const z of [-0.2, 0.2]) leg(s * 0.08 * u, z * u, 0.5 * u);
  } else if (kind === 2) {
    // duck on wheels
    for (const z of [-0.18, 0.18]) {
      line(-0.22 * u, 0.09 * u, z * u, 0.22 * u, 0.09 * u, z * u, 0.025 * u, paint.brass);
      pole(0, 0.126 * u, z * u, 0.035 * u, 0.081 * u, wood);
    }
    ball(0, 0.25 * u, 0, 0.4 * u, 0.3 * u, 0.6 * u, dye, 'white');
    ball(0, 0.48 * u, 0.22 * u, 0.24 * u, 0.24 * u, 0.24 * u, dye, 'white');
    add('cap', 0, 0.46 * u, 0.38 * u, 0.1 * u, 0.12 * u, 0.1 * u, paint.gold, 'white', pi / 2);
    for (const s of [-1, 1])
      for (const z of [-0.18, 0.18])
        add('pole', s * 0.2 * u, 0.09 * u, z * u, 0.18 * u, 0.03 * u, 0.18 * u, wood, 'wood', 0, 0, pi / 2);
  } else if (kind === 3) {
    // whale
    ball(0, 0.22 * u, 0, 0.42 * u, 0.38 * u, 0.95 * u, dye, 'white');
    ball(0, 0.12 * u, 0.05 * u, 0.36 * u, 0.12 * u, 0.8 * u, paint.cream, 'white');
    for (const s of [-1, 1])
      add('ball', s * 0.12 * u, 0.32 * u, -0.5 * u, 0.3 * u, 0.04 * u, 0.12 * u, dye, 'white', 0, s * 0.6);
    pole(0, 0.42 * u, 0.15 * u, 0.02 * u, 0.06 * u, paint.cream);
  } else if (kind === 4) {
    // bear, sitting
    ball(0, 0.3 * u, 0, 0.42 * u, 0.5 * u, 0.36 * u, wood, 'wood');
    ball(0, 0.68 * u, 0.02 * u, 0.32 * u, 0.3 * u, 0.3 * u, wood, 'wood');
    ball(0, 0.65 * u, 0.15 * u, 0.12 * u, 0.1 * u, 0.1 * u, 0xe3c08a, 'wood');
    for (const s of [-1, 1]) {
      ball(s * 0.12 * u, 0.82 * u, 0, 0.1 * u, 0.1 * u, 0.06 * u, wood, 'wood');
      ball(s * 0.12 * u, 0.1 * u, 0.15 * u, 0.13 * u, 0.13 * u, 0.2 * u, wood, 'wood');
    }
    ring(0, 0.52 * u, 0, 0.14 * u, 0.025 * u, dye, pi / 2);
  } else if (kind === 5) {
    // rocking horse
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const a = -0.75 + 0.25 * k,
          b = a + 0.25;
        line(
          s * 0.12 * u,
          (0.62 - 0.6 * cos(a)) * u,
          0.75 * sin(a) * u,
          s * 0.12 * u,
          (0.62 - 0.6 * cos(b)) * u,
          0.75 * sin(b) * u,
          0.025 * u,
          paint.walnut,
          'pole',
          'wood',
        );
      }
    add(
      loft(
        'horseBarrel',
        [
          [-0.32, 0],
          [-0.28, 0.082, 0.085],
          [-0.17, 0.124, 0.124],
          [0.08, 0.102, 0.106],
          [0.22, 0.116, 0.137],
          [0.31, 0.072, 0.084],
          [0.33, 0],
        ],
        14,
      ),
      0,
      0.494 * u,
      0,
      u,
      u,
      u,
      wood,
      'white',
      pi / 2,
    );
    add(
      loft(
        'horseNeck',
        [
          [0.466, 0.092, 0.117, 0.2],
          [0.618, 0.092, 0.137, 0.227],
          [0.765, 0.073, 0.105, 0.302],
          [0.907, 0.068, 0.084, 0.36],
          [0.933, 0, 0, 0.36],
        ],
        14,
      ),
      0,
      0,
      0,
      u,
      u,
      u,
      wood,
    );
    add(
      loft(
        'horseMuzzle',
        [
          [0.302, 0],
          [0.34, 0.071, 0.084],
          [0.427, 0.081, 0.091],
          [0.52, 0.061, 0.059, 0.044],
          [0.576, 0.054, 0.062, 0.062],
          [0.592, 0, 0, 0.063],
        ],
        14,
      ),
      0,
      0.863 * u,
      0,
      u,
      u,
      u,
      wood,
      'white',
      pi / 2,
    );
    add(
      pipe(
        'horseTail',
        [
          [0, 0.547, -0.243],
          [0, 0.52, -0.365],
          [0, 0.276, -0.397],
          [0, 0.233, -0.465],
        ],
        0.036,
        12,
      ),
      0,
      0,
      0,
      u,
      u,
      u,
      paint.walnut,
    );
    for (let i = 0; i < 6; i++)
      ball(0, (0.651 + 0.045 * i) * u, (0.101 + 0.034 * i) * u, 0.096 * u, 0.085 * u, 0.09 * u, paint.walnut);
    box(0, 0.61 * u, 0, 0.225 * u, 0.063 * u, 0.23 * u, dye);
    line(-0.18 * u, 0.771 * u, 0.34 * u, 0.18 * u, 0.771 * u, 0.34 * u, 0.021 * u, paint.walnut);
    for (const s of [-1, 1]) {
      ball(s * 0.043 * u, 0.95 * u, 0.372 * u, 0.046 * u, 0.131 * u, 0.053 * u, wood);
      ball(s * 0.034 * u, 0.815 * u, 0.577 * u, 0.018 * u, 0.021 * u, 0.017 * u, paint.ink);
      for (const z of [-0.22, 0.22]) {
        line(s * 0.07 * u, 0.434 * u, z * u, s * 0.12 * u, 0.077 * u, z * 1.3 * u, 0.034 * u, wood);
        pole(s * 0.12 * u, 0.106 * u, z * 1.3 * u, 0.044 * u, 0.075 * u, paint.walnut);
      }
    }
  } else if (kind === 6) {
    // fox
    ball(0, 0.25 * u, 0, 0.26 * u, 0.22 * u, 0.55 * u, 0xd86a2a, 'white');
    add('cap', 0, 0.36 * u, 0.33 * u, 0.2 * u, 0.26 * u, 0.2 * u, 0xd86a2a, 'white', pi / 2);
    ball(0, 0.25 * u, -0.38 * u, 0.16 * u, 0.16 * u, 0.36 * u, 0xd86a2a, 'white');
    ball(0, 0.25 * u, -0.56 * u, 0.1 * u, 0.1 * u, 0.1 * u, paint.cream, 'white');
    for (const s of [-1, 1]) {
      add('cap', s * 0.07 * u, 0.48 * u, 0.3 * u, 0.07 * u, 0.1 * u, 0.04 * u, 0xd86a2a);
      for (const z of [-0.15, 0.15]) leg(s * 0.07 * u, z * u, 0.16 * u, paint.ink);
    }
  } else {
    // owl
    ball(0, 0.3 * u, 0, 0.4 * u, 0.6 * u, 0.36 * u, wood, 'wood');
    ball(0, 0.26 * u, 0.12 * u, 0.26 * u, 0.36 * u, 0.14 * u, 0xe3c08a, 'wood');
    for (const s of [-1, 1]) {
      ring(s * 0.09 * u, 0.48 * u, 0.15 * u, 0.06 * u, 0.02 * u, dye);
      ball(s * 0.09 * u, 0.48 * u, 0.16 * u, 0.05 * u, 0.05 * u, 0.02 * u, paint.ink);
      add('cap', s * 0.12 * u, 0.62 * u, 0, 0.06 * u, 0.1 * u, 0.06 * u, wood, 'wood');
    }
  }
}

export function animalWall() {
  const r = generator(3307);
  // Four shelves on the left wall between the front and shelf unit A.
  const x = -4.86;
  for (const [j, y] of [1.0, 1.36, 1.72, 2.08].entries()) {
    box(x, y - 0.012, -2.6, 0.17, 0.024, 3.3, 0xdcb07a, 'wood');
    box(x + 0.085, y - 0.02, -2.6, 0.012, 0.04, 3.3, j % 2 ? paint.red : paint.blue);
    for (const z of [-1.1, -2.6, -4.1]) box(x - 0.02, y - 0.07, z, 0.12, 0.1, 0.02, 0xb88a56, 'wood');
    let z = -1.02;
    while (z > -4.18) {
      const kind = floor(r(0, 8)),
        u = r(0.13, 0.3) * (kind === 1 ? 0.62 : 1),
        long = kind === 1 || kind === 4 || kind === 7 ? 0.5 : 0.95;
      const half = (long * u) / 2 + 0.01;
      if (z - 2 * half < -4.18) break;
      z -= half;
      group(x + r(-0.01, 0.01), y, z, pi / 2 + r(-0.5, 0.5), () =>
        animal(kind, u, woods[floor(r(0, woods.length))], dyes[floor(r(0, dyes.length))]),
      );
      // Smaller ones walk in pairs behind the big.
      if (u > 0.22 && r() < 0.5)
        group(x - 0.05, y, z + 0.03, pi / 2, () => animal(kind, u * 0.45, woods[floor(r(0, 5))], dyes[floor(r(0, 6))]));
      z -= half + r(0.01, 0.05);
    }
  }
}

function kiteShape() {
  if (shapes.toyKiteHalf) return;
  // Half a diamond: the spine from (0, 1) to (0, -1.6), out to (1, 0).
  const g = new T.BufferGeometry();
  // Both faces, so it reads from the floor and from the stairs.
  const p = [0, 1, 0, 0, -1.6, 0, 1, 0, 0, 0, 1, 0.002, 1, 0, 0.002, 0, -1.6, 0.002];
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute([0.5, 1, 0.5, 0, 1, 0.6, 0.5, 1, 1, 0.6, 0.5, 0], 2));
  g.computeVertexNormals();
  shapes.toyKiteHalf = g;
}
function kite(x, y, z, yaw, tilt, size, a, b, seed) {
  kiteShape();
  const r = generator(seed);
  // Tie the suspension thread to the cross spar's centre at every tilt.
  line(x, y, z, x, 3.76, z, 0.0012, 0xd8d0bc);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      add('toyKiteHalf', 0, 0, 0, 1, 1, 1, a);
      add('toyKiteHalf', 0, 0, 0, 1, 1, 1, b, 'white', 0, pi);
      line(0, 1, 0.01, 0, -1.6, 0.01, 0.012, paint.pine);
      line(-1, 0, 0.01, 1, 0, 0.01, 0.012, paint.pine);
      for (const s of [-1, 1]) {
        line(0, 1, 0, s, 0, 0, 0.011, 0xefd7ae);
        line(0, -1.6, 0, s, 0, 0, 0.011, 0xefd7ae);
        line(0, 0.38 * s, 0.01, 0, -0.18, 0.28, 0.006, 0xffeed0);
        line(0.039 * s, 0.039, 0.027, -0.039 * s, -0.039, 0.027, 0.013, paint.red);
      }
      // The tail, with its bows, hangs from the foot.
      let p = [0, -1.6, 0];
      for (let k = 1; k <= 12; k++) {
        const q = [0.25 * sin(k * 0.7 + seed), -1.6 - k * 0.32, 0.15 * sin(k * 0.45)];
        line(...p, ...q, 0.006, 0xe9e2d0);
        if (k % 2 === 0) {
          for (const s of [-1, 1])
            add('ball', q[0] + 0.05 * s, q[1], q[2], 0.12, 0.05, 0.02, k % 4 ? a : b, 'white', 0, 0, s * 0.4);
        }
        p = q;
      }
    },
    size,
    tilt,
    r(-0.2, 0.2),
  );
}

export function kites() {
  const list = [
    [-1.6, 3.35, -1.5, 0.3, 0.5, 0.26, paint.red, paint.gold],
    [-4.0, 3.3, -1.7, -0.6, 0.45, 0.3, paint.blue, paint.cream],
    [-0.35, 3.38, -2.8, 1.2, 0.55, 0.22, 0x2d7a5a, paint.orange],
    [1.25, 3.32, -3.1, -1.1, 0.5, 0.28, paint.navy, paint.red],
    [-2.2, 3.4, -5.6, 2.4, 0.4, 0.24, paint.gold, paint.rose],
    [2.4, 3.42, -2.0, 0.9, 0.5, 0.2, paint.orange, paint.blue],
  ];
  list.forEach(([x, y, z, yaw, tilt, s, a, b], k) => kite(x, y, z, yaw, tilt, s, a, b, 11 + k));
}
