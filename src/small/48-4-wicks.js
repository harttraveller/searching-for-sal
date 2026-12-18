// 48 Hudson, fourth floor, Celeste Lewis's: the gas pipe from the Duet's
// comes up through the boards under her thread rack, and the short lease's
// windlass stands over the hole: a cotton reel on a wire axle between two
// nails, a crank of bent wire. Beside it, on its side against the party
// wall with its lid down for a step, a cigar box is the lampmen's wick
// room for the west side: hanks of cotton from the ends Celeste leaves on
// the rack, cut to length and hung on a pin rail; a sample phial of lamp
// oil; the November rota. A seven-centimetre visitor walks in over the lid.
import { add, ball, box, group, line, pi, plane, pole } from '../render.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { gasPipe, pipeHole } from './48-3-hoist.js';
import { found, note, pool, seam, slip, thimble, thread } from './kit-48-50.js';
import { printed } from './kit-48-50.js';

const cedar = 0x8a5a36,
  paint = 0xe6d8c0;

note(
  'p48rota',
  'o pell sec',
  'LAMPMEN · WEST · NOVEMBER|Sun 1 ... Szabo|Sun 8 ... Reyes|Sun 15 .. Marsh|Sun 22 .. Brandt|Sun 29 .. Pell|8th & 22nd exchanged, Brandt|and Reyes, by agreement.|Wick from the 4F rack: ends only.|O. Pell, Sec.',
  0.62,
  21,
);
printed('p48cigar', 'PANETELAS|HECHO A MANO|50', 1.3, 34, 'Georgia', 'italic bold');

