// 51 Hudson, fourth floor, Asha Rao's: the skylight's putty has gone at
// one glazing bar, and on cold evenings the condensation on the glass
// runs down the bar and falls. Under it, on the boards, there is always a
// drop, and round it the rings of the drops before it, each left where
// the water dried and laid down what it carried: grime from the glass at
// the edge, where an evaporating drop sends it. At eight millimetres the
// drop is a lens one can stand beside: the grain of the board shows
// through it larger, and the lamp is a point of light in its crown.
import { ball, group, pi, plane } from '../render.js';
import { found, hoop } from './kit-49-51.js';

export const dropAt = [-1.42, -3.62];

export function drop() {
  const [x, z] = dropAt;
  group(x, 0, z, 0, () => {
    // The drop itself, five millimetres across, two high.
    ball(0, 0.0004, 0, 0.0052, 0.0034, 0.0049, 0xdfe9ee, 'white', 'glass');
    // The board under it, darkened where it has been wet for years.
    plane(0, 0.0003, 0, 0.018, 0.016, 0x2a1a10, 'white', 0, -pi / 2, 0, 'petal');
    // The tide marks of drops gone, grey rings, one over another.
    for (const [dx, dz, r] of [[0.004, -0.003, 0.0036], [-0.005, 0.004, 0.0042], [0.009, 0.006, 0.003], [-0.002, -0.009, 0.0034], [0.012, -0.006, 0.0027]])
      hoop(dx, 0.00035, dz, r, 0x6a625a, -pi / 2, 0, 'petal');
  });
  found(x, 0, z, 0.03, 0.009, 'small-51-4-drop', 'The drop', 'Stood at eight millimetres beside the drop of condensation that falls from Asha Rao’s skylight, among the rings of the drops before it.');
}
