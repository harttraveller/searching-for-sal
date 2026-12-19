import { flowerPot } from '../../assets/household.js';
import { loft } from '../profiles.js';
import { pole, group, add, line, pi } from '../../render.js';
import { green } from '../../block.js';

export function pot(x, y, z, s, id) {
  group(
    x,
    y,
    z,
    id,
    () => {
      flowerPot(0, 0, 0, 0.222, 0.36, id % 2 ? 0x9e4124 : green);
      for (let j = 0; j < 8; j++) {
        const h = 0.33 + 0.21 * Math.cos(j * 7 + id) + j * 0.057;
        group(0, 0.304, 0, j * 2.4, () => {
          line(0, 0, 0, 0.13, h, 0, 0.009, 0x517332, 'twig');
          for (let k = 0; k < 5; k++) {
            let a = k * 0.176 + 0.26,
              r = a * 0.13,
              sg = k % 2 ? -1 : 1;
            const form = loft(
              'rubberLeaf',
              [
                [0, 0],
                [0.02, 0.012, 0.004],
                [0.069, 0.046, 0.006, 0.009],
                [0.128, 0.052, 0.008, 0.025],
                [0.173, 0.033, 0.006, 0.026],
                [0.205, 0, 0, 0.012],
              ],
              10,
            );
            group(r, h * a, 0, sg * 1.23, () => {
              add(form, 0, 0, 0, 1, 1, 1, [0x235331, 0x436d38, 0x869546][(k + j) % 3], 'white', 1.17 - 0.08 * k);
              line(0, 0, 0, 0, 0.064 + 0.007 * k, 0.137, 0.002, 0x79954c, 'twig');
            });
          }
        });
      }
    },
    s,
  );
}
