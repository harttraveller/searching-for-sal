import { ball, box, group, line, pole, solid, pi } from '../../../render.js';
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
    const dx = 0.38 * Math.cos(a), dz = 0.38 * Math.sin(a);
    const leg = (t) => [x + dx * (1 - t), (top - 0.08) * t, z + dz * (1 - t)];
    line(...leg(0.01), ...leg(1), 0.014, 0x8a6a44, 'pole', 'wood');
    line(...leg(0.008), ...leg(0.07), 0.017, 0x373630);
    line(...leg(0.42), ...leg(0.449), 0.019, 0xb8904a);
    line(...leg(0.43), x, 0.51, z, 0.005, 0x65513c);
  }
  pole(x, top - 0.06, z, 0.05, 0.06, 0x3a3631, 'white', 'metal');
  // The board rests on a levelling head above the three-way hinge.
  pole(x, 0.51, z, 0.021, 0.024, 0x373630);
  pole(x, top - 0.025, z, 0.079, 0.03, 0xb8904a, 'white', 'metal');
  box(x, top, z, 0.62, 0.025, 0.48, 0x9a7d58, 'wood');
  solid(x, top / 2, z, 0.5, top, 0.5);
  slip('w44survey', x, top + 0.0135, z, 0.5, 0xf1ead8, 0, -pi / 2);
  for (const dx of [-0.253, 0.253])
    for (const dz of [-0.184, 0.184])
      ball(x + dx, top + 0.014, z + dz, 0.013, 0.007, 0.013, 0x8c5330, 'white', 'metal');
  // The sight rule: a brass edge, a vane at each end.
  const ux = x - 0.02,
    uz = z;
  group(ux, top + 0.02, uz, 0.03, () => {
    box(0, 0, 0, 0.035, 0.012, 0.46, 0xb8904a, 'white', 0, 0, 0, 'alloy');
    for (let tick = -20; tick <= 20; tick++) {
      const length = tick % 5 ? 0.007 : 0.014;
      box(0.016 - length / 2, 0.0061, tick * 0.01, length, 0.0004, 0.0008, 0x4b3519);
    }
    // The near vane has an eye slit, the far one a fine vertical wire.
    for (const s of [-1, 1]) {
      const width = s < 0 ? 0.013 : 0.005;
      for (const t of [-1, 1]) {
        box(t * (0.015 - width / 2), 0.055, s * 0.21, width, 0.1, 0.004, 0xb8904a);
        box(0, 0.055 + t * 0.045, s * 0.21, 0.03, 0.01, 0.005, 0xb8904a);
      }
    }
    box(0, 0.055, 0.21, 0.0008, 0.09, 0.0008, 0x333127);
  });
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
