import { loft, pipe } from '../../profiles.js';
import { eased } from '../../../edges.js';
import { folio } from '../../household.js';
import { paperOnWall } from '../../../printshop.js';
import { add, box, group, pi } from '../../../render.js';

// ---- Left on the banquette ------------------------------------------------
// A canvas bag with a baguette and the Gazette, by the first table; a
// folded scarf and a library book by the third.
export function bench() {
  const seat = 0.49;
  group(4.15, seat, -2.55, 0.15, () => {
    const canvas = loft('canvasBag', [
      [0, 0],
      [0, 0.052, 0.122],
      [0.026, 0.066, 0.159],
      [0.122, 0.068, 0.172],
      [0.231, 0.055, 0.163, -0.008],
      [0.256, 0.06, 0.164, -0.006],
      [0.26, 0.056, 0.163, -0.006],
      [0.256, 0.052, 0.158, -0.006],
      [0.194, 0.056, 0.154],
      [0.02, 0.055, 0.144],
      [0.017, 0],
    ]);
    add(canvas, 0, 0, 0, 1, 1, 1, 0xd9cdb0);
    const handle = pipe(
      'shoppingLoop',
      [
        [0.044, 0.237, -0.089],
        [0.053, 0.37, -0.079],
        [0.053, 0.428, 0],
        [0.05, 0.37, 0.077],
        [0.041, 0.233, 0.092],
      ],
      0.006,
    );
    for (const yaw of [0, pi]) add(handle, 0, 0, 0, 1, 1, 1, 0xbdac84, 'white', 0, yaw);
    group(
      -0.012,
      0.18,
      -0.057,
      0,
      () => {
        const crust = loft('baton', [
          [0, 0.022],
          [0.066, 0.03],
          [0.321, 0.031],
          [0.393, 0.029],
          [0.417, 0.022],
          [0.435, 0.009],
          [0.438, 0],
        ]);
        add(crust, 0, 0, 0, 1, 1, 1, 0xc08237);
        for (let j = 0; j < 5; j++) {
          add('ball', 0.018, 0.113 + j * 0.063, 0.021, 0.012, 0.014, 0.045, 0xf1c987, 'white', 0.63, 0.76);
        }
      },
      1,
      -0.18,
      -0.13,
    );
    group(
      0.002,
      0.292,
      0.069,
      -pi / 2,
      () => {
        eased(0, 0, 0, 0.134, 0.213, 0.021, 0xeadfc5);
        paperOnWall(
          'toteEdition',
          'Village Gazette|THURSDAY     OCTOBER  29|Main to be fixed|by Tuesday',
          0,
          0.046,
          0.011,
          0.128,
          0.1,
          '#eadfc5',
          '#413422',
          'Georgia',
        );
      },
      1,
      -0.12,
    );
  });
  group(4.12, seat, -5.2, -0.3, () => {
    for (const h of [0.013, 0.037]) eased(0, h, 0, 0.32, 0.026, 0.2, 0x3e5c78, 0, 0, 0, 'lit', 'white', 0.22);
    for (let j = 0; j < 20; j++)
      box(-0.163, 0.014, 0.009 * j - 0.091, 0.027, 0.003, 0.005, 0x3e5c78, 'white', 0.07 * Math.sin(j));
    for (let k = 0; k < 4; k++) box(-0.12 + 0.08 * k, 0.051, 0, 0.012, 0.002, 0.2, 0x9a3a2a);
    folio(0.05, 0.065, 0.02, 0.16, 0.03, 0.23, 0x6b2a22, 0.2);
    box(0.05, 0.0805, 0.02, 0.13, 0.001, 0.05, 0xe9e1cc, 'white', 0.2);
  });
}
