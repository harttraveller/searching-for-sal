// The radiators under the second-floor windows share their risers with
// the flats above. Knock on one and, after a moment, the floor above
// answers. At 45, Lou Byrne's, it is the Park twins on the riser with
// something hard, the same number of knocks back. At 51, Ed Vega's, it is
// Nina and Dario, who rehearse over him: a shuffle, ball, change on the
// boards. At 44, Ruth Ellison's, Theo is recording upstairs: the tape
// stops, runs back, and the knocks come down again out of his speaker. At
// 49, June Lee's, somebody above bangs twice with a broom handle.
// Nothing built; it listens for the knuckle on the radiator.
import { worked } from '../works.js';
import { world } from '../geography.js';
import { baysFor } from '../addresses.js';
import { egg, play, visitor } from './kit.js';

// keepsakes.js: each house's second-floor radiator, under one bay, 0.316 m
// in from the front, cast at 0.765 of its drawing. 45 is id 1 on the east
// lot at z = 12 (i = -1); 51 is id 7 on the east lot at z = -18 (i = 2);
// 44 is id 0 on the west lot at z = 12; 49 is id 5 on the east at z = -8.
const floor = 4.1;
const houses = [
  { id: 1, i: -1, bay: 1, answer: (n) => play('rap', 10 + n), egg: ['pipe-knocks', 'Up the riser', 'Knocked on the radiator at 45 Hudson, second floor, and was knocked back the same from the floor above.'] },
  { id: 7, i: 2, bay: 2, answer: () => play('taps', 0), egg: ['pipe-taps', 'Shuffle, ball, change', 'Knocked on Ed Vega’s radiator at 51 Hudson and the dancers upstairs answered on the boards.'] },
  { id: 0, i: -1, bay: 2, west: true, answer: (n) => play('tape', n), egg: ['pipe-tape', 'Played back', 'Knocked on Ruth Ellison’s radiator at 44 Hudson and heard the knocks come back down off Theo’s tape.'] },
  { id: 5, i: 1, bay: 2, answer: () => play('broom', 0), egg: ['pipe-broom', 'The broom handle', 'Knocked on June Lee’s radiator at 49 Hudson and was answered from above with a broom handle.'] },
].map((h) => {
  const [x, z] = world(h.i, !!h.west, baysFor(h.id, 1)[h.bay], 0.316);
  return { ...h, x, z, knocks: 0, timer: 0, answers: 0 };
});
const on = (h, at) => Math.abs(at.x - h.x) < 0.25 && Math.abs(at.z - h.z) < 0.55 && at.y > floor + 0.02 && at.y < floor + 0.48;
export function pipes() {
  worked.hear((kind, d) => {
    if (kind !== 'knock' || !d?.at || visitor.size !== 0) return;
    // The cast ribs are painted: the knuckle may hear iron, enamel or only
    // paint. Anything hard will carry up the riser; a cushion will not.
    if (d.matter === 'soft' || d.matter === 'leaf' || d.matter === 'paper') return;
    const h = houses.find((h) => on(h, d.at));
    if (!h) return;
    h.knocks = Math.min(5, h.knocks + 1);
    clearTimeout(h.timer);
    h.timer = setTimeout(() => {
      const n = h.knocks;
      h.knocks = 0;
      // Upstairs they lose interest after a while.
      if (++h.answers > 6) return;
      h.answer(n);
      setTimeout(() => egg(...h.egg), 300 + 240 * n);
    }, 1300);
  });
}
