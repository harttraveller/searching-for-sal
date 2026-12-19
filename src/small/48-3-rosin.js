import { stain } from '../assets/miniatures.js';
// 48 Hudson, third floor, on the Duet's coffee table, for the eight-
// millimetre visitor who has climbed it: the cake of rosin Luis draws his
// bow across, worn into a glassy groove, the amber dust that comes off it
// lying in a drift toward the bow, and one hair of the bow, broken off
// and curled across the table, beaded along its length with rosin.
// Bow hair is white horse tail; its surface is lapped with scales like a
// roof, which hold the rosin, so a drawn hair grips the string, slips and
// grips again hundreds of times a second: that is the note.
import { add, ball, group, line, pi, plane } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { tell } from './kit-48-50.js';

const amber = 0xb8681a,
  pale = 0xe2b46a;
const r = (k) => ((Math.sin(k * 78.233 + 1.7) * 43758.5453) % 1 + 1) % 1;

export function rosin() {
  // The coffee table's top is at 0.47; the cake stands at (2.281, -3.516).
  const top = 0.4705,
    cx = 2.281,
    cz = -3.516;
  group(cx, top, cz, 0, () => {
    // The groove the bow has worn across the top of the cake, glassy.
    stain(0, 0.0345, 0, 0.025, 0.003, 0xc17825, 0.35, 'glass');
    // The drift of dust off its foot, toward the bow, thinning.
    for (let k = 0; k < 70; k++) {
      const t = r(k),
        a = -1.2 - 0.9 * r(k + 7),
        d = 0.036 + 0.07 * t * t,
        s = 0.0004 + 0.0012 * (1 - t) * r(k + 3);
      add(
        'jewel',
        Math.cos(a) * d * 0.6,
        0.0002 + s * 0.3,
        Math.sin(a) * d,
        s * 1.4,
        s * 0.6,
        s,
        k % 3 ? pale : amber,
        'white',
        r(k) * 3,
        r(k + 1) * 3,
        0,
        'glass',
      );
    }
    // Two shards as big as a visitor, broken off the edge.
    add('jewel', 0.03, 0.0016, -0.03, 0.006, 0.003, 0.004, amber, 'white', 0.3, 0.8, 0.1, 'glass');
    add('jewel', 0.022, 0.0012, -0.042, 0.0045, 0.0024, 0.003, amber, 'white', 1.2, 0.2, 0.3, 'glass');
  });
  // The hair: from the bow's frog end, curled across to the cake. Built as
  // a chain of short straight lengths, each beaded with a grain or two.
  const pts = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24;
    pts.push([
      cx - 0.24 + 0.22 * t + 0.03 * Math.sin(t * 7),
      top + 0.00008,
      cz - 0.17 + 0.13 * t + 0.025 * Math.sin(t * 4 + 1),
    ]);
  }
  for (let k = 0; k < pts.length - 1; k++) {
    const [a, b, c] = pts[k],
      [d, e, f] = pts[k + 1];
    line(a, b, c, d, e, f, 0.00008, 0xf0ece0, 'pole', 'white', 'petal');
    if (k % 2) ball((a + d) / 2, b + 0.00012, (c + f) / 2, 0.00022, 0.0002, 0.00026, pale, 'white', 'glass');
  }
  touch(
    cx + 0.015,
    top + 0.002,
    cz - 0.04,
    0.012,
    0.06,
    'Look at the rosin',
    (audio, notify) => {
      notify(
        'Pine rosin, worn glassy where the bow is drawn across it. The dust is what the bow leaves; the hair across the table is one hair of the bow, white horse tail, beaded with rosin caught in the scales that lap its surface.',
        9000,
      );
      tell(
        'small-48-3-rosin',
        'Rosin',
        'Climbed onto the Duet’s coffee table at eight millimetres and walked through the rosin dust from Luis’s bow.',
      );
    },
    () => lens.height < 0.02,
  );
}
