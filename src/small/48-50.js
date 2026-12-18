// The small places of 48 and 50 Hudson, flat by flat and landing by
// landing. Called once for each storey from the room builders, inside the
// storey's section, in the building's frame lifted to its floor (x = u,
// z = -depth, y above the boards). 'id' is the house (4 is No. 48, 6 is
// No. 50), 'j' the storey: 1, 2, 3 for the flats at 4.1, 7.25 and 10.4 m.
import { trunks } from './48-2-trunks.js';
import { underSofa } from './48-2-sofa.js';
import { hoist } from './48-3-hoist.js';
import { rosin } from './48-3-rosin.js';
import { wicks } from './48-4-wicks.js';
import { jumper } from './48-4-spider.js';
import { behindRadiator } from './50-2-radiator.js';
import { paperBall } from './50-2-paperball.js';
import { treasurer } from './50-3-bookcase.js';
import { teaRing } from './50-3-teacup.js';
import { waterStore } from './50-4-bath.js';
import { vinegarFly } from './50-4-fly.js';
import { corkBoard } from './48-hall-cork.js';
import { mothScales } from './48-hall-moth.js';
import { stairLamp } from './50-hall-lamp.js';
import { crinoid } from './50-hall-stone.js';

const flats = {
  '4-1': [trunks, underSofa],
  '4-2': [hoist, rosin],
  '4-3': [wicks, jumper],
  '6-1': [behindRadiator, paperBall],
  '6-2': [treasurer, teaRing],
  '6-3': [waterStore, vinegarFly],
};
const halls = {
  '4-1': [corkBoard],
  '4-2': [mothScales],
  '6-1': [stairLamp],
  '6-2': [crinoid],
};
// A fault in one place must not stop the house being built round it.
function each(list, where) {
  for (const build of list ?? [])
    try {
      build();
    } catch (err) {
      console.error('Searching for Sal: a small place at ' + where + ' did not build', err);
    }
}
export function small4850(id, j) {
  each(flats[id + '-' + j], 44 + id + ' Hudson, storey ' + j);
}
export function hall4850(id, j) {
  each(halls[id + '-' + j], 44 + id + ' Hudson, landing ' + j);
}
