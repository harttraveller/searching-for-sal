import { pole, group, add, line, pi } from '../../render.js';
import { green } from '../../block.js';

export function pot(x, y, z, s, id) {
  group(
    x,
    y,
    z,
    id,
    () => {
      add('cap', 0, 0.165, 0, 0.408, 0.33, 0.408, id % 2 ? 0x9e4124 : green, 'white', pi);
      pole(0, 0.312, 0, 0.222, 0.051, 0xc6784c);
      pole(0, 0.34, 0, 0.188, 0.016, 0x382819);
      for (let j = 0; j < 8; j++) {
        const h = 0.33 + 0.21 * Math.cos(j * 7 + id) + j * 0.057;
        group(0, 0.34, 0, j * 2.4, () => {
          line(0, 0, 0, 0.13, h, 0, 0.009, 0x517332, 'twig');
          for (let k = 0; k < 5; k++) {
            let a = k * 0.176 + 0.26,
              r = a * 0.13,
              sg = k % 2 ? -1 : 1;
            add(
              'pebble',
              r + 0.07,
              h * a,
              sg * 0.058,
              0.254,
              0.045,
              0.152,
              [0x235331, 0x436d38, 0x869546][(k + j) % 3],
              'white',
              0,
              sg * -0.58,
              -0.27 + k * 0.14,
            );
          }
        });
      }
    },
    s,
  );
}
