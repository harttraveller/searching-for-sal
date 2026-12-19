// Only the selected factory runs. World placement stays in the shop or street.
import { library } from './library.js';
import { coffeeRegister } from '../../src/coffee/register.js';
import { bankersLamp } from '../../src/assets/bankers-lamp.js';
import { register44 } from '../../src/sideb/first-counter.js';
import { spawnNeighbor, person, updatePeople } from '../../src/characters.js';
import { softTextures } from '../../src/smoke.js';
import { pocketPrint } from '../../src/parcels.js';
import { gazette } from '../../src/gazette.js';
import { chessPage } from '../../src/sidewalk.js';

function character(id) {
  softTextures();
  pocketPrint();
  if (id === 2 || id === 7) gazette();
  if (id === 7) chessPage();
  if (id === 6) person('sal', 1.75, 0, 0, 0);
  const rig = id === 6 ? null : spawnNeighbor(id);
  return {
    pose(time) {
      updatePeople(time);
      // Walk in place. Keep the motion of the limbs but leave the route behind.
      if (rig) {
        rig.target.position.set(0, 0, 0);
        rig.body.rotation.y = 0;
      }
    },
  };
}

export const catalog = [
  {
    id: 'register',
    name: 'Cash register',
    group: 'Village Coffee',
    source: 'src/assets/cash-register.js + src/coffee/register.js',
    flags: 'a',
    build: () => ({ drawer: coffeeRegister() }),
  },
  {
    id: 'side-b',
    name: 'Brass register',
    group: 'Side B',
    source: 'src/sideb/first-counter.js',
    build: register44,
  },
  {
    id: 'lamp',
    name: 'Banker’s lamp',
    group: 'Side B',
    source: 'src/assets/bankers-lamp.js',
    flags: 'a',
    build: () => {
      bankersLamp(-6, 0.983, 0, 0);
    },
  },
  ...[
    [0, 'writer', 'Café writer'],
    [1, 'smoker', 'Smoke break'],
    [2, 'reader', 'Newspaper reader'],
    [3, 'shopper', 'Shopper'],
    [4, 'commuter', 'Commuter'],
    [5, 'runner', 'Runner'],
    [6, 'sal', 'Sal'],
    [7, 'manny', 'Manny Ortiz'],
  ].map(([index, id, name]) => ({
    id,
    name,
    group: 'People',
    source: 'src/characters.js',
    flags: 'm',
    images: [id === 'sal' ? 'salFace' : 'faces'],
    build: () => character(index),
  })),
  ...library,
];
