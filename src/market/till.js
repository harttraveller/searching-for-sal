// The till on its cabinet at the south end of the deli case. Its drawer
// runs out on no sale: the float, a roll of quarters split, the
// lottery's pay-outs clipped under the tens. Beside it the house charge
// book open at October, and the morning's delivery sheet on the spike.
// Built in the frame of the cabinet's group in groceries.js restock():
// x across the cabinet, +z toward the street, the top at 0.915.
import { add, box, group, line, pi, pole } from '../render.js';
import { slide } from '../works.js';
import { brass, iron } from '../block.js';
import { slip } from './sheet.js';

function drawer() {
  // The till is built at 0.759 of its size; so is its drawer.
  group(
    0,
    0.916,
    0,
    0,
    () =>
      slide(
        0,
        0.04,
        0.2,
        [0, 0, 0.23],
        {
          title: ['Ring no sale', 'Shut the drawer'],
          sound: 'none',
          kind: 'till',
          time: 0.28,
          reach: 1.6,
          hit: [0, 0.045, 0.214, 0.44, 0.07, 0.02],
          then: (open, audio) => audio.market?.('till', open),
        },
        () => {
          box(0, 0.04, 0.218, 0.44, 0.068, 0.012, 0x3a3734);
          box(0, 0.045, 0.222, 0.08, 0.012, 0.006, brass, 'white', 0, 0, 0, 'metal');
          box(0, 0.012, 0.02, 0.42, 0.008, 0.38, 0x1c1c1b);
          for (const s of [-1, 1]) box(s * 0.205, 0.035, 0.02, 0.008, 0.05, 0.38, 0x1c1c1b);
          for (let k = 0; k < 5; k++) {
            const x = -0.168 + k * 0.084;
            box(x + 0.042, 0.035, -0.07, 0.004, 0.046, 0.2, 0x262625);
            const n = [3, 5, 11, 4, 38][k];
            for (let j = 0; j < Math.min(n, 8); j++)
              box(x, 0.018 + j * 0.0012, -0.07 + 0.002 * (j % 3), 0.07, 0.001, 0.16, k === 4 ? 0xcbd2bd : 0xb5c2a6, 'white', 0.02 * (j % 2), 0, 0, 'petal');
            box(x, 0.03, -0.12, 0.05, 0.004, 0.06, 0x8b8f8a, 'white', 0, 0.3, 0, 'metal');
          }
          for (let k = 0; k < 8; k++) {
            const x = -0.18 + k * 0.051;
            box(x + 0.025, 0.03, 0.12, 0.004, 0.036, 0.1, 0x262625);
            const n = [12, 9, 16, 7, 4, 20, 2, 6][k],
              r = [0.0121, 0.0106, 0.0089, 0.0095, 0.0121, 0.0106, 0.0089, 0.013][k];
            for (let j = 0; j < n; j++)
              add('round', x, 0.017 + j * 0.0018, 0.13 - 0.01 * (j % 2), r * 2, 0.0017, r * 2, k % 4 === 2 ? 0xb27a4a : 0xc9c7bf, 'white', 0.4, 0, 0, 'metal');
          }
          // A roll of quarters broken open across the cups.
          add('pole', 0.1, 0.03, 0.17, 0.028, 0.1, 0.028, 0xc9a77a, 'white', 0, 0, pi / 2);
        },
      ),
    0.759,
  );
}

export function register() {
  group(-8.771, 0, 5.228, pi / 2, () => {
    drawer();
    // The charge book, open, a pencil in the gutter.
    group(-0.06, 0.917, -0.29, 0.1, () => {
      box(0, 0.004, 0, 0.19, 0.008, 0.13, 0x5a2a20);
      slip('mkCharge', 0, 0.0095, 0, 0.17, 0xf3ecd6, 0, -pi / 2, 0, 1.04);
      line(-0.06, 0.012, -0.055, 0.07, 0.012, -0.05, 0.003, 0xd8a13a);
    });
    // The spike, with the morning's sheet on it and two under that.
    group(0.15, 0.915, -0.31, 0, () => {
      pole(0, 0.006, 0, 0.03, 0.012, iron, 'white', 'metal');
      line(0, 0.01, 0, 0, 0.12, 0, 0.0015, 0x9a9c9a, 'pole', 'white', 'metal');
      for (const k of [0, 1]) box(0, 0.03 + k * 0.006, 0, 0.1, 0.001, 0.14, 0xf1e9d3, 'white', 0.5 * k - 0.4, 0.05, 0, 'petal');
      group(0, 0.044, 0, 0.15, () => slip('mkDelivery', 0, 0, 0, 0.13, 0xf6f0de, 0, -pi / 2 + 0.08, 0.03));
    });
  });
}
