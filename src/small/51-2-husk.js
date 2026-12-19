import { pavementAnt } from '../assets/minuscule.js';
// 51 Hudson, second floor, Ed Vega's: on the boards in front of the sofa,
// where he watches the game, a sunflower-seed husk split in two, the
// ballpark habit, and a pavement ant (Tetramorium) carrying off the last
// fleck of kernel toward the gap under the skirting. Her nestmates' trail
// is a line of the same flecks. At eight millimetres a half husk is a
// striped boat hull longer than the visitor.
import { ball, group, line, pi } from '../render.js';
import { found } from './kit-49-51.js';

export const huskAt = [1.31, -4.35];

function ant(x, z, yaw, carry) {
  group(x, 0, z, yaw, () => {
    group(0, 0, 0, pi / 2, pavementAnt);
    if (carry) ball(0, 0.0007, -0.0024, 0.0012, 0.0008, 0.0011, 0xefe6cf, 'white', 'porcelain');
  });
}

export function husk() {
  const [x, z] = huskAt;
  for (const [dx, dz, a, flip] of [[0, 0, 0.4, 0], [0.011, 0.004, 2.1, 1]])
    group(x + dx, 0, z + dz, a, () => {
      // Half a husk, 11 mm long, its grey and black stripes.
      for (let k = 0; k < 5; k++) {
        const w = 0.0016 * (1 - Math.abs(k - 2) * 0.22);
        ball((k - 2) * 0.0011, 0.0006 + 0.0003 * (2 - Math.abs(k - 2)) * (flip ? -0.3 : 1), 0, w, 0.0012, 0.011, k % 2 ? 0x2a2622 : 0xb8b2a6, 'white', 'petal');
      }
    });
  ant(x - 0.006, z - 0.012, 2.6, true);
  for (let k = 1; k < 7; k++) ball(x - 0.006 + k * 0.011, 0.0003, z - 0.012 - k * 0.013, 0.0007, 0.0004, 0.0006, 0xefe6cf, 'white', 'petal');
  ant(x + 0.03, z - 0.052, 2.9, false);
  found(x, 0, z, 0.04, 0.009, 'small-51-2-husk', 'The husk', 'Stood at eight millimetres by a split sunflower-seed husk on Ed Vega’s floor while a pavement ant carried off the kernel.');
}
