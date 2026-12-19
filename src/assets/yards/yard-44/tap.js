import { wateringCan, vessel } from '../../miniatures.js';
import { box, solid, group, pole, ring, line, pi } from '../../../render.js';
import { mover } from '../../../works.js';

// The hose tap on the rear wall, and the can under it.
export function tap() {
  const x = -0.55,
    y = 0.62,
    z = -11.1;
  box(x, y, z - 0.03, 0.05, 0.05, 0.06, 0x8c7a4a, 'white', 0, 0, 0, 'metal');
  line(x, y, z - 0.06, x, y - 0.05, z - 0.11, 0.011, 0x9c8655, 'pole', 'white', 'metal');
  vessel(x, y - 0.06, z - 0.12, 0.015, 0.022, 0x9c8655, 'sleeve', 'metal');
  pole(x, y + 0.04, z - 0.045, 0.007, 0.064, 0x9c8655, 'white', 'metal');
  ring(x, y + 0.073, z - 0.045, 0.035, 0.005, 0xa93b29, pi / 2);
  box(x, y + 0.073, z - 0.045, 0.073, 0.007, 0.008, 0xa93b29);
  // The reel, with the hose wound on it and the end trailing.
  group(0.35, 0, -11.35, 0, () => {
    for (const s of [-1, 1]) box(0.22 * s, 0.32, 0, 0.03, 0.62, 0.06, 0x2f4f3a, 'white', 0, 0, 0, 'metal');
    line(-0.22, 0.42, 0, 0.22, 0.42, 0, 0.018, 0x5a6056);
    line(-0.1, 0.42, 0, 0.1, 0.42, 0, 0.162, 0x33503a);
    for (let k = 0; k < 4; k++) ring(0.025 * k - 0.04, 0.42, 0, 0.17, 0.012, 0x3a6a3a, 0, pi / 2);
  });
  solid(0.35, 0.32, -11.35, 0.5, 0.64, 0.2);
  line(0.38, 0.28, -11.45, 0.2, 0.012, -11.8, 0.012, 0x3a6a3a);
  line(0.2, 0.012, -11.8, -0.5, 0.012, -12.2, 0.012, 0x3a6a3a);
  // A galvanised can under the spout.
  group(x, 0, -11.27, 0.4, () => {
    wateringCan(0, 0, 0x9ca0a0, 1.07);
  });
  solid(x, 0.15, -11.27, 0.24, 0.3, 0.24);
  // The water, grown from the spout while the tap runs.
  mover(
    x,
    y - 0.06,
    z - 0.12,
    (m, s) => m.makeScale(1, Math.max(0.002, s), 1),
    {
      title: ['Turn on the tap', 'Turn off the tap'],
      sound: 'metal',
      kind: 'tap',
      time: 0.35,
      reach: 1.5,
      hit: [x, y, z - 0.05, 0.12, 0.12, 0.12],
    },
    () => pole(x, y - 0.06 - 0.15, z - 0.12, 0.006, 0.3, 0xcfe0e2, 'white', 'dew'),
  );
}
