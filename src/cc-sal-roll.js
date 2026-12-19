import { mm, sectioned, coat, sweep, oval } from './assets/wildlife.js';
// Sal's lunch, on the passenger seat of his cab (8G47) at the west curb.
// For nine years Sol Bell handed Sal the keys at six in the morning at a
// coffee cart on Canal with two buttered rolls, one with the inside pulled
// out (docs/people/sol.md). Sal still takes them that way. This one is
// open on its deli paper, half the crust eaten and the soft inside pulled
// out in a little heap beside it, saved for the pigeons. Through the
// driver's window from the sidewalk it is the only untidy thing in the
// cab, and the butter has not set: he has not been gone long.
import { add, ball, ring, plane, group, pi } from './render.js';

const crust = 0xc58844,
  crumb = 0xf1e7d2,
  butter = 0xf5cf6a,
  paper = 0xeee8da;

function lunch() {
  // The deli paper, opened out flat, and the bag folded under it.
  add('box', -0.05, 0.002, 0.07, 0.13, 0.004, 0.22, 0xe5dcc8, 'white', 0, 0.35, 0, 'lit');
  plane(0, 0.0045, 0, 0.21, 0.18, paper, 'white', 0.2, -pi / 2, 0, 'lit');
  // A corner of the paper still folded up.
  add('box', 0.09, 0.012, -0.06, 0.05, 0.002, 0.05, paper, 'white', 0.6, 0.3, 0.2, 'lit');
  const bread = coat('kaiserCrust', ['#ba7437', '#d59a51', '#edbf80', '#ffebba'], undefined, true);
  mm(
    () => {
      sectioned(
        'butteredRoll',
        [
          [0, 0],
          [0, 34],
          [5, 46],
          [22, 50],
          [27, 48],
          [28, 43],
          [24, 39],
          [10, 31],
          [8, 22],
          [8, 0],
        ],
        0xffffff,
        bread,
        38,
      );
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4;
        oval(15 * Math.cos(a), 8 + i * 0.16, 15 * Math.sin(a), 14, 0.9, 8, butter, 0.05, a);
      }
    },
    0.03,
    0.005,
    0,
  );
  mm(
    () => {
      sectioned(
        'breadBase',
        [
          [0, 0],
          [1, 36],
          [6, 42],
          [14, 41],
          [21, 29],
          [27, 0],
        ],
        crust,
        'white',
        32,
      );
      for (let j = 0; j < 5; j++)
        group(0, 0, 0, (2 * pi * j) / 5, () => {
          sweep(
            'kaiserTwist',
            [
              [0, 27, 0, 11],
              [5, 26, 15, 17],
              [1, 21, 26, 18],
              [-11, 14, 32, 13],
              [-22, 11, 29, 7],
            ],
            0xffffff,
            bread,
            14,
          );
        });
    },
    -0.07,
    0.005,
    -0.02,
  );
  // The inside, pulled out in pieces and heaped for later.
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 7; k++) {
    const a = r() * 2 * pi,
      d = r() * 0.022;
    const w = 0.016 + r() * 0.012;
    for (let j = 0; j < 5; j++)
      add(
        'pebble',
        0.02 + Math.cos(a) * d + 0.004 * Math.sin(j),
        0.011 + (k > 4 ? 0.01 : 0) + j * 0.00069,
        0.07 + Math.sin(a) * d + 0.004 * Math.cos(j),
        w * 0.65,
        w * 0.51,
        w * 0.58,
        crumb,
        bread,
        a,
        j,
      );
  }
}

export function salRoll() {
  // The cab stands at (4.315, -4.14) facing north; its passenger cushion
  // (east side) spans x 4.44 to 5.01 and z -4.66 to -4.14, topping out at
  // about y 0.487.
  group(4.74, 0.487, -4.43, 0.25, lunch);
}
