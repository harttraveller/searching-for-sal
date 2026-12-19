// On the roof of 48, the low chimney: two clay pots at chest height, and on
// its coping a little heap of ballast pebbles from round the roof drain,
// where somebody has been dropping them down the flue. One goes down off
// the walls of the flue, quicker as it falls, into the grate four floors
// below. Roof frame of 48 (the shop frame at roof level).
import { add, section } from '../render.js';
import { touch } from '../touch.js';
import { egg, generator } from './kit.js';

export function chimneyPebble(id) {
  if (id !== 4) return;
  // headhouse.js: chimney of 48 at (-4.149, -5.317), 1.096 m to the coping.
  const x = -4.149,
    z = -5.317,
    top = 1.132;
  const r = generator(4807);
  // Drawn with the roof's deck, not from the street.
  section(Math.floor(id / 2) - 1, !(id % 2), 'deck', () => {
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4,
        d = 0.011 * Math.sqrt(k),
        h = 0.012 + r() * 0.01;
      add(
        'pebble',
        x + 0.2 + d * Math.cos(a),
        top + h * 0.43,
        z + 0.24 + d * Math.sin(a),
        0.014 + 0.013 * r(),
        h,
        0.014 + 0.007 * r(),
        [0x8f8a82, 0x6e6a64, 0xa59e92][k % 3],
        'stone',
        r() * 0.35,
        a,
        0.21,
        'petal',
      );
    }
  });
  touch(x - 0.173, 1.6, z, 0.17, 1.4, 'Drop a pebble down the chimney', (audio) => {
    audio.egg?.('pebble');
    egg('chimney-pebble', 'Four floors down', 'Dropped a pebble down the chimney of 48 and heard it reach the grate.');
  });
}
