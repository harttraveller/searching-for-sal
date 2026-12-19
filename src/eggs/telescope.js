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
    for (const [dx, dz] of [[0.3, 0.12], [-0.3, 0.12], [0, -0.32]]) line(x + dx, 0, z + dz, x, 1.3, z, 0.012, wood);
    pole(x, 1.32, z, 0.03, 0.05, 0x2a2724, 'white', 'metal');
    // Tube, eyepiece toward the back of the roof, objective toward the street.
    const eye = [x, 1.5, z - 0.42],
      glass = [x, 1.6, z + 0.38];
    line(...eye, ...glass, 0.032, brass, 'pole', 'white', 'alloy');
    line(eye[0], eye[1], eye[2] - 0.06, ...eye, 0.016, brass, 'pole', 'white', 'alloy');
    ring(glass[0], glass[1], glass[2], 0.036, 0.006, brass, 0.12, 0, 'alloy');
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
