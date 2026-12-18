// The street door of the Night Owl, shut through the afternoon while the
// trio works on the set. Knock on it and whoever is at the upright inside
// knocks back on the keys: the same number of B-flats, a little muffled
// by the door, and a run down to finish. Nothing built; it listens for
// the knuckle on the door.
import { worked } from '../works.js';
import { egg, play, visitor } from './kit.js';

// interiors.js: the Owl's door at 0.08 along its front; the front of the
// east row stands at x = 15.35 and the lot of 49 is centred on z = -8.
const Z = -8 + 0.08;
const onDoor = (at) => Math.abs(at.x - 15.35) < 0.35 && Math.abs(at.z - Z) < 0.95 && at.y > 0.3 && at.y < 2.4;
export function owlDoor() {
  let knocks = 0,
    timer = 0,
    answers = 0;
  worked.hear((kind, d) => {
    if (kind !== 'knock' || !d?.at || !onDoor(d.at) || visitor.x > 15.35) return;
    if (d.matter !== 'wood' && d.matter !== 'glass' && d.matter !== 'metal') return;
    knocks = Math.min(6, knocks + 1);
    clearTimeout(timer);
    timer = setTimeout(() => {
      const n = knocks;
      knocks = 0;
      if (++answers > 8) return;
      play('owlknock', n);
      setTimeout(
        () => egg('owl-door', 'Knocked back', 'Knocked on the door of the Night Owl and the pianist inside knocked back on the keys.'),
        400 + 260 * n,
      );
    }, 1100);
  });
}
