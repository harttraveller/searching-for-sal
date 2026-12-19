import { loft } from '../assets/profiles.js';
// 51 Hudson, third floor, the dancers' common room: on the boards between
// the barre and the bath, where Nina Evans sews on her ribbons, a cup
// sequin has come off a costume and lies hollow side up, a silver dish
// six millimetres across with the hole for its thread in the middle;
// round it, grains of rosin from the box by the tape marks, amber and
// glassy, and a long pink thread of satin pulled from a pointe shoe's
// ribbon. At eight millimetres the sequin is a bowl one can stand in and
// see the room's lamp curved in its floor.
import { add, ball, group, line, pi } from '../render.js';
import { found, hoop } from './kit-49-51.js';

export const sequinAt = [1.32, -4.62];

export function sequin() {
  const [x, z] = sequinAt;
  group(x, 0, z, 0, () => {
    // The dish: a shallow cone of foil, its rim, the hole.
    const dish = loft(
      'sequinDish',
      [
        [0, 0.39],
        [0, 1.75],
        [0.83, 3.11],
        [0.95, 3.04],
        [0.13, 1.7],
        [0.13, 0.39],
        [0, 0.39],
      ],
      16,
    );
    add(dish, 0, 0, 0, 0.001, 0.001, 0.001, 0xd8dce4, 'white', 0, 0, 0, 'metal');
    // Rosin, a scatter of grains up to a millimetre and a half.
    for (let k = 0; k < 14; k++) {
      const a = k * 2.399,
        r = 0.006 + (k % 5) * 0.0024;
      const s = 0.0006 + ((k * 7) % 4) * 0.00028;
      ball(
        Math.cos(a) * r,
        s * 0.4,
        Math.sin(a) * r,
        s,
        s * 0.8,
        s * 1.1,
        k % 3 ? 0xc07a2c : 0xe0a040,
        'white',
        'glass',
      );
    }
    // The satin thread, in three slack runs across the boards.
    const pts = [
      [-0.02, 0.012],
      [-0.006, 0.009],
      [0.004, 0.016],
      [0.02, 0.011],
      [0.034, 0.018],
    ];
    for (let k = 0; k < pts.length - 1; k++)
      line(
        pts[k][0],
        0.00012,
        pts[k][1],
        pts[k + 1][0],
        0.00012,
        pts[k + 1][1],
        0.00009,
        0xf0a8b8,
        'pole',
        'white',
        'petal',
      );
  });
  found(
    x,
    0,
    z,
    0.04,
    0.009,
    'small-51-3-sequin',
    'The sequin',
    'Stood beside a fallen sequin on the dancers’ floor at eight millimetres, a silver dish as wide as you are tall, among grains of rosin.',
  );
}
