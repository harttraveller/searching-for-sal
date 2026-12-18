// In the yard of 48, among the pots: a silvered glass gazing ball on a cast
// concrete column, bought in 1962 and never broken. Put your face to it and
// the whole yard, the back of the house and the sky are bent round it.
// Yard frame of 48.
import { ball, pi, pole, ring } from '../render.js';
import { scope } from '../peephole.js';
import { on } from '../feats.js';
import { egg } from './kit.js';

export function gazingBall(id) {
  if (id !== 4) return;
  const x = -1.5,
    z = -15.6,
    top = 0.82,
    r = 0.15;
  pole(x, 0.04, z, 0.17, 0.08, 0x9a948a, 'stone');
  pole(x, top / 2, z, 0.075, top, 0xaaa398, 'stone');
  ring(x, top - 0.01, z, 0.09, 0.02, 0x9a948a, pi / 2, 0, 'stone');
  ball(x, top + r - 0.01, z, 2 * r, 2 * r, 2 * r, 0xdfe4e8, 'white', 'metal');
  scope(x, top + r, z + r + 0.02, {
    title: ['Look into the gazing ball', 'Step back'],
    kind: 'fisheye',
    toward: [x, 1.8, -11],
    fov: 170,
    box: [0.3, 0.3, 0.3],
    reach: 1.2,
    id: 'egg-gazing-ball',
  });
  on('scope', (d) => {
    if (d?.id === 'egg-gazing-ball')
      egg('gazing-ball', 'The yard in a ball', 'Looked into the gazing ball in the yard of 48 and saw the whole yard bent round it.');
  });
}
