import * as T from 'three';
import { add, ball, group, line, shapes } from '../render.js';
import { loft, pipe } from './profiles.js';
import { cutout } from './miniatures.js';

// Continuous two-sided strips for curls of paper-thin material.
export function ribbon(id, n, edge, tint) {
  if (!shapes[id]) {
    const xyz = [],
      index = [],
      uv = [];
    for (let i = 0; i <= n; i++) {
      for (const side of [0, 1]) {
        xyz.push(...edge(i / n, side));
        uv.push(i / n, side);
      }
      if (i) {
        const j = 2 * i;
        index.push(j - 2, j - 1, j, j, j - 1, j + 1);
      }
    }
    const g = new T.BufferGeometry();
    g.setIndex(index);
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    shapes[id] = g;
  }
  add(id, 0, 0, 0, 1, 1, 1, tint, 'white', 0, 0, 0, 'petal');
}

export function fluff(x, z, size, tint) {
  const yarn = pipe(
    'dustFilament',
    Array.from({ length: 32 }, (_, i) => {
      const a = i * 0.84;
      return [0.52 * Math.sin(1.4 * a), 0.36 + 0.305 * Math.cos(a * 0.77), 0.68 * Math.cos(0.54 * a)];
    }),
    0.033,
    60,
    4,
  );
  for (let i = 0; i < 3; i++) {
    const f = size * (1 - 0.16 * i);
    add(yarn, x, 0, z, f, f, f, i === 2 ? 0xbfb5a7 : tint, 'white', 0, x * 36 + z * 12 + i * 2.1, 0, 'petal');
  }
}

export function pinProfile() {
  return loft(
    'pinsPoint',
    [
      [-0.5, 0.5],
      [0.379, 0.5],
      [0.42, 0.44],
      [0.5, 0],
    ],
    10,
  );
}

// Insect proportions in millimetres, head towards +x.
function limb(points, radius, tint) {
  for (let i = 1; i < points.length; i++)
    line(...points[i - 1], ...points[i], radius * (1.28 - 0.22 * i), tint, 'pole', 'white', 'petal');
}
export function insectFeet(tint, h = 0.51) {
  for (const s of [-1, 1])
    for (const k of [-1, 0, 1]) {
      const u = k * 0.85 + 0.14 * s;
      limb(
        [
          [k * 0.28, h, 0.13 * s],
          [k * 0.5, h + 0.19, s * 0.67],
          [u, 0.08, s * 1.13],
          [u + 0.17 * k, 0.025, s * 1.34],
        ],
        0.055,
        tint,
      );
    }
}
export function pavementAnt() {
  const c = 0x301e13;
  group(
    0,
    0,
    0,
    0,
    () => {
      const body = loft(
        'tetramorium',
        [
          [-1.91, 0],
          [-1.71, 0.34],
          [-1.3, 0.49],
          [-0.98, 0.48],
          [-0.65, 0.275],
          [-0.57, 0.127],
          [-0.48, 0.16],
          [-0.36, 0.1],
          [-0.17, 0.25],
          [0.19, 0.29],
          [0.4, 0.325],
          [0.52, 0.16],
          [0.69, 0.145],
          [0.75, 0.34],
          [1.21, 0.39],
          [1.49, 0.26],
          [1.54, 0],
        ],
        10,
      );
      add(body, 0, 0.56, 0, 1, 1, 0.91, c, 'white', 0, 0, -Math.PI / 2, 'petal');
      insectFeet(c);
      for (const s of [-1, 1]) {
        ball(1.16, 0.68, 0.308 * s, 0.133, 0.144, 0.085, 0x100e0c, 'white', 'porcelain');
        limb(
          [
            [1.32, 0.73, s * 0.16],
            [1.58, 1.12, s * 0.53],
            [2.1, 0.94, s * 0.64],
            [2.4, 0.81, s * 0.59],
          ],
          0.044,
          c,
        );
        limb(
          [
            [1.43, 0.5, 0.18 * s],
            [1.73, 0.46, 0.13 * s],
            [1.91, 0.51, 0.04 * s],
          ],
          0.076,
          c,
        );
      }
    },
    0.001,
  );
}

export function scales() {
  group(
    0,
    0,
    0,
    0,
    () => {
      const contour = [
        [-4, 0],
        [-3.7, 0.31],
        [-2, 0.68],
        [0, 1.02],
        [2.4, 1.34],
        [3.42, 1.22],
        [4.24, 0.68],
        [4.61, 0],
      ];
      add(loft('silverBack', contour, 14), 0, 0.62, 0, 1, 1, 0.46, 0xb2b6b6, 'white', 0, 0, -Math.PI / 2, 'alloy');
      for (let k = 0; k < 9; k++) {
        const r = 0.43 + 0.112 * k;
        add(
          loft(
            'scaleBand',
            [
              [-0.5, 0.91],
              [-0.46, 1],
              [-0.32, 1],
              [0.5, 0.97],
            ],
            12,
          ),
          -3.34 + k * 0.793,
          0.62,
          0,
          r,
          0.76,
          r * 0.47,
          k % 2 ? 0xa4aaaf : 0xb7bdbd,
          'white',
          0,
          0,
          -Math.PI / 2,
          'alloy',
        );
      }
      group(1.92, 0, 0, 0, () => insectFeet(0x817a71, 0.32), 1.75);
      for (const s of [-1, 1]) {
        ball(3.87, 0.81, s * 0.69, 0.29, 0.23, 0.21, 0x362d26, 'white', 'porcelain');
        limb(
          [
            [4, 0.72, s * 0.45],
            [5.41, 1.04, s * 1.32],
            [7.54, 0.96, s * 2.1],
            [9.3, 0.32, s * 2.31],
          ],
          0.069,
          0x817a71,
        );
      }
      for (const s of [-1, 0, 1])
        limb(
          [
            [-3.3, 0.62, s * 0.2],
            [-5, 0.55, s * 0.71],
            [-7, 0.39, s * 1.2],
            [-9 + 0.8 * s * s, 0.18, s * 1.72],
          ],
          0.087,
          0x86817b,
        );
    },
    0.001,
  );
}

