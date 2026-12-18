// The standpipe on the front of 47 feeds a dry riser: an empty iron pipe up
// through the stair hall to a capped outlet on the roof. Knock on its
// brass and the pipe rings, and the knock comes back down from the cap
// fourteen metres up, again and again, 82 ms a trip. Shop frame of 47;
// the standpipe itself is built in street-furniture.js.
import { touch } from '../touch.js';
import { egg } from './kit.js';

export function riser(id) {
  if (id !== 3) return;
  // World (14.9, 0.6, 6.72): the siamese, from the street.
  touch(4.72, 0.6, 0.5, 0.2, 1.75, 'Knock on the standpipe', (audio) => {
    audio.egg?.('riser');
    egg('dry-riser', 'Fourteen metres of iron', 'Knocked on the standpipe at 47 and heard the knock come back down from the roof.');
  });
}
