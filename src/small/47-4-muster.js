import { loft } from '../assets/profiles.js';
// 47, fourth floor, Vera Low's room: the top of Luca's flue casing, at
// 7 cm. Here the chase is warmest and driest, and the east side's lampmen
// meet before the lamps are lit: their round (one lamp each, stops 2, 4, 6
// and 8), the week's dusk table copied out of the almanac, spare glasses for
// the chute lamps (watch crystals, sorted by size on a domino shelf), oil
// in a lipstick tube. A brass bell off a cat's collar hangs on a thread
// that runs down the chase past 47/3 to the wick room at 47/2: pulled, it
// calls whoever is below. The skewer ladder arrives through the floor.
// Built in the storey's frame; the casing (kit chase) stands at (x, z).
import { add, ring as eyelet, animateParts, ball, box, group, line, pole } from '../render.js';
import { touch } from '../touch.js';
import { at2, cell, chase, egg, flame, found, nail, paper, pen, pi, pool, region, rows, thread, wallPool } from './kit-45-47.js';

const liu = pen('Liu, lampman of the short lease, east side');
cell('dusk47', 0.72, (c, w) => {
  rows(c, ['EAST ROUND · DUSK'], 12, 22, 'bold #px Georgia', 13);
  rows(c, ['from the Farmers’ Almanac, N.Y.'], 12, 40, 'italic #px Georgia', 11);
  c.fillRect(10, 48, w - 20, 1.2);
  const lines = [
    'Thu 29   sun sets 6.00   dark 6.28',
    'Fri 30            5.59           6.27',
    'Sat 31            5.57   (parade)',
    'Sun 1   clocks back:  4.56   5.24',
    '',
    'Okafor 2 · Hogan 4 · Liu 6 · Dunne 8',
    'Meet here 5.40. Oil from Hogan.',
    'Stop 6: quiet while the band plays.',
  ];
  lines.forEach((t, k) => liu(c, t, 12, 74 + k * 21, 15, w - 20));
});

export function muster47(x, z, yaw) {
  const W = 0.3;
  chase(x, z, yaw, { w: W, d: 0.24, door: -0.06 });
  let ring = 0;
  group(x, 0, z, yaw, () => {
    // The wall behind, warm brick where the plaster has come away.
    box(0, 0.3, 0.003, W - 0.034, 0.58, 0.004, 0x8e4c34, 'brick');
    wallPool(0, 0.1, 0.0055, 0.26, 0.2, 0x4a2410);
    // The domino shelf on two nails, the glasses on it smallest first.
    nail([-0.1, 0.07, 0.016], [-0.1, 0.07, 0.003]);
    nail([-0.04, 0.07, 0.016], [-0.04, 0.07, 0.003]);
    box(-0.07, 0.074, 0.012, 0.075, 0.006, 0.02, 0xf2ede0);
    for (let k = 0; k < 6; k++) {
      const r = 0.0045 + k * 0.0008;
      pole(-0.102 + k * 0.012, 0.0785 + r * 0.25, 0.012, r, r * 0.5, 0xdde8ea, 'white', 'glass');
    }
    // The oil, in a lipstick tube with its cap off.
    pole(-0.11, 0.012, 0.19, 0.0055, 0.024, 0xc8a040, 'white', 'metal');
    pole(-0.11, 0.026, 0.19, 0.0045, 0.004, 0x8a6a20, 'white', 'glass');
    pole(-0.095, 0.009, 0.2, 0.006, 0.018, 0x1a1a1a, 'white', 'metal');
    // Their lamp, and the round pinned up beside it.
    box(0.08, 0.004, 0.16, 0.024, 0.008, 0.012, 0xf2ede0);
    pole(0.08, 0.0095, 0.16, 0.009, 0.003, 0xd0d8d8, 'white', 'glass');
    flame(0.08, 0.016, 0.16, 0.0018);
    pool(0.04, 0, 0.13, 0.26, 0.22, 0x7a4a1a);
    group(0.142, 0.075, 0.12, -pi / 2, () => {
      paper('dusk47', 0, 0, 0, 0.05, 0xefe4c8);
      pole(0, 0.031, 0.001, 0.0012, 0.002, 0xc8a050, 'white', 'metal');
    });
    // The ladder, up through a hole in the boards from 47/3.
    box(0.115, 0.0004, 0.025, 0.04, 0.0008, 0.03, 0x0c0806);
    for (const s of [-1, 1])
      line(0.115 + s * 0.012, -0.3, 0.03, 0.115 + s * 0.012, 0.09, 0.03, 0.0012, 0xd8b880, 'pole', 'wood');
    for (let k = 1; k < 5; k++) line(0.103, k * 0.021, 0.03, 0.127, k * 0.021, 0.03, 0.0008, 0xe8d0a0, 'pole', 'wood');
    // The bell, on its thread down the chase, through the same hole.
    nail([0.06, 0.16, 0.016], [0.06, 0.16, 0.003]);
    thread([0.06, 0.16, 0.012], [0.105, -0.3, 0.025], 0xe8dcc0, 0.00035);
    animateParts(
      0.06,
      0.16,
      0.012,
      (m) => {
        ring = Math.max(0, ring - 0.012);
        const t = performance.now() / 1000;
        m.makeRotationZ(0.5 * ring * Math.sin(t * 18));
      },
      () => {
        line(0.06, 0.16, 0.012, 0.06, 0.142, 0.012, 0.0003, 0xe8dcc0);
        eyelet(0.06, 0.141, 0.012, 0.00142, 0.00033, 0xc9a14c, 0, 0, 'metal');
        const bell = loft('catJingle', [
          [0, 0.8],
          [0.22, 2],
          [1, 3.2],
          [3.4, 4.45],
          [4.4, 4.71],
          [5, 4.29],
          [7.3, 3.45],
          [8.1, 2.34],
          [8.54, 1.17],
          [8.7, 0],
        ]);
        add(bell, 0.06, 0.1314, 0.012, 0.001, 0.001, 0.001, 0xd0a840, 'white', 0, 0, 0, 'metal');
        eyelet(0.06, 0.136, 0.012, 0.00461, 0.00019, 0x986a2e, pi / 2, 0, 'metal');
        for (const s of [-1, 1]) {
          ball(0.06 + s * 0.0036, 0.1336, 0.0131, 0.00126, 0.00113, 0.0012, 0x3f2812);
          line(0.06, 0.13161, 0.012, 0.06 + s * 0.0036, 0.1336, 0.0131, 0.00022, 0x4f3720);
        }
      },
      0.7,
    );
  });
  const [bx, bz] = at2(x, z, yaw, 0.06, 0.012);
  touch(bx, 0.136, bz, 0.012, 0.25, 'Ring down the chase', (audio) => {
    ring = 1;
    audio.hand('ding', true);
    egg(
      '47-4-bell',
      'Down the chase',
      'You rang the lampmen’s bell at the top of Luca’s flue at 47, and it rang in the wick room two floors down.',
    );
  });
  found(
    region(at2(x, z, yaw, -0.13, 0.02), at2(x, z, yaw, 0.13, 0.22), [0.07, 0.008], 0.1),
    '47-4-muster',
    'The top of the flue',
    'You walked in under the casing of Luca’s flue at the top of 47, where the east lampmen meet before dusk.',
  );
}
