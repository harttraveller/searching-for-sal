// The film company's payphone on the east sidewalk swallows a quarter now
// and then and keeps it in the throat of the chute. Thump the box with
// the side of a fist, the way everyone on the block does, and the coin
// lets go: it rattles down the chute and drops into the return. Nothing
// built; it listens for the knock on the phone's steel.
import { worked } from '../works.js';
import { egg, play } from './kit.js';

// payphone.js: the box stands at (10.514, -9.091), turned a quarter.
const X = 10.514,
  Z = -9.091;
export function thump() {
  let given = 0;
  worked.hear((kind, d) => {
    // Its hood reads as steel, enamel, glass or only as paint, depending on
    // the piece: anything hard will shake the coin loose.
    if (kind !== 'knock' || !d?.at || d.matter === 'soft' || d.matter === 'leaf' || d.matter === 'paper') return;
    if (Math.hypot(d.at.x - X, d.at.z - Z) > 0.45 || d.at.y < 0.3 || d.at.y > 2.1) return;
    // It has only the one coin to give.
    if (given++) return;
    setTimeout(() => {
      play('coin', 0);
      egg('payphone-thump', 'A quarter', 'Thumped the payphone on Hudson Street and heard a swallowed quarter drop into the return.');
    }, 350);
  });
}
