// The bicycle chained outside 46 has a bell on its bars. Ring it twice,
// quickly, the way one rider calls another, and a delivery rider somewhere
// down the avenue rings back twice on a bell of another pitch. Heard only;
// the achievement for the bell itself is in feats.js.
import { on } from '../feats.js';
import { egg, play } from './kit.js';

export function bellBack() {
  let before = -99,
    answered = -99;
  on('audio:bicycle', () => {
    const now = performance.now() / 1000,
      twice = now - before < 2.2;
    before = now;
    if (!twice || now - answered < 12) return;
    answered = now;
    before = -99;
    setTimeout(() => {
      play('bellback', 0);
      egg('bell-back', 'Rung back', 'Rang the bicycle bell outside 46 twice and was rung back from down the avenue.');
    }, 1500);
  });
}
