// The last pass over the walls: what each household would really own, in
// place of the generic prints (see agents/claude/lore/art-plan.md). Each
// piece is in a second-*.js file; this one gathers what the room builders
// call.
import './second-ed.js';
import './second-ruth.js';
import './second-sol.js';
import './second-june.js';
import './second-chess.js';
import './second-lou.js';
import { trios } from './second-trios.js';
import { art } from './registry.js';
export { veraFlags } from './second-flags.js';
export { records78 } from './second-records.js';

// The framed prints over the second-floor beds (homes/supper.js,
// headboard()): by household key, one piece for each frame from the left.
const heads = {
  ruth: ['second-ruth-frame0', 'second-ruth-frame1', 'second-ruth-frame2'],
  sol: ['second-sol-train', 'second-sol-street'],
  ed: ['second-ed-scorecard', 'second-ed-diagram'],
  artie: ['second-artie-card'],
  lou: ['second-lou-lines'],
  // June keeps the first print where it was (it hangs in two other places).
  june: [null, 'second-june-waltz'],
  // Iris's own trial proofs of Plain things in place of her old screenprints.
  iris: ['plain-lemon', 'plain-radiator', 'plain-milk'],
};
export function headArt(key, j) {
  const name = heads[key]?.[j];
  return name ? art(name) : null;
}
// Ruth's own poster over her workbench (homes/ruth.js).
export const ruthPoster = () => art('second-ruth-canary');
// The three frames on a shared flat's kitchen wall (homes/supper.js, pantry()).
export function trioArt(n, j) {
  const name = trios[n]?.[j];
  return name ? art(name) : null;
}
