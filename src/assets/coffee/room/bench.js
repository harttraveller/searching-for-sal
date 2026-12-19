import { box, group, line } from '../../../render.js';

// ---- Left on the banquette ------------------------------------------------
// A canvas bag with a baguette and the Gazette, by the first table; a
// folded scarf and a library book by the third.
export function bench() {
  const seat = 0.49;
  group(4.15, seat, -2.55, 0.15, () => {
    box(0, 0.13, 0, 0.12, 0.26, 0.34, 0xd9cdb0, 'white', 0, -0.12);
    line(0, 0.18, -0.06, 0.02, 0.62, 0.05, 0.026, 0xc58a45);
    box(0.02, 0.3, 0.1, 0.02, 0.2, 0.15, 0xe9e1cc, 'white', 0, -0.25);
    for (const s of [-1, 1]) line(0.0, 0.26, 0.12 * s, 0.0, 0.42, 0.03 * s, 0.008, 0xd9cdb0);
  });
  group(4.12, seat, -5.2, -0.3, () => {
    box(0, 0.025, 0, 0.32, 0.05, 0.2, 0x3e5c78);
    for (let k = 0; k < 4; k++) box(-0.12 + 0.08 * k, 0.051, 0, 0.012, 0.002, 0.2, 0x9a3a2a);
    box(0.05, 0.065, 0.02, 0.16, 0.03, 0.23, 0x6b2a22, 'white', 0.2);
    box(0.05, 0.0805, 0.02, 0.13, 0.001, 0.05, 0xe9e1cc, 'white', 0.2);
  });
}
