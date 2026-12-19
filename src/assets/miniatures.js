// Shared small-scale sections. All radii here are measured to the outside.
import * as T from 'three';
import { add, shapes } from '../render.js';
import { loft } from './profiles.js';

// Perturb whole meridians together to keep the edge of the pool continuous.
export function stain(x, y, z, r, d, col, yaw = 0, mode = 'petal', h = 0.0002) {
  const name = 'wickedEdge';
  if (!shapes[name]) {
    loft(
      name,
      [
        [0, 0],
        [0, 0.95],
        [0.4, 1],
        [0.9, 0.96],
        [1, 0.82],
        [1, 0],
      ],
      64,
    );
    const geo = shapes[name],
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = (Math.PI * (i % 64)) / 32;
      const f =
        0.9 + 0.08 * Math.sin(3 * a) + 0.06 * Math.cos(5 * a) - 0.041 * Math.sin(9 * a) + 0.018 * Math.cos(17 * a);
      p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f);
    }
    geo.computeVertexNormals();
  }
  add(name, x, y, z, r, h, d, col, 'white', 0, yaw, 0, mode);
}

export function vessel(x, y, z, r, h, col, style = 'pot', mode = 'lit', map = 'white', rx = 0, ry = 0, rz = 0) {
  const sections = {
    pot: [
      [0, 0],
      [0, 0.61],
      [0.035, 0.65],
      [0.77, 0.895],
      [0.78, 0.964],
      [0.95, 1],
      [1, 0.978],
      [1, 0.892],
      [0.96, 0.868],
      [0.13, 0.56],
      [0.12, 0],
    ],
    mug: [
      [0, 0],
      [0, 0.76],
      [0.02, 0.85],
      [0.09, 0.9],
      [0.96, 1],
      [1, 0.97],
      [1, 0.906],
      [0.96, 0.89],
      [0.17, 0.79],
      [0.12, 0.73],
      [0.12, 0],
    ],
    tin: [
      [0, 0],
      [0, 0.94],
      [0.015, 1],
      [0.04, 1],
      [0.053, 0.965],
      [0.946, 0.965],
      [0.957, 1],
      [0.99, 1],
      [1, 0.962],
      [0.98, 0.925],
      [0.05, 0.925],
      [0.05, 0],
    ],
    bowl: [
      [0, 0],
      [0, 0.38],
      [0.09, 0.4],
      [0.21, 0.62],
      [0.46, 0.82],
      [0.77, 0.95],
      [0.97, 1],
      [1, 0.985],
      [0.99, 0.91],
      [0.73, 0.86],
      [0.47, 0.73],
      [0.28, 0.53],
      [0.21, 0.36],
      [0.21, 0],
    ],
    funnel: [
      [0, 0.28],
      [0.12, 0.28],
      [0.95, 0.97],
      [0.97, 1],
      [1, 0.98],
      [0.98, 0.94],
      [0.14, 0.21],
      [0, 0.21],
      [0, 0.28],
    ],
    sleeve: [
      [0, 1],
      [1, 1],
      [1, 0.8],
      [0, 0.8],
      [0, 1],
    ],
  };
  add(loft('mini' + style, sections[style], 32), x, y, z, r, h, r, col, map, rx, ry, rz, mode);
}

// Thin die-cut stock. A piece lies flat in x,z with its bottom at y=0.
export function cutout(name, points, depth, holes = []) {
  if (!shapes[name]) {
    const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)));
    for (const [x, z, r] of holes) shape.holes.push(new T.Path().absarc(x, -z, r, 0, Math.PI * 2, true));
    shapes[name] = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2);
  }
  return name;
}

export const disc = (r, n = 32) =>
  Array.from({ length: n }, (_, i) => [r * Math.cos((i * 2 * Math.PI) / n), r * Math.sin((i * 2 * Math.PI) / n)]);

import { box, group, pole, ring } from '../render.js';
import { pipe } from './profiles.js';

// Galvanised watering can with a rolled seam, open tapered spout, reinforcing
// stay and two riveted strap handles. Leave a clear path for the water.
export function wateringCan(x, z, col, scale = 1) {
  group(
    x,
    0,
    z,
    0,
    () => {
      vessel(0, 0, 0, 0.108, 0.26, col, 'tin', 'metal');
      pole(0, 0.244, 0, 0.101, 0.002, 0x637777, 'white', 'dew');
      for (const h of [0.048, 0.205]) ring(0, h, 0, 0.104, 0.0025, col, Math.PI / 2, 0, 'metal');
      const spout = loft(
        'canSpout',
        [
          [0, 0.026],
          [0.02, 0.023],
          [0.273, 0.012],
          [0.277, 0.014],
          [0.282, 0.014],
          [0.282, 0.01],
          [0.02, 0.021],
          [0, 0.024],
        ],
        20,
      );
      add(spout, 0.101, 0.071, 0, 1, 1, 1, col, 'white', 0, 0, -0.78, 'metal');
      box(0.162, 0.149, 0, 0.116, 0.009, 0.007, col, 'white', 0, 0, -0.21, 'metal');
      for (const s of [-1, 1]) {
        box(-0.047, 0.221, s * 0.094, 0.025, 0.042, 0.008, col, 'white', -0.46 * s, 0, 0, 'metal');
        add('ball', -0.05, 0.22, s * 0.096, 0.012, 0.012, 0.012, 0xbbbab3, 'white', 0, 0, 0, 'metal');
      }
      const bail = pipe(
        'canBail',
        [
          [-0.047, 0.23, -0.094],
          [-0.047, 0.307, -0.094],
          [-0.047, 0.34, 0],
          [-0.047, 0.307, 0.094],
          [-0.047, 0.23, 0.094],
        ],
        0.008,
      );
      const grip = pipe(
        'canGrip',
        [
          [-0.101, 0.219, 0],
          [-0.165, 0.211, 0],
          [-0.174, 0.125, 0],
          [-0.101, 0.065, 0],
        ],
        0.009,
      );
      for (const handle of [bail, grip]) add(handle, 0, 0, 0, 1, 1, 1, col, 'white', 0, 0, 0, 'metal');
    },
    scale,
  );
}

// Upturned openwork plastic crate, with hand holes just above the paving.
export function milkCrate(x, y, z, w, h, d, col) {
  group(x, y, z, 0, () => {
    for (const s of [-1, 1]) {
      for (const v of [0.012, 0.086, h * 0.55, h - 0.017]) {
        box(0, v, (s * (d - 0.014)) / 2, w, 0.021, 0.014, col);
        box((s * (w - 0.014)) / 2, v, 0, 0.014, 0.021, d - 0.028, col);
      }
      for (let j = -3; j <= 3; j++) {
        const b = Math.abs(j) < 2 ? 0.086 : 0;
        box((j * (w - 0.021)) / 6, (h + b) / 2, (s * (d - 0.014)) / 2, 0.017, h - b, 0.012, col);
        box((s * (w - 0.014)) / 2, (h + b) / 2, (j * (d - 0.022)) / 6, 0.012, h - b, 0.017, col);
      }
    }
    for (let i = -4; i <= 4; i++) {
      box((i * w) / 9, h - 0.007, 0, 0.018, 0.014, d - 0.008, col);
      box(0, h - 0.018, (i * d) / 9, w - 0.008, 0.012, 0.018, col);
    }
  });
}
