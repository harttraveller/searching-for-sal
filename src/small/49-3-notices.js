// 49 Hudson, third floor, Kay's room: job 26-114 in Kay's book is the
// Short Lease Tenants' Association's notice of meeting, 400 copies on
// canary, set in six-point and printed four to a card and cut. She leaves
// the job where they asked for it, in the corner by the skirting, tied in
// fifties with button thread, with her docket. They pay her in what they
// pay their dues in: three-cent stamps. The bearers have taken four
// bundles already; their sledge (a domino on two hairpins) waits by the
// gap in the skirting they came out of.
import { add, ball, box, group, pi, plane, pole } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { found, lamp, mouth, note, pool, printed, slip, thread, wash, worn } from './kit-49-51.js';

note(
  'p49docket',
  'kay',
  'JOB 26-114|Short Lease Tenants’ Assn.|notice of meeting, Mon Nov 2|400 on canary, 6 pt Caslon|4 up, cut, tied in 50s|take from the corner|8 three-cent stamps, paid|Kay',
  0.72,
  22,
);
printed(
  'p49notice',
  '*SHORT LEASE TENANTS’ ASSOCIATION|Special meeting of members|Monday 2 November 2026 at 7 p.m.|in the Sorting Room under No. 50|1. The tariff from 1 November|2. The bay at No. 46|3. Dues owing before the renewal of 2035|O. PELL, Secretary',
  1.35,
  15,
  'Georgia',
  'normal',
);
const canary = 0xf2d65a;
// In the building's frame, Kay's corner: the party wall's face at u -4.785,
// the cross partition's face at z -3.55.
export const kayCorner = [-4.665, -3.42];

export function notices() {
  const [x, z] = kayCorner;
  // Four bundles left of eight, each a stack of 50 cards with a thread
  // round it both ways.
  for (let b = 0; b < 4; b++) {
    const bx = x + (b % 2) * 0.034,
      bz = z + Math.floor(b / 2) * 0.026,
      top = 0.0125;
    group(bx, 0, bz, 0.06 * (b - 1.5), () => {
      for (let k = 0; k < 5; k++)
        box(
          0,
          0.00125 + k * 0.0025,
          0,
          0.03,
          0.0024,
          0.021,
          k % 2 ? canary : 0xeccd4e,
          'white',
          0.01 * k,
          0,
          0,
          'petal',
        );
      plane(0, top + 0.0002, 0, 0.0012, 0.021, 0xf4f0e4, 'white', 0, -pi / 2, 0, 'petal');
      plane(0, top + 0.0002, 0, 0.03, 0.0012, 0xf4f0e4, 'white', 0, -pi / 2, 0, 'petal');
      ball(0, top + 0.0008, 0, 0.0028, 0.0014, 0.0028, 0xf4f0e4, 'white', 'petal');
    });
  }
  // One card loose on top, the one a bearer reads before lifting.
  slip('p49notice', x + 0.017, 0.0136, z + 0.013, 0.03, canary, 0.12, -pi / 2);
  // The docket, folded once and stood against the skirting.
  slip('p49docket', -4.777, 0.04, z + 0.06, 0.05, 0xf4efe3, pi / 2, -0.05);
  // Eight stamps would have been the price; three are left on the docket's
  // foot, not yet taken by Kay.
  for (let k = 0; k < 3; k++)
    plane(x + 0.07 + k * 0.012, 0.0006, z + 0.075, 0.009, 0.0105, 0x6a2a7a, 'white', 0.1 * k, -pi / 2, 0, 'petal');
  // The sledge: a domino, double four, runners of bent hairpin.
  group(x + 0.095, 0, z - 0.005, -0.5, () => {
    box(0, 0.0058, 0, 0.024, 0.0045, 0.048, 0x1a1818, 'white', 0, 0, 0, 'petal');
    plane(0, 0.0082, 0, 0.0008, 0.046, 0xd8d0c0, 'white', 0, -pi / 2, 0, 'petal');
    for (const [px, pz] of [
      [-0.006, 0.006],
      [0.006, 0.006],
      [-0.006, 0.018],
      [0.006, 0.018],
      [-0.006, -0.006],
      [0.006, -0.006],
      [-0.006, -0.018],
      [0.006, -0.018],
    ])
      ball(px, 0.0081, pz, 0.0028, 0.0004, 0.0028, 0xeae4d6, 'white', 'petal');
    for (const s of [-1, 1]) {
      add('pole', s * 0.009, 0.002, 0, 0.0033, 0.05, 0.0033, 0x2a2a2c, 'white', pi / 2, 0, 0, 'alloy');
      thread(s * 0.009, 0.004, 0.025, 0, 0.004, 0.07, 0xf4f0e4, 0.0003);
    }
  });
  // Where they come out: a gap where the skirting's mitre has opened.
  mouth(-4.78, z + 0.16, 0.03, 0.03, pi / 2);
  worn(-4.715, z + 0.15, x + 0.04, z + 0.04);
  lamp(-4.745, 0, z + 0.11);
  pool(-4.725, z + 0.08, 0.12);
  wash(-4.782, 0.05, z + 0.1, 0.07, undefined, pi / 2);
  touch(
    x + 0.017,
    0.014,
    z + 0.013,
    0.02,
    0.35,
    'Read the notice',
    (audio, notify) => {
      audio.hand('paper');
      notify(
        'SHORT LEASE TENANTS’ ASSOCIATION. Special meeting of members, Monday 2 November 2026 at 7 p.m., in the Sorting Room under No. 50. 1. The tariff from 1 November. 2. The bay at No. 46. 3. Dues owing before the renewal of 2035. O. Pell, Secretary.',
        9000,
      );
    },
    () => lens.height < 0.1,
  );
  found(
    x + 0.04,
    0,
    z + 0.03,
    0.2,
    0.071,
    'small-49-3-notices',
    'Job 26-114',
    'Found the short lease’s notices of meeting that Kay printed, tied in fifties in the corner of her room for the bearers to take.',
  );
}
