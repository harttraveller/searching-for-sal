import { loft } from '../assets/profiles.js';
// 50 Hudson, the third-floor landing, in the stone of the landing slab
// in front of the stair: the slabs are a pale limestone laid down in a
// warm shallow sea about 340 million years ago, and it is made largely
// of broken sea lilies. Worn flat by a century of feet, one patch shows
// them cut through: the round plates of a crinoid's stem, each a few
// millimetres across with a hole in its middle where the nerve ran and
// fine ridges round its face where it locked to the next; a length of
// stem cut along, plates stacked like coins; and the shell of a
// brachiopod cut across, two curved lines. For the eight-millimetre
// visitor each plate is a floor of its own.
import { add, group, line, pi, plane } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { hoop, tell } from './kit-48-50.js';

const calcite = 0xe4dccb,
  edge = 0x9a9080,
  lumen = 0x5a5448;

function plate(x, z, r) {
  add(
    loft('calcitePlate', [
      [0, 1],
      [0.01, 0.92],
      [0.01, 0],
    ]),
    x,
    0.00017,
    z,
    r,
    0.001,
    r,
    calcite,
    'white',
    0,
    0,
    0,
    'porcelain',
  );
  add(
    loft('calciteBorder', [
      [0, 1],
      [0, 0.93],
    ]),
    x,
    0.0002,
    z,
    r,
    0.001,
    r,
    edge,
    'white',
    0,
    0,
    0,
    'porcelain',
  );
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * 2 * pi;
    line(
      x + Math.cos(a) * r * 0.55,
      0.00024,
      z + Math.sin(a) * r * 0.55,
      x + Math.cos(a) * r * 0.92,
      0.00024,
      z + Math.sin(a) * r * 0.92,
      r * 0.015,
      0xbab09e,
      'pole',
      'white',
      'porcelain',
    );
  }
  // The lumen, five-rayed in this kind.
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * 2 * pi;
    line(
      x,
      0.00026,
      z,
      x + Math.cos(a) * r * 0.22,
      0.00026,
      z + Math.sin(a) * r * 0.22,
      r * 0.027,
      lumen,
      'pole',
      'white',
      'porcelain',
    );
  }
}

export function crinoid() {
  const cx = 2.2,
    cz = -8.42;
  group(cx, 0, cz, 0.4, () => {
    plate(0, 0, 0.0035);
    plate(0.011, 0.004, 0.0024);
    plate(-0.007, 0.009, 0.0028);
    plate(0.004, -0.012, 0.0018);
    // A length of stem cut along: plates stacked like coins.
    for (let k = 0; k < 9; k++) plane(-0.014 + k * 0.0011, 0.0002, -0.006, 0.001, 0.0042, k % 2 ? calcite : 0xd4ccba, 'white', 0, -pi / 2, 0, 'porcelain');
    line(-0.0145, 0.00022, -0.006, -0.0045, 0.00022, -0.006, 0.0003, lumen, 'pole', 'white', 'porcelain');
    // A brachiopod, cut across: two curved valves.
    for (let k = 0; k < 8; k++) {
      const a0 = 0.3 + (k / 8) * 2.5,
        a1 = 0.3 + ((k + 1) / 8) * 2.5;
      for (const [s, rr] of [[1, 0.007], [-0.4, 0.0068]])
        line(0.012 + Math.cos(a0) * rr, 0.00022, 0.012 + Math.sin(a0) * rr * s, 0.012 + Math.cos(a1) * rr, 0.00022, 0.012 + Math.sin(a1) * rr * s, 0.0002, edge, 'pole', 'white', 'porcelain');
    }
    // Broken bits of plate and stem scattered through the ground of it.
    for (let k = 0; k < 30; k++) {
      const a = k * 2.39,
        d = 0.008 + 0.0007 * k;
      plane(Math.cos(a) * d, 0.00015, Math.sin(a) * d, 0.0009 + 0.0004 * (k % 3), 0.0006, k % 2 ? calcite : 0xcfc6b2, 'white', a, -pi / 2, 0, 'porcelain');
    }
  });
  touch(cx, 0.001, cz, 0.01, 0.06, 'Look at the stone', (audio, notify) => {
    notify('The landing is limestone laid down in a warm shallow sea about 340 million years ago, mostly broken sea lilies. Worn flat, it shows them cut through: the round plates of a crinoid’s stem, each with a hole in its middle where the nerve ran and fine ridges round its face; a length of stem with its plates stacked like coins; a shell cut across.', 10000);
    tell('small-50-hall-crinoid', 'The sea lilies', 'Stood on the third-floor landing of 50 at eight millimetres on the plates of a crinoid three hundred and forty million years old.');
  }, () => lens.height < 0.02);
}
