import { wrap } from '../assets/minuscule.js';
// 50 Hudson, fourth floor, Dee Ruiz's: under the clawfoot bath, which
// stands thirteen centimetres off the tiles on its four feet, the short
// lease are laying in water for Wednesday, when it is off at 50 and 51
// from ten to six. They do not draw from the taps. The slip nut on the
// waste drips, a drop every twenty seconds or so, and under it stands a
// film can with a paper funnel in its mouth. Twenty-eight cans, two for
// each of the fourteen bays on this side of the house, stand in two rows
// against the wall; Mr Pell's copy of the notice is propped on a foot,
// and the keeper's tally beside it.
import { add, animateParts, ball, box, group, line, pi, plane, pole } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { found, note, pool, slip, thimble, worn } from './kit-48-50.js';

note(
  'p50water',
  'o pell sec',
  'WATER OFF · Nos. 50 & 51|Wed. 4 Nov., 10 a.m. to 6 p.m.|(copied from the Super’s notice|in the hall of No. 50)|Store: two cans a bay,|fourteen bays this side.|From the drip, not the tap.|O. Pell, Sec.',
  0.72,
  21,
);
note(
  'p50tally',
  'a marsh keeper',
  'CANS FILLED (Mrs Ruiz’s bath)|a drop each 20 sec.,|600 drops a can, 3 h 20 m|Mon 26 ... 4|Tue 27 ... 7|Wed 28 ... 7|Thu 29 ... 4 so far|22 of 28.   A. M.',
  0.72,
  21,
);

// Film cans of two makes: black with grey lids, and the milky ones.
const black = 0x1a1a1c,
  milky = 0xd8d6cc,
  cap = 0x8e9196;
function can(x, z, full, k = 0) {
  pole(x, 0.0255, z, 0.0155, 0.051, k % 3 ? milky : black, 'white', 'lit');
  pole(x, 0.0522, z, 0.0162, 0.0034, cap, 'white', 'porcelain');
  if (!full) return;
  // A scrap of tape on the full ones, and the meniscus seen through the
  // join of the lid: nothing; a full can only shows by its tape.
  add(wrap('filmTape', 0.94), x, 0.035, z, 0.01582, 0.008, 0.01582, 0xe8dcb8, 'white', 0, pi / 2, 0, 'porcelain');
}

export function waterStore() {
  // The bath: along z at x 4.343, its middle at z -6.609; feet at x 4.058
  // and 4.628, z -6.022 and -7.196; its underside 0.132 off the floor.
  const tx = 4.343,
    dz = -7.34;
  // The waste: a pipe from the bottom of the bath at the tap end down
  // into the floor, and the slip nut halfway that weeps.
  pole(tx, 0.066, dz, 0.0165, 0.132, 0x9a8a62, 'white', 'alloy');
  pole(tx, 0.07, dz, 0.0215, 0.014, 0xb09a6a, 'white', 'alloy');
  pole(tx, 0.002, dz, 0.03, 0.004, 0x7a6a4a, 'white', 'alloy');
  // The can under it, a cone of paper for a funnel, and the drop, which
  // swells on the nut and falls.
  const fx = tx + 0.04;
  can(fx, dz, false);
  add('cap', fx, 0.068, dz, 0.046, 0.03, 0.046, 0xeee6d2, 'white', pi, 0, 0, 'petal');
  line(tx + 0.02, 0.064, dz, fx, 0.07, dz, 0.0012, 0xd8d0bc, 'pole', 'white', 'petal');
  animateParts(
    tx + 0.021,
    0.063,
    dz,
    (m, t) => {
      const p = ((t ?? performance.now() / 1000) % 20) / 20;
      // Swelling for most of the cycle, then gone down the paper.
      const s = p < 0.9 ? 0.4 + 0.6 * (p / 0.9) : 0.01;
      m.makeScale(s, s, s);
    },
    () => ball(tx + 0.021, 0.0605, dz, 0.0046, 0.0052, 0.0046, 0xd8e8f0, 'white', 'dew'),
    3,
  );
  // The rows against the wall, two cans a bay: 22 filled and capped.
  for (let k = 0; k < 27; k++) {
    const row = k % 2,
      x = 4.71 - row * 0.036,
      z = -6.16 - Math.floor(k / 2) * 0.034;
    can(x, z, k < 22, k);
  }
  // The notice and the tally, propped against the foot by the room.
  slip('p50water', 4.058 - 0.03, 0.03, -6.07, 0.04, 0xeee6d2, pi / 2 + 0.25, -0.1);
  slip('p50tally', 4.058 - 0.03, 0.03, -5.98, 0.04, 0xf2ead8, pi / 2 - 0.1, -0.1);
  touch(4.03, 0.03, -6.03, 0.03, 0.2, 'Read the notices', (audio, notify) => {
    notify('WATER OFF, Nos. 50 & 51, Wed. 4 Nov., 10 a.m. to 6 p.m. Store two cans a bay, fourteen bays this side. From the drip, not the tap. O. Pell, Sec. — and the keeper’s tally: a drop each 20 seconds, 600 drops a can, 22 of 28 filled. A. M.', 9000);
  }, () => lens.height < 0.1);
  // A lamp by the rows, where the room can see it.
  thimble(4.12, 0, -6.34);
  // A lamp for whoever minds the can.
  thimble(tx - 0.03, 0, dz + 0.06);
  pool(tx - 0.02, dz + 0.1, 0.16);
  pool(tx + 0.1, -6.5, 0.2, 0xffa850);
  // The way in from the door of the bathroom.
  worn(2.6, -6.45, 4.05, -6.6, 0.035);
  found(tx + 0.1, 0, -6.6, 0.22, 0.071, 'small-50-4-water', 'Under the bath', 'Went in under Dee Ruiz’s bath at seven centimetres, where the short lease are filling film cans from the drip against the water going off on Wednesday.');
}
