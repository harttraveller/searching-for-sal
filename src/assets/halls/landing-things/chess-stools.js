import { box, ball, line, group } from '../../../render.js';
import { swing } from '../../../works.js';

export function chessStools() {
  for (const s of [-1, 1]) {
    group(s * 0.25, 0, 0.25, s * 0.3, () => {
      for (const t of [-1, 1]) line(t * 0.15, 0.01, 0, -t * 0.15, 0.42, 0, 0.01, 0x8a8a86);
      box(0, 0.43, 0, 0.32, 0.01, 0.18, 0x3b5a3a, 'white');
    });
  }
  box(0, 0.47, 0.25, 0.28, 0.05, 0.16, 0x6a3a22, 'wood');
  swing(0, 0.495, 0.17, -1.6, { axis: 'x', title: ['Open the box', 'Close the box'], sound: 'lid', kind: 'lid', reach: 1.5 }, () =>
    box(0, 0.5, 0.25, 0.28, 0.01, 0.16, 0x7a4a2a, 'wood'),
  );
  for (let k = 0; k < 15; k++) ball(-0.11 + (k % 8) * 0.03, 0.48, 0.21 + Math.floor(k / 8) * 0.06, 0.018, 0.03, 0.018, k < 8 ? 0xe6dcc4 : 0x1e1a16);
}
