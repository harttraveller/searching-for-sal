import { line } from '../../../render.js';
import { flat } from '../../../printshop.js';
import { add, box, group, pi, pole } from '../../../render.js';
import { slide } from '../../../works.js';
import { brass } from '../../../block.js';

export function drawer() {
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
          for (const s of [-1, 1]) {
            box(s * 0.211, 0.024, 0.01, 0.006, 0.011, 0.36, 0x898889, 'white', 0, 0, 0, 'metal');
            for (let i = 0; i < 3; i++)
              add('pole', s * 0.214, 0.024, -0.125 + 0.12 * i, 0.014, 0.004, 0.014, 0x434040, 'white', 0, 0, pi / 2);
          }
          for (let k = 0; k < 5; k++) {
            const x = -0.168 + k * 0.084;
            box(x + 0.042, 0.035, -0.07, 0.004, 0.046, 0.2, 0x262625);
            const n = [3, 5, 11, 4, 38][k];
            for (let j = 0; j < Math.min(n, 8); j++)
              box(
                x,
                0.018 + j * 0.0012,
                -0.07 + 0.002 * (j % 3),
                0.07,
                0.001,
                0.16,
                k === 4 ? 0xcbd2bd : 0xb5c2a6,
                'white',
                0.02 * (j % 2),
                0,
                0,
                'petal',
              );
            const value = [1, 5, 10, 20, 50][k];
            flat(
              'mkNote' + value,
              '$ ' + value + ' $',
              x,
              0.019 + Math.min(n, 8) * 0.0012,
              -0.047,
              0.055,
              0.024,
              '#ccd1b4',
              '#354736',
              'Georgia',
            );
            line(x, 0.036, -0.158, x, 0.029, -0.089, 0.0022, brass);
            box(x, 0.03, -0.12, 0.05, 0.004, 0.06, 0x8b8f8a, 'white', 0, 0.3, 0, 'metal');
          }
          for (let k = 0; k < 8; k++) {
            const x = -0.18 + k * 0.051;
            box(x + 0.025, 0.03, 0.12, 0.004, 0.036, 0.1, 0x262625);
            const n = [12, 9, 16, 7, 4, 20, 2, 6][k],
              r = [0.0121, 0.0106, 0.0089, 0.0095, 0.0121, 0.0106, 0.0089, 0.013][k];
            for (let j = 0; j < n; j++)
              add(
                'round',
                x,
                0.017 + j * 0.0018,
                0.13 - 0.01 * (j % 2),
                r * 2,
                0.0017,
                r * 2,
                k % 4 === 2 ? 0xb27a4a : 0xc9c7bf,
                'white',
                0.4,
                0,
                0,
                'metal',
              );
          }
          // A roll of quarters broken open across the cups.
          add('pole', 0.1, 0.03, 0.17, 0.028, 0.1, 0.028, 0xc9a77a, 'white', 0, 0, pi / 2);
        },
      ),
    0.759,
  );
}
