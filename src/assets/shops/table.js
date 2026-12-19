import { outsideCoffee } from '../../pavement-cafe.js';
import { box, ring, pole, solid, line, group, pi } from '../../render.js';
import { iron, brass } from '../../block.js';

export function table(x, z) {
  group(x, 0, z, 0, () => {
    pole(0, 0.758, 0, 0.449, 0.055, 0xd1b28a, 'wood');
    ring(0, 0.75, 0, 0.442, 0.019, brass, pi / 2);
    solid(0, 0.75, 0, 0.846, 0.07, 0.846);
    pole(0, 0.36, 0, 0.052, 0.75, iron);
    pole(0, 0.017, 0, 0.286, 0.034, iron);
    solid(0, 0.37, 0, 0.11, 0.74, 0.11);
    outsideCoffee(z);
    if (z === -8.97) return; // Laptop, bag and occupied chair are part of the seated character’s setup (sidewalk.js).
    for (const s of [-1, 1]) {
      const askew = z === -11.47 && s < 0;
      group(
        askew ? -0.063 : 0,
        0,
        (askew ? 0.792 : 0.671) * s,
        s === 1 ? 0 : pi + (askew ? -0.544 : 0),
        () => {
          for (const a of [-1, 1])
            for (const b of [-1, 1]) {
              line(0.187 * a, 0.018, b * 0.188, 0.148 * a, 0.48, b * 0.148, 0.016, iron);
              solid(0.16 * a, 0.233, 0.166 * b, 0.04, 0.466, 0.044);
            }
          pole(0, 0.47, 0, 0.215, 0.038, askew ? 0x4c6961 : 0x9e6134, 'wood');
          solid(0, 0.47, 0, 0.42, 0.05, 0.42);
          for (let k = 0; k < 9; k++) {
            const a = (k - 4) * 0.28,
              X = 0.21 * Math.sin(a),
              Z = 0.21 * Math.cos(a);
            line(X, 0.47, Z, X, 0.882, Z + 0.04, 0.014, iron);
            if (k !== 4) box(X, 0.874, Z + 0.04, 0.062, 0.059, 0.032, 0xb07841, 'wood', a);
          }
          solid(0, 0.696, 0.21, 0.4, 0.419, 0.034);
        },
      );
    }
  });
}
