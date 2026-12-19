import * as T from 'three';
import { box, add, pole, line, ring, solid, ball, group, pi, shapes } from '../../render.js';
import { brass } from '../../block.js';

export function turret() {
  const copper = 0x498a78,
    oxide = 0x356858;
  const profile = [
    [0.001, 0],
    [1.35, 0],
    [1.3, 0.125],
    [1.23, 0.249],
    [1.21, 1.25],
    [1.34, 1.29],
    [1.39, 1.441],
    [1.29, 1.552],
    [1.14, 1.713],
    [1.107, 2.032],
    [0.976, 2.389],
    [0.737, 2.688],
    [0.377, 2.986],
    [0.211, 3.214],
    [0.001, 3.214],
  ];
  shapes.turret = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    32,
  );
  group(-3.958, 0, -0.836, 0, () => {
    add('turret', 0, 0, 0, 1, 1, 1, copper);
    for (let k = -6; k <= 6; k++) {
      const x = 0.213 * k;
      solid(x, 1.417, 0, 0.215, 2.834, 2 * Math.sqrt(1.37 ** 2 - Math.max(0, Math.abs(x) - 0.1065) ** 2));
    }
    for (let i = 0; i < 16; i++)
      group(0, 0, 0, (pi * i) / 8, () => {
        box(0, 0.743, 1.184, 0.337, 0.785, 0.077, 0x2b4440);
        for (let k = 0; k < 6; k++)
          box(0, 0.44 + 0.117 * k, 1.231, 0.34, 0.081, 0.067, oxide, 'white', 0, 0.397);
        for (let k = 6; k < 13; k++) {
          const [d, y] = profile[k],
            [D, Y] = profile[k + 1];
          line(0, y, d, 0, Y, D, 0.021, oxide);
        }
      });
    for (let y of [0.193, 1.254, 1.438]) ring(0, y, 0, y > 1 ? 1.36 : 1.299, 0.046, oxide, pi / 2);
    pole(0, 3.557, 0, 0.044, 0.976, oxide);
    ball(0, 3.33, 0, 0.365, 0.415, 0.356, copper);
    ball(0, 3.803, 0, 0.154, 0.162, 0.157, brass);
  });
}
