import { ribbon } from '../assets/minuscule.js';
// 51 Hudson, fourth floor, Asha Rao's: the skylight's putty has gone at
// one glazing bar, and on cold evenings the condensation on the glass
// runs down the bar and falls. Under it, on the boards, there is always a
// drop, and round it the rings of the drops before it, each left where
// the water dried and laid down what it carried: grime from the glass at
// the edge, where an evaporating drop sends it. At eight millimetres the
// drop is a lens one can stand beside: the grain shows through it
// larger, and the lamp is a point of light in its crown.
import { ball, group, pi, ring } from '../render.js';
import { found } from './kit-49-51.js';

export const dropAt = [-2.25, -2.75];

export function drop() {
  const [x, z] = dropAt;
  group(x, 0, z, 0, () => {
    // The drop itself, five millimetres across, two high.
    ball(0, 0.0004, 0, 0.0052, 0.0034, 0.0049, 0xdfe9ee, 'white', 'glass');
    // The tide marks of drops gone, grey rings, one over another.
    for (const [dx, dz, r] of [
      [0.004, -0.003, 0.0036],
      [-0.005, 0.004, 0.0042],
      [0.009, 0.006, 0.003],
      [-0.002, -0.009, 0.0034],
      [0.012, -0.006, 0.0027],
    ])
      group(dx, 0.00013, dz, dx * 347, () =>
        ribbon(
          'evaporation' + r,
          48,
          (t, j) => {
            const a = t * 5.63,
              d = r * (1 + 0.034 * Math.sin(7 * a) + j * (0.032 + 0.028 * Math.cos(a * 5)));
            return [d * Math.sin(a), 0, d * Math.cos(a)];
          },
          0x63544a,
        ),
      );
  });
  found(
    x,
    0,
    z,
    0.03,
    0.009,
    'small-51-4-drop',
    'The drop',
    'Stood at eight millimetres beside the drop of condensation that falls from Asha Rao’s skylight, among the rings of the drops before it.',
  );
}
