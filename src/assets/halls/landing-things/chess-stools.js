import { box, ball, line, group } from '../../../render.js';
import { swing } from '../../../works.js';

export function chessStools() {
  for (const s of [-1, 1]) {
    group(s * 0.25, 0, 0.25, s * 0.3, () => {
      for(const d of [-1,1]){
        for(const t of [-1,1]){
          const z=d*(.076+t*.011);
          line(t*.15,.008,z,-t*.15,.419,z,.01,0x8a8a86);
        }
        line(0,.214,d*.058,0,.214,d*.102,.009,0xb18b4d);
        line(d*.15,.418,-.092,d*.15,.418,.092,.012,0x8a8a86);
      }
      box(0,.433,0,.32,.018,.18,0x3b5a3a);
    });
  }
  box(0,.447,.25,.28,.01,.16,0x6a3a22,'wood');
  for(const t of [-1,1]){
    box(.136*t,.473,.25,.008,.044,.16,0x6a3a22,'wood');
    box(0,.473,.25+.076*t,.264,.044,.008,0x6a3a22,'wood');
  }
  swing(0, 0.495, 0.17, -1.6, { axis: 'x', title: ['Open the box', 'Close the box'], sound: 'lid', kind: 'lid', reach: 1.5 }, () =>
    box(0, 0.5, 0.25, 0.28, 0.01, 0.16, 0x7a4a2a, 'wood'),
  );
  for (let k = 0; k < 15; k++) ball(-0.11 + (k % 8) * 0.03, 0.467, 0.21 + Math.floor(k / 8) * 0.06, 0.018, 0.03, 0.018, k < 8 ? 0xe6dcc4 : 0x1e1a16);
}
