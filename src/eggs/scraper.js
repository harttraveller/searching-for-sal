// By the street door of 50: an iron boot scraper leaded into a block of
// granite against the front wall, put there when the street was mud. The
// blade is worn bright and dished in the middle. Shop frame of 50.
import { box, pole, ball, pi } from '../render.js';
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
  box(x, 0.145, z, 0.3, 0.006, 0.03, iron, 'white', 0, 0, 0, 'metal');
  // The bright, dished middle of the blade.
  box(x, 0.149, z, 0.12, 0.003, 0.031, 0x8b857c, 'white', 0, 0, 0, 'alloy');
  touch(x, 0.15, z, 0.2, 1.9, 'Scrape your shoes', (audio, notify) => {
    audio.egg?.('scrape');
    egg('boot-scraper', 'Mud', 'Scraped both shoes on the iron scraper by the street door of 50.');
  });
}
