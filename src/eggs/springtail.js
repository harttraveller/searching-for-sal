// On the bluestone flag outside the café, among the ants: a springtail, a
// millimetre and a half of blue-grey with its forked tail folded under it.
// Come within a centimetre and the fork snaps down and it is gone, a
// hundred times its length, and lands, and folds the fork again. World
// frame, from street().
import { animateParts, ball, box, pi } from '../render.js';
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
      for (const s of [-1, 1]) box(s * 0.0002, 0.0007, 0.0013, 0.00005, 0.00005, 0.0007, grey, 'white', s * 0.4);
      box(0, 0.0001, -0.0004, 0.00012, 0.00006, 0.0009, 0x8892a0);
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
