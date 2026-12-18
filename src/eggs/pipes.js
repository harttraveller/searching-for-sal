// The radiator under Lou Byrne's window at 45 shares its riser with the
// flat above, where the Park twins sleep. Knock on its iron and, after a
// moment, the riser rings with knocks from upstairs: the same number,
// knocked back with something hard. Nothing built; it listens for the
// knuckle on the radiator.
import { worked } from '../works.js';
import { world } from '../geography.js';
import { baysFor } from '../addresses.js';
import { egg, play, visitor } from './kit.js';

// 45 is the east house on the lot at z = 12; its second floor stands at
// 4.1. The radiator stands against the front wall under the second window
// (keepsakes.js: bay 1, 0.316 m in, cast at 0.765 of its drawing).
const floor = 4.1,
  [rx, rz] = world(-1, false, baysFor(1, 1)[1], 0.316);
const onRadiator = (at) =>
  Math.abs(at.x - rx) < 0.25 && Math.abs(at.z - rz) < 0.55 && at.y > floor + 0.02 && at.y < floor + 0.48;
export function pipes() {
  let knocks = 0,
    timer = 0,
    answers = 0;
  worked.hear((kind, detail) => {
    // The cast ribs are painted: the knuckle may hear iron or only paint.
    if (kind !== 'knock' || !detail?.at || !onRadiator(detail.at)) return;
    if (detail.matter !== 'metal' && detail.matter !== 'plain') return;
    if (visitor.size !== 0) return;
    knocks = Math.min(5, knocks + 1);
    clearTimeout(timer);
    timer = setTimeout(() => {
      const n = knocks;
      knocks = 0;
      // Upstairs they lose interest after a while.
      if (++answers > 6) return;
      play('rap', 10 + n);
      setTimeout(
        () => egg('pipe-knocks', 'Up the riser', 'Knocked on the radiator at 45 Hudson, second floor, and was knocked back the same from the floor above.'),
        300 + 240 * n,
      );
    }, 1300);
  });
}
