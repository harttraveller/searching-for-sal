import { loft } from '../../profiles.js';
import { eased } from '../../../edges.js';
import { add, box, line } from '../../../render.js';
import { swing } from '../../../works.js';

export function basket() {
  const w = 0.56,
    d = 0.4;
  add(
    loft(
      'washingBasket',
      [
        [0, 0],
        [0, 0.23, 0.149],
        [0.23, 0.28, 0.2],
        [0.246, 0.28, 0.2],
        [0.248, 0.266, 0.187],
        [0.021, 0.216, 0.14],
        [0.021, 0],
      ],
      36,
    ),
    0,
    0,
    0.2,
    1,
    1,
    1,
    0xb8925c,
  );
  for (let j = 0; j < 36; j++) {
    const x = Math.sin((j * Math.PI) / 18),
      z = Math.cos((j * Math.PI) / 18);
    line(x * 0.23, 0.003, 0.2 + z * 0.149, x * 0.281, 0.245, 0.2 + z * 0.2, 0.004, 0x9a7145);
  }
  for (let j = 1; j <= 14; j++) {
    const t = j / 14;
    add(
      loft(
        'willowBand',
        [
          [0, 0.98],
          [0.002, 1],
          [0.007, 1],
          [0.01, 0.98],
        ],
        36,
      ),
      0,
      0.233 * t,
      0.2,
      0.234 + 0.05 * t,
      1,
      0.154 + 0.051 * t,
      0xcf9a63,
    );
  }
  swing(
    0,
    0.26,
    0.04,
    -1.1,
    { axis: 'x', title: ['Lift the sheet', 'Fold it back'], sound: 'cloth', kind: 'thing', reach: 1.6 },
    () => {
      for (let i = 0; i < 3; i++)
        eased(0, 0.252 + i * 0.013, d / 2, 0.414, 0.016, 0.273, 0xeeeae0, i * 0.025, 0, 0, 'lit', 'white', 0.37);
    },
  );
  eased(0, 0.213, 0.2, 0.416, 0.074, 0.245, 0xd9cfbf);
  // The peg bag on the rim.
  box(w / 2 - 0.08, 0.31, d / 2, 0.12, 0.14, 0.05, 0x7a8a62);
  for (let k = 0; k < 4; k++) box(w / 2 - 0.12 + k * 0.025, 0.39, d / 2, 0.008, 0.05, 0.012, 0xc8b08a);
}
