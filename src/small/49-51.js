// The small places of 49 and 51 Hudson, flat by flat and landing by
// landing. Called once for each storey from the room builders, inside the
// storey's section, in the building's frame lifted to its floor (x = u,
// z = -depth, y above the boards). 'id' is the house (5 is No. 49, 7 is
// No. 51), 'j' the storey: 1, 2, 3 for the flats at 4.1, 7.25 and 10.4 m.
import { knotHole } from './49-2-knot.js';
import { cellarSpider } from './49-2-spider.js';
import { notices } from './49-3-notices.js';
import { sort } from './49-3-sort.js';
import { clippings } from './49-4-clippings.js';
import { halftone } from './49-4-halftone.js';
import { railroadWatch } from './51-2-watch.js';
import { dustBall } from './51-2-dust.js';
import { signal } from './51-3-signal.js';
import { sequin } from './51-3-sequin.js';
import { moonSight } from './51-4-moon.js';
import { drop } from './51-4-drop.js';
import { husk } from './51-2-husk.js';
import { salt } from './51-4-salt.js';
import { shaving } from './49-4-shaving.js';
import { oilStore } from './49-hall-oil.js';
import { riser } from './51-hall-riser.js';

const flats = {
  '5-1': [knotHole, cellarSpider],
  '5-2': [notices, sort],
  '5-3': [clippings, halftone, shaving],
  '7-1': [railroadWatch, dustBall, husk],
  '7-2': [signal, sequin],
  '7-3': [moonSight, drop, salt],
};
const halls = {
  '5-3': [oilStore],
  '7-1': [riser],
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
export function small4951(id, j) {
  each(flats[id + '-' + j], 44 + id + ' Hudson, storey ' + j);
}
export function hall4951(id, j) {
  each(halls[id + '-' + j], 44 + id + ' Hudson, landing ' + j);
}
