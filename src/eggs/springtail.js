// On the bluestone flag outside the café, among the ants: a springtail, a
// millimetre and a half of blue-grey with its forked tail folded under it.
// Come within a centimetre and the fork snaps down and it is gone, a
// hundred times its length, and lands, and folds the fork again. World
// frame, from street().
import { animateParts, ball, line, pi } from '../render.js';
import { egg, every, play } from './kit.js';

const spots = [
  [-0.74, -5.38],
  [-0.81, -5.31],
  [-0.69, -5.27],
  [-0.77, -5.44],
];
export function springtail() {
  let from = 0,
    to = 0,
    since = -99;
  const bug = animateParts(
    0,
    0,
    0,
    (m) => {
      const t = Math.min(1, (performance.now() - since) / 380);
      const [x0, z0] = spots[from],
        [x1, z1] = spots[to];
      const x = x0 + (x1 - x0) * t,
        z = z0 + (z1 - z0) * t,
        y = 0.002 + 0.05 * Math.sin(pi * t);
      m.makeRotationY(Math.atan2(x1 - x0, z1 - z0) + 6 * t).setPosition(x, y, z);
      return t >= 1;
    },
    () => {
      const grey = 0x56606e;
      ball(0, 0.0004, 0, 0.0005, 0.0005, 0.0015, grey);
      ball(0, 0.0005, 0.0008, 0.0004, 0.0004, 0.0004, 0x3e4654);
      for (const s of [-1, 1]) {
        const pin = (a, b, r) =>
          line(
            ...a.map((q, i) => q * 0.0001 * (i ? 1 : s)),
            ...b.map((q, i) => q * 0.0001 * (i ? 1 : s)),
            r * 0.0001,
            grey,
            'twig',
          );
        ball(s * 0.000158, 0.00055, 0.00086, 0.000092, 0.000084, 0.00009, 0x1b1922);
        pin([0.74, 5.9, 9.1], [1.64, 7.2, 11.4], 0.27);
        pin([1.64, 7.2, 11.4], [2.9, 7.7, 14.9], 0.19);
        pin([0.2, 1.7, -5.4], [0.53, 1.1, -1.6], 0.38);
        pin([0.53, 1.1, -1.6], [1.3, 0.71, 3.1], 0.22);
        for (const i of [-1, 0, 1]) {
          pin([1.2, 3, i * 2], [3.3, 2.8, i * 3], 0.28);
          pin([3.3, 2.8, i * 3], [4, 0.2, i * 4], 0.21);
        }
      }
    },
    3,
  );
  every((s) => {
    if (s.size !== 3 || Math.abs(s.feet) > 0.01 || performance.now() - since < 600) return;
    const [x, z] = spots[to];
    if (Math.hypot(s.x - x, s.z - z) > 0.012) return;
    from = to;
    to = (to + 1 + (Math.floor(s.clock) % 2)) % spots.length;
    since = performance.now();
    bug.asleep = false;
    play('tick', 2);
    egg('springtail', 'Furcula', 'Came close enough to a springtail on the bluestone to make it jump.');
  });
}
