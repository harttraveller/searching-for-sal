import { box, line, plane, pole, solid, pi } from '../../../render.js';
import { swing } from '../../../works.js';
import { scope } from '../../../peephole.js';
import { slip } from '../../../roofs/kit.js';

export function planeTable() {
  // Clara's plane table in the middle of the roof, the sheet pinned to the
  // board and the sight rule laid on it toward 45.
  const x = 0.4,
    z = -3.8,
    top = 0.98;
  for (let k = 0; k < 3; k++) {
    const a = 1.1 + (k * 2 * pi) / 3;
    line(x + 0.38 * Math.cos(a), 0, z + 0.38 * Math.sin(a), x, top - 0.08, z, 0.014, 0x8a6a44, 'pole', 'wood');
  }
  pole(x, top - 0.06, z, 0.05, 0.06, 0x3a3631, 'white', 'metal');
  box(x, top, z, 0.62, 0.025, 0.48, 0x9a7d58, 'wood');
  solid(x, top / 2, z, 0.5, top, 0.5);
  slip('w44survey', x, top + 0.0135, z, 0.5, 0xf1ead8, pi / 2, -pi / 2);
  // The sight rule: a brass edge, a vane at each end.
  const ux = x - 0.02,
    uz = z;
  box(ux, top + 0.02, uz, 0.035, 0.012, 0.46, 0xb8904a, 'white', 0.03, 0, 0, 'alloy');
  for (const s of [-1, 1]) box(ux, top + 0.075, uz + s * 0.21, 0.03, 0.1, 0.004, 0xb8904a, 'white', 0.03, 0, 0, 'alloy');
  // Two pencils and the eraser.
  for (const s of [0, 1]) line(x + 0.18 + s * 0.03, top + 0.017, z - 0.15, x + 0.2 + s * 0.03, top + 0.017, z + 0.02, 0.0045, 0xd9b23a);
  box(x - 0.2, top + 0.02, z - 0.17, 0.05, 0.012, 0.02, 0xd57b86);
  scope(ux, top + 0.08, uz - 0.21, {
    title: ['Sight along the rule', 'Step back'],
    kind: 'lens',
    world: [15.6, 13.3, 12],
    fov: 6,
    swing: 0.06,
    box: [0.08, 0.12, 0.06],
    reach: 1.4,
    id: 'roof-44-alidade',
  });
}