export function membrane(tint) {
  group(
    0,
    0,
    0,
    0,
    () => {
      const border = [
        [0, 0],
        [0.85, -0.55],
        [2.5, -0.99],
        [4.4, -1.12],
        [5.35, -0.94],
        [6, -0.43],
        [6.15, 0.09],
        [5.89, 0.57],
        [5.17, 0.99],
        [4.32, 1.13],
        [3.05, 1.04],
        [1.67, 0.66],
      ];
      add(cutout('flyWing', border, 0.039), 0, 0, 0, 1, 1, 1, tint, 'white', 0, 0, 0, 'glass');
      for (const path of [
        [
          [0, 0],
          [1.53, -0.38],
          [3.44, -0.78],
          [5.35, -0.94],
        ],
        [
          [0, 0],
          [2.8, 0.02],
          [4.18, -0.24],
          [6.11, -0.08],
        ],
        [
          [0.58, 0.05],
          [2.47, 0.45],
          [4.2, 0.56],
          [5.58, 0.76],
        ],
        [
          [2.8, 0.02],
          [2.47, 0.45],
          [3.05, 1.04],
        ],
        [
          [4.18, -0.24],
          [4.2, 0.56],
        ],
      ]) {
        limb(
          path.map(([u, v]) => [u, 0.045, v]),
          0.032,
          0x675d53,
        );
      }
    },
    0.001,
  );
}

export function thimbleCase(x, y, z, tint) {
  if (!shapes.percussionThimble) {
    const bands = [
      [0, 0],
      [0, 5.45],
      [0.5, 5.93],
    ];
    for (let k = 0; k <= 16; k++) bands.push([1 + k * 0.9, 6 + k * 0.115]);
    bands.push([16, 8.45], [17.8, 8.58], [18, 8.2], [18, 7.5], [17.8, 7.33], [1, 5.3], [1, 0]);
    loft('percussionThimble', bands, 56);
    const g = shapes.percussionThimble,
      p = g.attributes.position;
    for (let i = 3 * 56; i < 20 * 56; i++) {
      const k = Math.floor(i / 56);
      if (k % 2 === 0 && i % 2 === (k / 2) % 2) p.setXYZ(i, p.getX(i) * 0.936, p.getY(i), p.getZ(i) * 0.936);
    }
    g.computeVertexNormals();
  }
  add('percussionThimble', x, y, z, 0.001, 0.001, 0.001, tint, 'white', 0, 0, 0, 'alloy');
}

export function wickLight(x, y, z, r, color) {
  const fire = loft(
    'cottonFlame',
    [
      [-1.4, 0],
      [-1, 0.63],
      [-0.26, 0.89],
      [0.35, 0.7],
      [1.37, 0.33, 0.26],
      [2.34, 0, 0, 0.49],
    ],
    10,
  );
  add(fire, x, y, z, r, r, r, color, 'white', 0, 0, 0, 'glow');
}

export function dustTrack(len, wide, tint) {
  for (const s of [-1, 1]) {
    for (let k = 0; k < len / 0.065; k++) {
      const u = k * 2.3 + s * 1.4,
        jitter = Math.sin(u) * 0.004;
      const x = s * (wide * 0.5 + 0.006) + jitter,
        z = -len * 0.5 + 0.03 + k * 0.065;
      add('pebble', x, 0, z, 0.014 + 0.008 * Math.cos(u), 0.0006, 0.091, tint, 'white', 0, jitter * 26, 0, 'petal');
      if (Math.sin(k * 1.5 + s) > 0.24) fluff(x, z + jitter * 4, 0.0025 + Math.abs(jitter), tint);
    }
  }
}

// Flat stock cut with a burr, modelled on the surface that it wraps.
export function wrap(name, arc) {
  if (!shapes[name]) {
    const g = new T.PlaneGeometry(1, 1, 20, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = p.getX(i) * arc;
      p.setXYZ(i, Math.sin(t), p.getY(i), Math.cos(t));
    }
    g.computeVertexNormals();
    shapes[name] = g;
  }
  return name;
}

export function mothScale() {
  return loft(
    'mothScale',
    [
      [-0.5, 0],
      [-0.28, 0.29, 0.29],
      [0.32, 0.5, 0.5],
      [0.43, 0.46, 0.4],
      [0.5, 0.23, 0.19],
      [0.5, 0],
    ],
    6,
  );
}
