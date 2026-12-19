import { box, ball, line, group } from '../../../render.js';
import { swing } from '../../../works.js';

export function chessStools() {
  for (const s of [-1, 1]) {
    group(s * 0.25, 0, 0.25, s * 0.3, () => {
      for (const d of [-1, 1]) {
        for (const t of [-1, 1]) {
          const z = d * (0.076 + t * 0.011);
          line(t * 0.15, 0.008, z, -t * 0.15, 0.419, z, 0.01, 0x8a8a86);
        }
        line(0, 0.214, d * 0.058, 0, 0.214, d * 0.102, 0.009, 0xb18b4d);
        line(d * 0.15, 0.418, -0.092, d * 0.15, 0.418, 0.092, 0.012, 0x8a8a86);
      }
      box(0, 0.433, 0, 0.32, 0.018, 0.18, 0x3b5a3a);
    });
  }
  box(0, 0.447, 0.25, 0.28, 0.01, 0.16, 0x6a3a22, 'wood');
  for (const t of [-1, 1]) {
    box(0.136 * t, 0.473, 0.25, 0.008, 0.044, 0.16, 0x6a3a22, 'wood');
    box(0, 0.473, 0.25 + 0.076 * t, 0.264, 0.044, 0.008, 0x6a3a22, 'wood');
  }
  swing(
    0,
    0.495,
    0.17,
    -1.6,
    { axis: 'x', title: ['Open the box', 'Close the box'], sound: 'lid', kind: 'lid', reach: 1.5 },
    () => box(0, 0.5, 0.25, 0.28, 0.01, 0.16, 0x7a4a2a, 'wood'),
  );
  for (let k = 0; k < 15; k++)
    ball(
      -0.11 + (k % 8) * 0.03,
      0.467,
      0.21 + Math.floor(k / 8) * 0.06,
      0.018,
      0.03,
      0.018,
      k < 8 ? 0xe6dcc4 : 0x1e1a16,
    );
}
