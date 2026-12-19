import { box } from '../../../render.js';
import { swing } from '../../../works.js';

export function basket() {
  const w = 0.56,
    d = 0.4;
  box(0, 0.12, d / 2, w, 0.24, d, 0xb8925c, 'white');
  box(0, 0.245, d / 2, w + 0.02, 0.025, d + 0.02, 0x9a7444);
  swing(0, 0.26, 0.04, -1.1, { axis: 'x', title: ['Lift the sheet', 'Fold it back'], sound: 'cloth', kind: 'thing', reach: 1.6 }, () => {
    box(0, 0.27, d / 2, w - 0.06, 0.04, d - 0.06, 0xeeeae0);
  });
  box(0, 0.255, d / 2, w - 0.08, 0.02, d - 0.08, 0xd9cfbf);
  // The peg bag on the rim.
  box(w / 2 - 0.08, 0.31, d / 2, 0.12, 0.14, 0.05, 0x7a8a62);
  for (let k = 0; k < 4; k++) box(w / 2 - 0.12 + k * 0.025, 0.39, d / 2, 0.008, 0.05, 0.012, 0xc8b08a);
}
