// The small places of 45 and 47 Hudson, called with one line each from the
// builders of the flats and the stair halls. Each place is its own module;
// what they share is kit-45-47.js. Coordinates are in the storey's frame:
// x along the street (u), z negative into the house, y up from the floor.
//
// 45 (id 1) stands over Tiny Town and its railway; 47 (id 3) over Luca's,
// whose oven flue climbs the party wall at u -4.79 through all three
// flats in a boxed chase that the short lease uses as its stair.
import { riser45 } from './45-2-riser.js';
import { bathDrip } from './45-2-bath.js';
import { row45 } from './45-3-row.js';
import { balloon45 } from './45-3-balloon.js';
import { ring45 } from './45-4-ring.js';
import { pins45 } from './45-4-pins.js';
import { wicks47 } from './47-2-wicks.js';
import { spring47 } from './47-2-spring.js';
import { shaving47 } from './47-3-shaving.js';
import { watch47 } from './47-3-watch.js';
import { muster47 } from './47-4-muster.js';
import { cricket47 } from './47-4-cricket.js';
import { marsh45 } from './45-hall-marsh.js';
import { ladybirds45 } from './45-hall-ladybirds.js';
import { flour47 } from './47-hall-flour.js';
import { notice47 } from './47-hall-notice.js';
import { chase, pi } from './kit-45-47.js';
import { line } from '../render.js';

// Luca's flue: against the party wall's skirting, the room toward +u.
export const flue = { x: -4.787, z: -3.82, yaw: pi / 2 };

// The second floor (dwelling.js dress).
export function second(id) {
  if (id === 1) {
    riser45();
    bathDrip();
  }
  if (id === 3) {
    wicks47(flue.x, flue.z, flue.yaw);
    spring47(-4.18, -2.6);
  }
}
// The third and fourth floors (suites.js suites): level 1 is the third.
export function upper(id, level) {
  if (id === 1 && level === 1) {
    row45(0.24, -2.2, -pi / 2);
    balloon45(1.1, -3.31, 0);
  }
  if (id === 1 && level === 2) {
    ring45(2.92, -3.78, 0.47);
    pins45(3.0, -5.3, 0);
  }
  if (id === 3 && level === 1) {
    // The chase passes through Otis's room: only the ladder in it.
    chase(flue.x, flue.z, flue.yaw, { door: 0.07, glow: false });
    for (const s of [-1, 1]) line(flue.x + 0.03, 0, flue.z - 0.115 - s * 0.012, flue.x + 0.012, 2.98, flue.z - 0.118 - s * 0.012, 0.0012, 0xd8b880, 'pole', 'wood');
    shaving47(-1.2, -1.7, 0.2);
    watch47(2.15, 0.8, -0.64);
  }
  if (id === 3 && level === 2) {
    muster47(flue.x, flue.z, flue.yaw);
    cricket47(flue.x + 0.3, flue.z + 0.22, -pi / 2);
  }
}
// The stair halls (landings.js landingOf), j the storey.
export function hall(id, j) {
  if (id === 1 && j === 1) marsh45(3.2, -8.003, pi);
  if (id === 1 && j === 3) ladybirds45(-4.835, -8.017, pi / 2);
  if (id === 3 && j === 0) flour47(-1.65, -7.95, pi);
  if (id === 3 && j === 2) notice47(-3.6, -8.012, pi);
}
