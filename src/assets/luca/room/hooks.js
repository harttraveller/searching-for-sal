import { pipe } from '../../profiles.js';
import { eased } from '../../../edges.js';
import { add, box, group, line, pi, pole, ring } from '../../../render.js';
import { sway } from '../../../luca/answers-47.js';

// ---- By the door: the delivery bag and the bicycle chain -------------
export function hooks() {
  const X = 4.9,
    Z = -0.28;
  box(X, 1.62, Z, 0.03, 0.06, 0.4, 0x6b3a1e, 'wood');
  for (const dz of [-0.12, 0.12])
    line(X - 0.015, 1.62, Z + dz, X - 0.07, 1.66, Z + dz, 0.006, 0x8a7a5a, 'pole', 'white', 'metal');
  // An insulated bag, red, the shop's name long worn off its flap.
  sway(
    X - 0.07,
    1.66,
    Z - 0.12,
    [X - 0.25, 1.35, Z - 0.12],
    0.2,
    ['Swing the bag', 'Swing the bag again'],
    0.12,
    () => {
      group(
        X - 0.25,
        1.35,
        Z - 0.12,
        0,
        () => {
          eased(0, 0, 0, 0.362, 0.298, 0.121, 0xa3221a, 0, 0, 0, 'lit', 'white', 0.19);
          eased(0, 0.14, 0, 0.369, 0.038, 0.135, 0x8f1916, 0, 0, 0, 'lit', 'white', 0.22);
          const loop = pipe(
            'deliveryBail',
            [
              [-0.083, 0.12, 0.067],
              [0.023, 0.243, 0.04],
              [0.18, 0.31, 0],
              [0.176, 0.248, 0.028],
              [0.097, 0.12, 0.067],
            ],
            0.009,
          );
          for (const s of [-1, 1]) {
            add(loop, 0, 0, 0, 1, 1, s, 0x1d1d1d);
            eased(0, 0.096, 0.059 * s, 0.338, 0.101, 0.02, 0xb1261f);
            eased(0, 0.046, 0.068 * s, 0.313, 0.008, 0.008, 0x651915);
            for (const t of [-1, 1]) {
              eased(0.09 * t, 0.015, 0.063 * s, 0.024, 0.225, 0.008, 0x241d1c);
              eased(0.09 * t, 0.064, 0.071 * s, 0.033, 0.033, 0.012, 0x1a1717);
              box(0.09 * t, 0.065, 0.078 * s, 0.019, 0.009, 0.004, 0x817671);
              box(0.138 * t, 0.096, 0.069 * s, 0.044, 0.012, 0.002, 0xcac5ae);
              eased(0.18 * t, -0.01, 0.028 * s, 0.009, 0.239, 0.017, 0x721714, 0, s * 0.03);
            }
          }
        },
        1,
        0,
        0.04,
      );
    },
    'paper',
  );
  // The chain lock in a hank, the key on its ring.
  sway(
    X - 0.07,
    1.62,
    Z + 0.12,
    [X - 0.08, 1.36, Z + 0.12],
    0.2,
    ['Rattle the chain', 'Rattle the chain again'],
    0.2,
    () => {
      for (let k = 0; k < 18; k++)
        ring(
          X - 0.08,
          1.58 - k * 0.022,
          Z + 0.12 + 0.01 * Math.sin(k),
          0.012,
          0.004,
          0x5a5c58,
          (pi / 2) * (k % 2),
          0,
          'metal',
        );
      box(X - 0.08, 1.17, Z + 0.12, 0.05, 0.07, 0.03, 0x2a2a2a, 'white', 0, 0, 0, 'metal');
    },
    'clink',
  );
}
