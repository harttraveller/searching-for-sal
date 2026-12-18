// 49 Hudson, fourth floor, Mel's studio: under her small table, where
// she sharpens the pencil for the crossword, a shaving has dropped and
// lies curled: a fan of cedar, pale inside, the painted yellow and the
// black of the graphite at its scalloped edge. At eight millimetres it is
// a wooden scroll taller than the visitor; the graphite dust round it is
// grey sand that shines.
import { ball, group, line, plane, pi } from '../render.js';
import { found } from './kit-49-51.js';

export const shavingAt = [2.76, -3.14];

export function shaving() {
  const [x, z] = shavingAt;
  group(x, 0, z, 0.8, () => {
    // The scroll: eleven strips of a cone, cedar inside, yellow lacquer on
    // the rim, curling round.
    for (let k = 0; k < 11; k++) {
      const a = (k / 10) * pi * 1.4,
        r = 0.0045 + k * 0.0006;
      const px = Math.cos(a) * r,
        py = 0.0006 + Math.sin(a) * r * 0.7 + r * 0.7;
      plane(px, py, 0, 0.0028, 0.011, 0xe2b88a, 'white', 0, 0, a + pi / 2, 'petal');
      plane(px * 1.08, py * 1.04, 0.0058, 0.003, 0.0012, 0xe8c020, 'white', 0, 0, a + pi / 2, 'petal');
      ball(px * 0.5, py * 0.5, 0.0058, 0.0007, 0.0007, 0.0007, 0x2a2a2e, 'white', 'petal');
    }
  });
  // Graphite dust.
  for (let k = 0; k < 12; k++) ball(x + Math.cos(k * 2.4) * (0.008 + k * 0.001), 0.0002, z + Math.sin(k * 2.4) * (0.008 + k * 0.001), 0.0005, 0.0003, 0.0005, 0x3a3a40, 'white', 'metal');
  found(x, 0, z, 0.035, 0.009, 'small-49-4-shaving', 'The shaving', 'Stood beside a pencil shaving under Mel’s table at eight millimetres, a cedar scroll taller than you.');
}
