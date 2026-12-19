// The small places in the flats and stair halls of 44 and 46 Hudson, one
// module each, called here from the room builders in the room's own frame
// (x = u, z = -depth, y above the floor). 'id' is 0 for 44, 2 for 46;
// 'j' the storey: 0 the ground floor, 1, 2, 3 the floors at 4.1, 7.25
// and 10.4 m.
import { bath44 } from './44-2-bath.js';
import { radiator44 } from './44-2-radiator.js';
import { plumb44 } from './44-3-plumb.js';
import { salt44 } from './44-3-salt.js';
import { sort44 } from './44-4-sort.js';
import { rosin44 } from './44-4-rosin.js';
import { settee46 } from './46-2-settee.js';
import { white46 } from './46-2-white.js';
import { felt46 } from './46-3-felt.js';
import { honey46 } from './46-3-honey.js';
import { pots46 } from './46-4-saucer.js';
import { slot44 } from './44-hall-slot.js';
import { moth44 } from './44-hall-moth.js';
import { slug46 } from './46-hall-slug.js';
import { feather46 } from './46-hall-feather.js';

const flats = {
  '0:1': [bath44, radiator44],
  '0:2': [plumb44, salt44],
  '0:3': [sort44, rosin44],
  '2:1': [settee46, white46],
  '2:2': [felt46, honey46],
  '2:3': [pots46],
};
const halls = {
  '0:0': [slot44],
  '0:3': [moth44],
  '2:0': [slug46],
  '2:3': [feather46],
};
export function smallFlat4446(id, j) {
  for (const build of flats[id + ':' + j] ?? []) build();
}
export function smallHall4446(id, j) {
  for (const build of halls[id + ':' + j] ?? []) build();
}
