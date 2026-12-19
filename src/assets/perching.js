import { loft } from './profiles.js';
import { add, ball, line, group, pi } from '../render.js';

// Perched house sparrow. Local dimensions are millimetres.
export function houseSparrow(peck = false) {
  group(
    0,
    0,
    0,
    0,
    () => {
      const body = loft(
        'sparrowBack',
        [
          [-52, 0, 0, -10],
          [-44, 11, 9, -7],
          [-26, 22, 17, -3],
          [-4, 27, 23],
          [17, 26, 26],
          [32, 23, 21, -3],
          [45, 15, 16, -8],
          [52, 0, 0, -12],
        ],
        18,
      );
      add(body, 0, 42, 0, 1, 1, 1, 0x806348, 'white', pi / 2);
      ball(0, 35, 12, 49, 42, 72, 0xc4b69c);
      for (const side of [-1, 1]) {
        add('ball', side * 22, 47, -12, 17, 34, 72, 0x513526, 'white', 0.19, -0.13 * side);
        for (let i = 0; i < 4; i++) {
          add(
            'ball',
            side * (27 - i),
            41 + i * 5,
            -22 - i * 3,
            6,
            8,
            54,
            i % 2 ? 0x785238 : 0x956a46,
            'white',
            0.25,
            -0.18 * side,
          );
          add('ball', side * (23 + i * 3), 49 + i * 3, 5 - i * 2, 7, 4, 19, 0xe0cdaf, 'white', -0.36);
        }
        for (let j = 0; j < 3; j++)
          add(
            'ball',
            side * (3 + j * 4),
            48 + j,
            -68,
            9,
            5,
            74 - j * 3,
            j === 2 ? 0x726148 : 0x534331,
            'white',
            0.18,
            -0.05 * side,
          );
        const x = side * 10;
        line(x, 26, 0, x, 12, -5, 1.7, 0xa87250);
        line(x, 12, -5, x, 2, 2, 1.36, 0xb88762);
        for (const j of [-1, 0, 1]) line(x, 2, 2, x + j * 5, 0.7, 14 - Math.abs(j) * 3, 0.87, 0x926344);
        line(x, 2, 2, x, 0.74, -7, 0.89, 0x926344);
      }
      group(
        0,
        53,
        32,
        0,
        () => {
          ball(0, 12, 12, 43, 39, 41, 0x663f2b);
          ball(0, 21, 14, 32, 24, 34, 0x766f68);
          ball(0, -1, 20, 29, 24, 20, 0x261f19);
          for (const side of [-1, 1]) {
            ball(16 * side, 7, 15, 14, 18, 28, 0xcabda5);
            ball(side * 17, 16, 21, 8, 9, 16, 0x211912);
            ball(side * 19.7, 17, 21, 5, 5, 5, 0x131311, 'white', 'porcelain');
            ball(side * 21.8, 18, 22, 1.05, 1.05, 1.05, 0xece2c5);
          }
          add(
            loft(
              'grainBill',
              [
                [0, 6, 7],
                [5, 6, 6],
                [17, 0],
              ],
              10,
            ),
            0,
            12,
            28,
            1,
            1,
            1,
            0x342d23,
            'white',
            pi / 2 + 0.18,
          );
        },
        1,
        peck ? 1.12 : 0,
      );
    },
    0.001,
  );
}
