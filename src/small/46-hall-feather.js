import { pipe } from '../assets/profiles.js';
// 46 Hudson, the top landing: the draught feather, 7 cm.
// The super's board on the roof door says LATCH BULKHEAD / HEAT ESCAPES!
// When the bulkhead is left open the cold comes down the stairs along the
// floor. A lampman pushed a pin into the skirting here and hung a
// pigeon's down feather on it by a thread: still, the bulkhead is shut;
// lifting, it is open. The card beside it is their book of it.
// Building frame at the hall's floor 4 (10.4 m). The flats' wall is the
// corridor's street side, its face at depth 8.0.
import { add, animateParts, ball, line, pi } from '../render.js';
import { write } from '../handwriting.js';
import { cell, slip, thread, found, seeded } from './kit-44-46.js';

cell('h46draught', 1.05, (c, w) =>
  write(c, 'DRAUGHT, 46 top|still: bulkhead shut|lifts: open. Tell Supt.|Oct 3    lifts   told|Oct 19  lifts   told|Oct 28  lifts', 10, 34, { who: 'r brandt lampman', px: 22, leading: 33, width: w - 14 }),
);

export function feather46() {
  const x = 2.95,
    z = -8.041, // the face of the skirting
    y = 0.085;
  // The pin, into the skirting, and its thread.
  line(x, y, z + 0.004, x, y, z - 0.02, 0.0004, 0xc7c9c9, 'pole', 'white', 'alloy');
  ball(x, y, z + 0.002, 0.0024, 0.0024, 0.0024, 0x2f5a8e, 'white', 'petal');
  const r = seeded(355);
  // The down feather on 3 cm of thread: a short quill and a cloud of barbs.
  animateParts(
    x,
    y,
    z - 0.018,
    (m, t) => {
      const gust = 0.5 + 0.5 * Math.sin(t * 0.23) * Math.sin(t * 0.61);
      m.makeRotationX(-0.25 - 0.55 * gust + 0.08 * Math.sin(t * 5.3));
    },
    () => {
      const fx = x,
        fy = y - 0.03,
        fz = z - 0.018;
      thread(x, y, z - 0.018, fx, fy + 0.004, fz, 0xd8d0c0, 0.0002);
      line(fx, fy + 0.004, fz, fx, fy - 0.012, fz, 0.0004, 0xe8e4dc, 'pole', 'white', 'petal');
      for (let k = 0; k < 76; k++) {
        const a = r() * 2 * pi,
          h = fy + 0.002 - 0.014 * r(),
          l = 0.008 + 0.01 * r();
        const barb = pipe(
          'downQuill',
          [
            [0, 0, 0],
            [0.42, -0.1, 0.05],
            [0.81, -0.42, 0.06],
            [1, -0.83, 0.11],
          ],
          0.008,
          7,
          4,
        );
        add(barb, fx, h, fz, l, l, l, k % 3 ? 0xd8d6d2 : 0xb8b6b4, 'white', 0, a, r() * 0.61, 'petal');
      }
    },
    0.2,
  );
  // The card, on the same pin's neighbour.
  slip('h46draught', x - 0.075, 0.07, z - 0.002, 0.06, 0xe6dcc4, pi);
  found(
    '46-hall-feather',
    'The bulkhead',
    'Read the lampmen’s draught feather on the top landing of 46 Hudson.',
    x,
    0,
    z - 0.05,
    0.12,
  );
}
