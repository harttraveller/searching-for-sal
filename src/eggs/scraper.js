// By the street door of 50: an iron boot scraper leaded into a block of
// granite against the front wall, put there when the street was mud. The
// blade is worn bright and dished in the middle. Shop frame of 50.
import { box, pole, ball, line, pi } from '../render.js';
import { touch } from '../touch.js';
import { plans } from '../geography.js';
import { egg } from './kit.js';

export function scraper(id) {
  if (id !== 6) return;
  const s = plans[id].street || -1,
    x = s * 3.47,
    z = 0.27;
  const iron = 0x24211f;
  box(x, 0.03, z, 0.36, 0.06, 0.16, 0x7d7a76, 'stone');
  // Out from the jamb between the shop and the street door.
  for (const e of [-1, 1]) {
    pole(x + e * 0.15, 0.17, z, 0.011, 0.22, iron, 'white', 'metal');
    ball(x + e * 0.15, 0.29, z, 0.034, 0.042, 0.034, iron, 'white', 'metal');
  }
  for (const s of [-1, 1]) {
    pole(x + 0.15 * s, 0.065, z, 0.021, 0.012, iron);
    pole(x + 0.15 * s, 0.26, z, 0.015, 0.012, iron);
    line(x + 0.15 * s, 0.096, z, x + 0.103 * s, 0.146, z, 0.005, iron);
  }
  for (let i = -14; i <= 14; i++) {
    const u = i * 0.0102,
      t = u / 0.15;
    const h = 0.144 + 0.012 * t * t;
    box(x + u, h, z, 0.0106, 0.012, 0.027, iron, 'white', 0, 0, 0.16 * t, 'metal');
    box(
      x + u,
      h + 0.006,
      z,
      0.0106,
      0.001,
      0.025 - 0.014 * t * t,
      [0xbbb6ad, 0xaba59d, 0x89847a, 0x6a655e, 0x4b4641, iron][Math.floor(Math.abs(i) / 3)],
      'white',
      0,
      0,
      0.16 * t,
      'alloy',
    );
  }
  touch(x, 0.15, z, 0.2, 1.9, 'Scrape your shoes', (audio, notify) => {
    audio.egg?.('scrape');
    egg('boot-scraper', 'Mud', 'Scraped both shoes on the iron scraper by the street door of 50.');
  });
}