export function wicks() {
  const [u, z] = gasPipe;
  // The pipe, on up to where the slope of the roof comes down to it.
  pole(u, 1.15, z, 0.0135, 2.3, paint);
  pole(u, 0.012, z, 0.019, 0.024, paint);
  pipeHole(u, 0, z);
  // The windlass over the hole, the line going down from its reel.
  const wx = u - 0.075,
    wz = z + 0.004;
  for (const s of [-1, 1]) {
    add('pole', wx, 0.025, wz + s * 0.03, 0.0026, 0.05, 0.0026, 0x8a8c88, 'white', 0, 0, 0, 'alloy');
    ball(wx, 0.051, wz + s * 0.03, 0.006, 0.0016, 0.006, 0x8a8c88, 'white', 'alloy');
  }
  thread(wx, 0.04, wz, u - 0.022, -0.02, z, 0xd8ceb8, 0.00035);
  swing(
    wx,
    0.04,
    wz,
    6 * pi,
    {
      axis: 'z',
      title: ['Wind the windlass', 'Unwind the windlass'],
      sound: 'cloth',
      time: 3,
      reach: 0.6,
      kind: 'windlass',
    },
    () =>
      group(wx, 0.04, wz, 0, () => {
        // The reel, wound with line, on its axle; the crank on the near end.
        add('pole', 0, 0, 0, 0.022, 0.034, 0.022, 0xd9c49a, 'white', pi / 2, 0, 0, 'petal');
        for (const s of [-1, 1]) add('pole', 0, 0, s * 0.016, 0.03, 0.004, 0.03, 0xc7a874, 'white', pi / 2, 0, 0, 'petal');
        add('pole', 0, 0, 0, 0.0232, 0.026, 0.0232, 0xe8e0cc, 'white', pi / 2, 0, 0, 'petal');
        add('pole', 0, 0, 0, 0.0014, 0.07, 0.0014, 0x8a8c88, 'white', pi / 2, 0, 0, 'alloy');
        line(0, 0, 0.035, 0, 0.014, 0.035, 0.0007, 0x8a8c88, 'pole', 'white', 'alloy');
        line(0, 0.014, 0.035, 0, 0.014, 0.044, 0.0007, 0x8a8c88, 'pole', 'white', 'alloy');
      }),
  );
  // The cigar box, on its side, open toward the room, its lid down. In
  // its own frame: x along the wall, y up, +z out into the room.
  const bx = u - 0.04,
    bz = z - 0.2;
  group(bx, 0, bz, -pi / 2, () => {
    const L = 0.24,
      H = 0.16,
      D = 0.1,
      t = 0.005;
    box(0, t / 2, 0, L, t, D, cedar);
    box(0, H - t / 2, 0, L, t, D, cedar);
    box(0, H / 2, -D / 2 + t / 2, L, H, t, cedar);
    for (const s of [-1, 1]) box((s * (L - t)) / 2, H / 2, 0, t, H, D, cedar);
    // The lid, lying on the boards in front, its paper inside up.
    box(0, 0.0025, D / 2 + H / 2, L, 0.005, H, cedar);
    slip('p48cigar', 0, 0.0052, D / 2 + H / 2 - 0.01, 0.11, 0xe8d8a8, 0, -pi / 2);
    // The pin rail across the back, and the hanks hung from it.
    add('pole', 0, 0.118, -D / 2 + 0.012, 0.0014, L - 0.02, 0.0014, 0xc7c9c9, 'white', 0, 0, pi / 2, 'alloy');
    const colours = [0xf2ece0, 0xe8e2d2, 0xf6f0e4, 0x2a2a2e, 0xb83a44, 0xf2ece0, 0x3a5a8a];
    for (let k = 0; k < 7; k++) {
      const x = -0.09 + k * 0.03,
        l = 0.05 + 0.012 * (k % 3);
      for (let f = 0; f < 3; f++) line(x + f * 0.0018, 0.118, -D / 2 + 0.013, x + f * 0.0026 - 0.002, 0.118 - l, -D / 2 + 0.016, 0.0006, colours[k], 'pole', 'white', 'petal');
    }
    // The phial of oil, in a rack of folded card.
    add('pole', 0.08, 0.025, -0.02, 0.008, 0.04, 0.008, 0xd8c070, 'white', 0, 0, 0, 'glass');
    add('pole', 0.08, 0.017, -0.02, 0.007, 0.024, 0.007, 0xb88a2a, 'white', 0, 0, 0, 'porcelain');
    add('pole', 0.08, 0.047, -0.02, 0.0065, 0.006, 0.0065, 0x2a2a2a, 'white', 0, 0, 0, 'porcelain');
    box(0.08, 0.009, -0.02, 0.016, 0.008, 0.016, 0xd8ccb0, 'white', 0, 0, 0, 'petal');
    // The rota, pinned to the back above the rail.
    slip('p48rota', -0.05, 0.14, -D / 2 + 0.0058, 0.034, 0xeee6d2);
    // A cutting board of card, the scissors' work: wick cut to length.
    box(-0.04, 0.0058, 0.01, 0.06, 0.0012, 0.04, 0xd8d0bc, 'white', 0, 0, 0, 'petal');
    for (let k = 0; k < 6; k++) line(-0.065, 0.0068, 0.0 + k * 0.004, -0.02, 0.0068, 0.0 + k * 0.004, 0.0006, 0xf2ece0, 'pole', 'white', 'petal');
    thimble(0.05, t, 0.015);
  });
  touch(bx + 0.045, 0.14, bz + 0.05, 0.02, 0.12, 'Read the rota', (audio, notify) => {
    notify('LAMPMEN, WEST, NOVEMBER. Sun 1 Szabo. Sun 8 Reyes. Sun 15 Marsh. Sun 22 Brandt. Sun 29 Pell. The 8th and 22nd exchanged, Brandt and Reyes, by agreement. Wick from the 4F rack: ends only. O. Pell, Sec.', 9000);
  }, () => lens.height < 0.1);
  // The light from the box's mouth across the boards.
  pool(bx - 0.13, bz, 0.12);
  seam(bx - 0.05, bz, 0.22, -pi / 2, 0.12);
  found(bx + 0.005, 0, bz, 0.07, 0.071, 'small-48-4-wicks', 'The wick room', 'Walked into a cigar box on its side in Celeste Lewis’s flat and found the short lease’s wick room, its rota and its oil.');
}
