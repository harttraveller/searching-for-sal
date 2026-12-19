// The shared register body. +Z faces the cashier. Each shop fits its own drawer.
import { box, group } from '../render.js';
import { cream, iron } from '../props.js';
import { paperOnWall } from '../printshop.js';

const dark = 0x202123;

export function till(x, y, z, scale = 1, tint = 0xe7dbc4, sale = '15.25') {
  group(
    x,
    y,
    z,
    0,
    () => {
      box(0, 0.052, 0, 0.452, 0.104, 0.429, tint);
      box(0, 0.083, 0.216, 0.183, 0.011, 0.007, iron);
      box(0, 0.191, -0.071, 0.418, 0.171, 0.271, tint, 'white', 0, -0.192);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 10; j++)
          box(
            (j - 4.5) * 0.035,
            0.154 + 0.0057 * i,
            0.052 + 0.029 * i,
            0.03,
            0.031,
            0.027,
            j === 9 ? 0x863127 : j < 4 ? 0xccc1a9 : iron,
            'white',
            0,
            -0.192,
          );
      box(0, 0.231, -0.219, 0.311, 0.062, 0.016, dark);
      box(0.104, 0.306, -0.136, 0.159, 0.084, 0.092, dark);
      paperOnWall('cashier' + sale, '  ' + sale, 0.104, 0.306, -0.089, 0.147, 0.066, '#192822', '#84f8aa', 'Courier');
      box(-0.114, 0.264, -0.116, 0.141, 0.086, 0.091, iron);
      box(-0.115, 0.334, -0.107, 0.091, 0.074, 0.002, cream, 'white', 0, 0.083);
    },
    scale,
  );
}
