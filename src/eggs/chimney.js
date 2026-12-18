// On the roof of 48, the low chimney: two clay pots at chest height, and on
// its coping a little heap of ballast pebbles from round the roof drain,
// where somebody has been dropping them down the flue. One goes down off
// the walls of the flue, quicker as it falls, into the grate four floors
// below. Roof frame of 48 (the shop frame at roof level).
import { ball, section } from '../render.js';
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
    for (let k = 0; k < 9; k++)
      ball(x + 0.2 + 0.06 * (r() - 0.5), top + 0.012, z + 0.24 + 0.05 * (r() - 0.5), 0.016 + 0.01 * r(), 0.013, 0.018, [0x8f8a82, 0x6e6a64, 0xa59e92][k % 3]);
  });
  touch(x - 0.173, 1.6, z, 0.17, 1.4, 'Drop a pebble down the chimney', (audio) => {
    audio.egg?.('pebble');
    egg('chimney-pebble', 'Four floors down', 'Dropped a pebble down the chimney of 48 and heard it reach the grate.');
  });
}
