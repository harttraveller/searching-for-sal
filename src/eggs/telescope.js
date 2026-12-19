// On the roof of 50, by the front parapet: a brass telescope on a wooden
// tripod, left trained on the cornice clock of 51 across the street. The
// eyepiece shows the clock's hands close; the other end, looked into the
// wrong way, shows the whole roof very small and far off. Roof frame of 50.
import { line, pole, ring, section } from '../render.js';
import { scope } from '../peephole.js';
import { on } from '../feats.js';
import { egg } from './kit.js';

export function telescope(id) {
  if (id !== 6) return;
  const x = 2.6,
    z = -1.4,
    brass = 0xb8904a,
    wood = 0x6b4a2c;
  // Drawn with the roof's deck, not from the street.
  section(Math.floor(id / 2) - 1, !(id % 2), 'deck', () => {
    // Tripod.
    for (const [dx, dz] of [
      [0.3, 0.12],
      [-0.3, 0.12],
      [0, -0.32],
    ])
      line(x + dx, 0, z + dz, x, 1.3, z, 0.012, wood);
    pole(x, 1.32, z, 0.03, 0.05, 0x2a2724, 'white', 'metal');
    pole(x, 1.373, z, 0.019, 0.086, brass);
    pole(x, 1.406, z, 0.038, 0.024, 0x2a2724);
    for (const s of [-1, 1]) {
      line(x + s * 0.026, 1.406, z, x + s * 0.049, 1.553, z, 0.013, brass);
      line(x + s * 0.024, 1.553, z, x + s * 0.069, 1.553, z, 0.014, 0x2c2b28);
      line(x + s * 0.062, 1.553, z, x + s * 0.082, 1.553, z, 0.026, brass);
    }
    for (const [dx, dz] of [
      [0.3, 0.12],
      [-0.3, 0.12],
      [0, -0.32],
    ]) {
      line(x + dx * 0.54, 0.59, z + dz * 0.54, x, 0.66, z, 0.006, brass);
      line(x + dx, 0, z + dz, x + dx * 0.93, 0.091, z + dz * 0.93, 0.015, brass);
    }
    // Tube, eyepiece toward the back of the roof, objective toward the street.
    const eye = [x, 1.5, z - 0.42],
      glass = [x, 1.6, z + 0.38];
    line(...eye, ...glass, 0.032, brass, 'pole', 'white', 'alloy');
    line(eye[0], eye[1], eye[2] - 0.06, ...eye, 0.016, brass, 'pole', 'white', 'alloy');
    ring(glass[0], glass[1], glass[2], 0.036, 0.006, brass, -0.124, 0, 'alloy');
    for (const d of [-0.407, -0.34, -0.026, 0.026, 0.313, 0.356])
      ring(x, 1.5525 + d * 0.125, z + d, 0.033, 0.0038, 0xd8ac54, -0.124, 0, 'alloy');
    line(...glass, x, 1.6006, z + 0.384, 0.029, 0x1d3d4a, 'pole', 'white', 'alloy');
    line(x, 1.5, z - 0.48, x, 1.5, z - 0.484, 0.012, 0x11191b);
    scope(eye[0], eye[1], eye[2] - 0.07, {
      title: ['Look through the telescope', 'Step back'],
      kind: 'lens',
      world: [15.3, 13.1, -18],
      fov: 5,
      swing: 0.08,
      box: [0.12, 0.12, 0.14],
      reach: 1.2,
      id: 'egg-telescope',
    });
    scope(glass[0], glass[1], glass[2] + 0.02, {
      title: ['Look in the wrong end', 'Step back'],
      kind: 'lens',
      toward: [x, 1.1, -12],
      fov: 150,
      box: [0.09, 0.09, 0.06],
      reach: 1.2,
      id: 'egg-wrong-end',
    });
  });
  on('scope', (d) => {
    if (d?.id === 'egg-wrong-end')
      egg('wrong-end', 'The wrong end', 'Looked into the wrong end of the telescope on the roof of 50.');
  });
}
