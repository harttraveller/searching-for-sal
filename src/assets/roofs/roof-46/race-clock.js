import { ring, pole, ball, box, group, line, plane, solid, pi } from '../../../render.js';
import { mover } from '../../../works.js';
import { slip, tag } from '../../../roofs/kit.js';

export function raceClock() {
  // An upturned crate, the clock on it, the sheet under its corner.
  const x = -2.45,
    z = -4.15;
  group(x, 0, z, 0.2, () => {
    for (let k = 0; k < 4; k++)
      for (const s of [-1, 1]) {
        box(0, 0.05 + k * 0.1, s * 0.2, 0.62, 0.08, 0.02, 0xa07b52, 'wood');
        box(s * 0.3, 0.05 + k * 0.1, 0, 0.02, 0.08, 0.4, 0x9a7650, 'wood');
      }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) box(0.277 * s, 0.197, 0.174 * t, 0.026, 0.395, 0.03, 0x926842, 'wood');
    box(0, 0.405, 0, 0.62, 0.02, 0.42, 0x8f6c48, 'wood');
    solid(0, 0.21, 0, 0.62, 0.42, 0.42);
    // The clock: a wooden case, brass corners, the dial behind glass.
    group(0.05, 0.415, -0.02, -0.25, () => {
      box(0, 0.075, 0, 0.21, 0.15, 0.17, 0x4a2e1c, 'wood');
      for (const u of [-1, 1])
        for (const v of [-1, 1]) box(u * 0.1, 0.075, v * 0.08, 0.02, 0.152, 0.02, 0xc9a050, 'white', 0, 0, 0, 'metal');
      pole(0, 0.151, 0, 0.061, 0.002, 0xfff7e0);
      tag('w46dial', 0, 0.1523, 0, 0.11, 0, -pi / 2);
      ring(0, 0.154, 0, 0.062, 0.004, 0xc9a050, pi / 2, 0, 'metal');
      ring(0, 0.156, 0, 0.059, 0.0013, 0xb6a181, pi / 2, 0, 'metal');
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6;
        box(0.054 * Math.sin(a), 0.1526, 0.054 * Math.cos(a), 0.002, 0.001, 0.005, 0x301c12, 'white', a);
      }
      for (const a of [0.42, 2.62])
        line(0, 0.154, 0, 0.046 * Math.sin(a), 0.154, 0.046 * Math.cos(a), 0.0015, 0x221518);
      pole(0, 0.154, 0, 0.004, 0.004, 0xbb904a, 'white', 'metal');
      // The striking lever: a pigeon's rubber goes in the slot and the
      // lever comes down on it.
      box(0, 0.12, 0.09, 0.06, 0.02, 0.012, 0x1d1b18, 'white', 0, 0, 0, 'metal');
      mover(
        0.08,
        0.12,
        0.088,
        (m, s) => m.makeRotationX(-0.7 * Math.sin(pi * s)),
        { title: ['Strike the clock', 'Strike the clock again'], sound: 'key', kind: 'thing', time: 0.35, reach: 1.6 },
        () => {
          box(0.08, 0.12, 0.11, 0.022, 0.022, 0.05, 0xc9a050, 'white', 0, 0, 0, 'metal');
          ball(0.08, 0.12, 0.14, 0.03, 0.03, 0.03, 0x1d1b18, 'white', 'metal');
        },
      );
      // The key on its string.
      line(-0.1, 0.13, 0.08, -0.16, 0.0, 0.1, 0.0015, 0xd9d2c0);
    });
    slip('w46race', -0.16, 0.417, 0.05, 0.17, 0xeee7d2, 0.15, -pi / 2);
  });
}
