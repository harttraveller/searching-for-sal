// 51 Hudson, fourth floor, Asha Rao's: under the end of the breakfast
// counter, where the clams were salted for Friday, grains of kosher salt
// have bounced to the floor: cubes, and hoppers (cubes grown hollow in
// steps, as salt grows when the brine dries fast), clear and catching the
// pendant; with them a crumb of the tart's pastry and one fallen eyelash.
// At eight millimetres a grain of salt is a glass block as high as the
// visitor's knee.
import { add, ball, group, line } from '../render.js';
import { found } from './kit-49-51.js';

export const saltAt = [0.04, -5.74];

export function salt() {
  const [x, z] = saltAt;
  const grains = [
    [0, 0, 0.0012, 0.3],
    [0.006, 0.004, 0.0009, 1.1],
    [-0.005, 0.007, 0.0015, 0.7],
    [0.011, -0.004, 0.0007, 0.2],
    [-0.009, -0.006, 0.001, 1.4],
    [0.016, 0.009, 0.0011, 0.9],
  ];
  grains.forEach(([dx, dz, s, a], k) => {
    group(x + dx, 0, z + dz, a, () => {
      add('box', 0, s / 2, 0, s, s, s, 0xf4f6f8, 'white', 0.08 * k, 0, 0.05 * k, 'glass');
      // A hopper: the stepped hollow in its top.
      if (k % 2 === 0) add('box', 0, s * 0.98, 0, s * 0.6, s * 0.08, s * 0.6, 0xc8ccd0, 'white', 0, 0, 0, 'glass');
    });
  });
  // The pastry crumb, golden, flaky.
  for (let i = 0; i < 6; i++)
    add(
      'pebble',
      x - 0.02 + 0.00032 * i,
      0.00036 + i * 0.00042,
      z + 0.012 - 0.0002 * i,
      0.004 - i * 0.00028,
      0.00087,
      0.0032 - i * 0.00021,
      i % 2 ? 0xe8b868 : 0xb07a33,
      'white',
      0.03,
      0.31 * i,
      0.08,
      'petal',
    );
  // The eyelash: a dark curve 9 mm long.
  const pts = [
    [0.004, 0.018],
    [0.008, 0.02],
    [0.012, 0.0205],
    [0.0155, 0.0195],
  ];
  for (let k = 0; k < 3; k++)
    line(
      x + pts[k][0],
      0.00012 + k * 0.00006,
      z + pts[k][1],
      x + pts[k + 1][0],
      0.00018 + k * 0.00006,
      z + pts[k + 1][1],
      0.00004,
      0x1c1410,
      'pole',
      'white',
      'petal',
    );
  found(
    x,
    0,
    z,
    0.035,
    0.009,
    'small-51-4-salt',
    'Salt',
    'Walked among grains of salt fallen from Asha Rao’s counter at eight millimetres, each a clear block to the knee.',
  );
}
