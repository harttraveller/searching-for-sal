import { add, box, ball, pole, group, pi } from '../../../render.js';
import { paint, generator } from '../../../toys/kit.js';

// Under the train table: where the children go.
export function den() {
  const r = generator(7121);
  // A folded blanket for a floor, a torch left on, two picture books.
  box(-2.6, 0.006, -2.2, 0.9, 0.012, 0.7, 0x8a3a3a, 'white', 0.12, 0, 0, 'velvet');
  for (let k = 0; k < 9; k++) box(-2.6 - 0.4 + k * 0.1, 0.0125, -2.2, 0.03, 0.001, 0.68, 0xe6c88a, 'white', 0.12, 0, 0, 'velvet');
  group(-2.35, 0.012, -2.05, 0.7, () => {
    add('pole', 0, 0.016, 0, 0.03, 0.12, 0.03, 0x2a5a8a, 'white', 0, 0, pi / 2, 'metal');
    add('pole', 0.068, 0.016, 0, 0.042, 0.02, 0.042, paint.steel, 'white', 0, 0, pi / 2, 'metal');
    ball(0.079, 0.016, 0, 0.012, 0.03, 0.03, 0xfff0c0, 'white', 'glow');
  });
  for (const [x, z, a, c] of [[-2.85, -2.35, 0.4, 0xe6b23a], [-2.6, -2.5, -0.3, 0x3a7a4a]]) {
    group(x, 0.012, z, a, () => {
      for (const s of [-1, 1]) {
        box(s * 0.075, 0.003, 0, 0.15, 0.004, 0.2, c, 'white', 0, 0, s * 0.05);
        box(s * 0.073, 0.0058, 0, 0.142, 0.0015, 0.19, 0xf4ecd8, 'white', 0, 0, s * 0.05);
      }
    });
  }
  // Crayons, worn to stubs, and one marble that got away.
  for (let k = 0; k < 6; k++)
    group(-2.95 + r(-0.15, 0.15), 0.017, -1.95 + r(-0.12, 0.12), r(0, pi), () => {
      add('pole', 0, 0, 0, 0.009, r(0.03, 0.07), 0.009, [0xc23a2a, 0x2a5a8a, 0xe6b23a, 0x3a7a4a, 0x7a3a6a, 0xd86a2a][k], 'white', 0, 0, pi / 2);
    });
  ball(-1.4, 0.008, -2.95, 0.016, 0.016, 0.016, 0x3a86c2, 'white', 'dew');
  ball(-3.7, 0.008, -1.4, 0.016, 0.016, 0.016, 0xd8402a, 'white', 'dew');
  // A red mitten, the left of a pair.
  group(-1.9, 0.004, -1.6, 0.9, () => {
    ball(0, 0.008, 0, 0.09, 0.016, 0.11, 0xb52a24, 'white', 'velvet');
    ball(0.045, 0.008, 0.03, 0.03, 0.014, 0.05, 0xb52a24, 'white', 'velvet');
    box(0, 0.008, -0.06, 0.085, 0.017, 0.03, 0xefe1b6, 'white', 0, 0, 0, 'velvet');
  });
  // Stickers on the underside of the table top, put where only they look.
  const stars = [0xe6b23a, 0xc23a2a, 0x3a86c2, 0x5fae5a, 0xe9e2d0];
  for (let k = 0; k < 26; k++) {
    const x = -2.5 + r(-1.1, 1.1),
      z = -2.15 + r(-0.9, 0.9);
    add('ball', x, 0.835, z, r(0.025, 0.05), 0.002, r(0.025, 0.05), stars[k % 5], 'white', 0, r(0, pi), 0, 'porcelain');
  }
  // A shoebox with a door cut in it, and in it the lost soldier.
  group(-3.3, 0, -2.7, 0.3, () => {
    for (const s of [-1, 1]) {
      box(s * 0.15, 0.06, 0, 0.004, 0.12, 0.18, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
      box(0, 0.06, s * 0.09, 0.3, 0.12, 0.004, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
    }
    box(0, 0.121, 0, 0.3, 0.003, 0.18, 0xe0d2b4, 'white', 0, 0, 0, 'petal');
    box(0.15, 0.04, 0, 0.006, 0.07, 0.05, 0x1a1410, 'white', 0, 0, 0, 'petal');
    group(0.05, 0, 0.02, 0, () => {
      pole(0, 0.012, 0, 0.004, 0.024, 0x2a5a8a, 'white', 'metal');
      ball(0, 0.028, 0, 0.007, 0.008, 0.007, 0xe8c0a0, 'white', 'metal');
      pole(0, 0.037, 0, 0.0045, 0.01, 0x1a1410, 'white', 'metal');
    });
  });
}
