// 47, second floor, Sol Bell's room: under the repair bench, at 8 mm.
// The going spring of the Herschede tall case (docket 3290), let down out
// of its barrel and laid on a sheet of newspaper on the boards to be
// cleaned: two metres of blued steel two centimetres high, relaxed into
// seven loose turns. To someone eight millimetres tall it is a coiled
// canyon of steel. At its heart the eye that hooked the arbor, and on it a
// drop of clock oil the colour of tea, holding the light of the bench lamp.
// Built in the storey's frame.
import { add, ball, line, plane, pole } from '../render.js';
import { around, found, pi } from './kit-45-47.js';

const blued = 0x3a4a62,
  steel = 0x8a929a;

export function spring47(X = -4.18, Z = -2.6) {
  // The newspaper it lies on, folded once.
  plane(X + 0.01, 0.0004, Z, 0.3, 0.24, 0xe2dccb, 'white', 0.12, -pi / 2);
  plane(X + 0.02, 0.0007, Z + 0.004, 0.27, 0.0016, 0x9a948a, 'white', 0.12, -pi / 2);
  // Seven turns from the eye outward, a gap of 9 mm between them.
  const h = 0.0195,
    r0 = 0.011,
    gap = 0.0092,
    turns = 7;
  const at = (q) => {
    const r = r0 + (gap * q) / (2 * pi);
    return [X + r * Math.cos(q), Z + r * Math.sin(q)];
  };
  let q = 0;
  for (let k = 0; q < turns * 2 * pi; k++) {
    const r = r0 + (gap * q) / (2 * pi),
      step = 0.011 / r;
    const [ax, az] = at(q),
      [bx, bz] = at(q + step);
    const len = Math.hypot(bx - ax, bz - az),
      yaw = Math.atan2(-(bz - az), bx - ax);
    // Blued where it was never polished, bright along the top edge.
    add('box', (ax + bx) / 2, h / 2, (az + bz) / 2, len + 0.0004, h, 0.00045, k % 9 ? blued : 0x46566e, 'white', 0, yaw, 0, 'alloy');
    add('box', (ax + bx) / 2, h + 0.0002, (az + bz) / 2, len + 0.0004, 0.0004, 0.0005, steel, 'white', 0, yaw, 0, 'alloy');
    q += step;
  }
  // The outer end, its brace hole, lifted a little where it was bent.
  const [ex, ez] = at(q);
  pole(ex, 0.0098, ez, 0.0022, 0.0006, 0x1a1a1a);
  // The inner eye, curled tight, and the drop of oil on it.
  const [ix, iz] = at(0);
  for (let k = 0; k < 6; k++) {
    const a = k * 0.9;
    add('box', ix - 0.004 + 0.004 * Math.cos(a), h / 2, iz + 0.004 * Math.sin(a), 0.0048, h, 0.00045, blued, 'white', 0, -a - pi / 2, 0, 'alloy');
  }
  ball(ix - 0.003, h * 0.62, iz + 0.0005, 0.0036, 0.0042, 0.0032, 0xb07a24, 'white', 'glass');
  ball(ix - 0.0028, h * 0.62 - 0.0028, iz + 0.0005, 0.0022, 0.0018, 0.002, 0xc08a30, 'white', 'glass');
  // A run of oil down the steel, and a bead of it on the paper below.
  line(ix - 0.0031, h * 0.6, iz + 0.0007, ix - 0.0033, 0.001, iz + 0.0007, 0.0005, 0x9a6a20, 'pole', 'white', 'glass');
  ball(ix - 0.0034, 0.0007, iz + 0.001, 0.004, 0.0008, 0.0032, 0x9a6a20, 'white', 'glass');
  // Fluff and filings the spring's turns have caught, at the size that
  // sees them: a coil of brass swarf, three grains of grit.
  for (let k = 0; k < 9; k++) {
    const [fx, fz] = at(1.3 + k * 2.3);
    ball(fx + 0.003, 0.0006, fz + 0.002, 0.0012, 0.0009, 0.0014, k % 3 ? 0x8a7e6a : 0xc8a45a);
  }
  found(around(X, Z, 0.085, [0.008], 0.05), '47-2-spring', 'The let-down spring', 'You walked into the coils of a tall-case clock spring under Sol Bell’s bench at 8 mm.');
}
