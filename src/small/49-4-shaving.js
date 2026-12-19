import { ribbon } from '../assets/minuscule.js';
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
    for (const [name, inset, width, tint] of [
      ['lead', 0, 0.04, 0x463f36],
      ['cedar', 0.04, 0.86, 0xe0b68a],
      ['lacquer', 0.9, 0.1, 0xe5b322],
    ]) {
      ribbon(
        name + 'Shaving',
        80,
        (t, side) => {
          const u = inset + width * side,
            a = t * pi * 1.76,
            r = (0.0032 + 0.006 * t) * (0.53 + 0.47 * u);
          return [Math.cos(a) * r, 0.00645 + Math.sin(a) * r * 0.8, 0.011 * (u - 0.5) + 0.00038 * u * Math.sin(a * 12)];
        },
        tint,
      );
    }
  });
  // Graphite dust.
  for (let k = 0; k < 12; k++)
    ball(
      x + Math.cos(k * 2.4) * (0.008 + k * 0.001),
      0.0002,
      z + Math.sin(k * 2.4) * (0.008 + k * 0.001),
      0.0005,
      0.0003,
      0.0005,
      0x3a3a40,
      'white',
      'metal',
    );
  found(
    x,
    0,
    z,
    0.035,
    0.009,
    'small-49-4-shaving',
    'The shaving',
    'Stood beside a pencil shaving under Mel’s table at eight millimetres, a cedar scroll taller than you.',
  );
}
