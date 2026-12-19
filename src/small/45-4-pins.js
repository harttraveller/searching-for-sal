import { pinProfile } from '../assets/minuscule.js';
// 45, fourth floor, Mrs Park's room: the pins, at 7 cm. Pins fall from the
// quilt on the design wall and go down between the boards into the joist
// bay below, which the short lease holds and must keep clear. Its people
// fish them up with a toy horseshoe magnet on a thread wound round a
// matchstick, and lay them out for the tenant along the foot of the
// skirting, heads one way, with a note of the count. A wick in a watch
// crystal hangs on a pin in the skirting to work by. Built in the storey's
// frame, at (x, z) against a wall behind local -z after 'yaw'.
import { add, ball, box, group, line, plane, pole } from '../render.js';
import { mover } from '../works.js';
import { cell, egg, flame, nail, paper, pen, pi, pool, rows, thread, wallPool } from './kit-45-47.js';

const pell = pen('pell');
cell('pins45', 0.8, (c, w) => {
  rows(c, ['S.L.T.A.  ·  45 / 4  ·  BAY 2'], 12, 22, 'bold #px Georgia', 12);
  c.fillRect(10, 30, w - 20, 1.2);
  const lines = [
    'Taken up from the bay under the',
    'quilt wall, Oct. 1 to 28:',
    '   22 pins, dressmaker’s',
    '   4 pins, glass head (2 red)',
    '   1 needle, sharps 9',
    '   1 snap, black',
    'Laid out for the tenant. Loose metal',
    'is not carried.      O. Pell, Sec.',
  ];
  lines.forEach((t, k) => pell(c, t, 12, 56 + k * 22, 16, w - 20));
});

export function pins45(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    // The gap between two boards, where they went.
    plane(0, 0.0004, 0.06, 0.5, 0.0035, 0x0e0a06, 'white', 0, -pi / 2);
    plane(0, 0.0003, 0.06, 0.5, 0.008, 0x3a2a1c, 'white', 0, -pi / 2);
    // The pins, laid out heads to the left along the skirting's foot.
    for (let k = 0; k < 22; k++) {
      const px = -0.2 + k * 0.0085,
        pz = 0.012 + (k % 2) * 0.0009;
      line(px, 0.0005, pz, px + 0.0005, 0.0005, pz + 0.026, 0.00028, 0xc8ccd0, 'pole', 'white', 'alloy');
      ball(px, 0.0006, pz, 0.0012, 0.0012, 0.0012, 0xb8bcc0, 'white', 'alloy');
    }
    for (let k = 0; k < 4; k++) {
      const px = -0.0 + k * 0.011,
        pz = 0.012;
      line(px, 0.0008, pz, px, 0.0008, pz + 0.032, 0.0003, 0xc8ccd0, pinProfile(), 'white', 'alloy');
      ball(px, 0.0016, pz, 0.003, 0.003, 0.003, k < 2 ? 0xc02020 : k === 2 ? 0x2a5aa0 : 0xe8e0c8, 'white', 'glass');
    }
    line(0.06, 0.0005, 0.012, 0.061, 0.0005, 0.042, 0.00022, 0xd0d4d8, 'pole', 'white', 'alloy');
    pole(0.074, 0.0008, 0.02, 0.0035, 0.0016, 0x1a1a1a, 'white', 'metal');
    // The count, leaning on the skirting.
    paper('pins45', 0.11, 0.024, 0.006, 0.04, 0xece2c8, 0, -0.22);
    // The lantern: a watch crystal on a pin, a wick, a tin back.
    nail([0.15, 0.06, 0.008], [0.15, 0.06, -0.004]);
    line(0.15, 0.06, 0.008, 0.15, 0.048, 0.01, 0.0003, 0x8a8a84);
    pole(0.15, 0.044, 0.01, 0.007, 0.0025, 0x6a6a64, 'white', 'metal');
    ball(0.15, 0.046, 0.01, 0.0118, 0.006, 0.0118, 0xdde4e4, 'white', 'glass');
    flame(0.15, 0.0475, 0.01, 0.0012);
    pool(0.15, 0, 0.04, 0.16, 0.12, 0x7a4c1c);
    wallPool(0.15, 0.04, 0.0015, 0.12, 0.08, 0x5a3a16);
    // The rod: a matchstick laid across two cotton reels, the thread wound
    // on it, down through the gap to the magnet.
    for (const s of [-1, 1]) {
      pole(-0.05 + s * 0.026, 0.008, 0.06, 0.006, 0.016, 0xe0d0b0, 'wood');
      pole(-0.05 + s * 0.026, 0.0165, 0.06, 0.0075, 0.0015, 0xc8b490, 'wood');
    }
    add('box', -0.05, 0.019, 0.06, 0.058, 0.0022, 0.0022, 0xe8d4a0, 'wood');
    ball(-0.079, 0.019, 0.06, 0.0034, 0.003, 0.003, 0x2a2a22);
    pole(-0.05, 0.019, 0.06, 0.0035, 0.004, 0xe8e0d0);
    thread([-0.05, 0.019, 0.06], [-0.05, -0.04, 0.06], 0xe8e0d0, 0.0003);
  });
  // The magnet comes up out of the gap with what it caught.
  const p = [x, z];
  group(x, 0, z, yaw, () =>
    mover(
      -0.05,
      -0.03,
      0.06,
      (m, s) => m.makeTranslation(0, 0.05 * s, 0),
      {
        title: ['Wind up the magnet', 'Let the magnet down'],
        sound: 'metal',
        kind: 'hoist',
        time: 1.4,
        reach: 1.4,
        range: 2,
        hit: [-0.05, 0.012, 0.06, 0.07, 0.03, 0.03],
        then(up) {
          if (up) egg('45-4-magnet', 'Pins from the bay', 'You wound up the short lease’s magnet from between Mrs Park’s floorboards with two pins on it.');
        },
      },
      () => {
        // A toy horseshoe magnet, red with bright poles, two pins clinging.
        for (const s of [-1, 1]) {
          box(-0.05 + s * 0.005, -0.03, 0.06, 0.0036, 0.012, 0.004, 0xc02a22);
          box(-0.05 + s * 0.005, -0.0372, 0.06, 0.0036, 0.0025, 0.004, 0xc8ccd0);
        }
        box(-0.05, -0.0235, 0.06, 0.0136, 0.0036, 0.004, 0xc02a22);
        line(-0.045, -0.0385, 0.06, -0.04, -0.052, 0.062, 0.00028, 0xc8ccd0);
        line(-0.055, -0.0385, 0.06, -0.06, -0.05, 0.058, 0.00028, 0xc8ccd0);
      },
    ),
  );
  void p;
}
