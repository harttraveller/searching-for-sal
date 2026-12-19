import { stain } from '../assets/miniatures.js';
// 44 Hudson, 2nd floor (Ruth Ellison): under the bath, 7 cm.
// Where the plumber cut the boards round the bath's waste he cut them
// wide, and the short lease hoists through the gap into the joist bay
// below: a cotton reel on a pin between two spent matches, a thimble on
// the line, a lamp hung from the casting, the day sheet tied to the
// waste. A thread stays the frame to the back claw foot: that, and the
// light under the bath, is what a careful eye sees from the bathroom.
// Flat frame of floor 2 (x = u, z = -depth, y above the floor).
import { add, ball, box, line, pi, pole, ring } from '../render.js';
import { slide } from '../works.js';
import { write } from '../handwriting.js';
import { cell, slip, lamp, spill, thread, found } from './kit-44-46.js';

const match = 0xd9b888;

cell('b44day', 1.3, (c, w) =>
  write(
    c,
    'HOIST  44 – 2F bath, Oct.|26  up   wicks, oil   Hogan|27  dn   dues, 2 bays   Szabo|28  up   lamp glass|29  dn   waybill 4480   Reyes|Wind slow. Line worn at 9 in.',
    8,
    30,
    { who: 'h reyes lampman', px: 21, leading: 31, width: w - 14 },
  ),
);

export function bath44() {
  // The tub stands at x 4.34, its waste at z -7.341. The gap is cut on the
  // open side of the pipe.
  const px = 4.34,
    pz = -7.341,
    hx = 4.292,
    hz = pz;
  // The ragged cut round the pipe, and the light from the bay below.
  stain(hx + 0.01, 0.0003, hz, 0.043, 0.029, 0x875937, 0.1);
  stain(hx + 0.01, 0.00056, hz, 0.04, 0.026, 0x0c0a08, 0.1);
  box(hx, 0.0006, hz, 0.034, 0.0006, 0.026, 0xd0a060, 'white', 0.1, 0, 0, 'warmpool');
  for (let k = 0; k < 5; k++)
    box(hx - 0.035 + k * 0.004, 0.0009, hz - 0.026 + (k % 2) * 0.05, 0.006, 0.0012, 0.002, 0xb89a72, 'white', k);
  // The frame: two matches in putty, a pin across, the reel turning on it.
  for (const s of [-1, 1]) {
    ball(hx, 0.003, hz + s * 0.026, 0.01, 0.006, 0.01, 0x9a8f7c, 'white', 'petal');
    pole(hx, 0.027, hz + s * 0.026, 0.0011, 0.05, match, 'white', 'petal');
    ball(hx, 0.052, hz + s * 0.026, 0.0026, 0.0032, 0.0026, 0x2a2420, 'white', 'petal');
  }
  line(hx, 0.047, hz - 0.034, hx, 0.047, hz + 0.034, 0.0003, 0xc7c9c9, 'pole', 'white', 'alloy');
  ball(hx, 0.047, hz - 0.035, 0.002, 0.002, 0.002, 0x2f5a8e, 'white', 'petal');
  // The reel, wooden, its label long gone: a spool of brown thread.
  add('pole', hx, 0.047, hz, 0.022, 0.003, 0.022, 0xc8a070, 'white', pi / 2, 0, 0, 'petal');
  for (const s of [-1, 1])
    add('pole', hx, 0.047, hz + s * 0.01, 0.024, 0.0025, 0.024, 0xb88a5a, 'white', pi / 2, 0, 0, 'petal');
  add('pole', hx, 0.047, hz, 0.019, 0.017, 0.019, 0x6a4a2a, 'white', pi / 2, 0, 0, 'petal');
  // The crank: a sardine key on the pin's end.
  line(hx, 0.047, hz + 0.034, hx, 0.031, hz + 0.037, 0.0006, 0x8a8a86, 'pole', 'white', 'alloy');
  ring(hx, 0.029, hz + 0.037, 0.003, 0.0006, 0x8a8a86, 0, 0, 'alloy');
  // The stay to the back claw foot.
  thread(hx, 0.05, hz - 0.026, 4.055, 0.06, -7.352, 0x9a7a52);
  // The line hangs from the reel; the thimble rests half down the gap. The
  // upper span is fixed, the lower rides with the thimble.
  thread(hx, 0.038, hz + 0.003, hx, 0.008, hz + 0.003, 0x6a4a2a, 0.00025);
  slide(
    hx,
    0,
    hz,
    [0, 0.028, 0],
    {
      title: ['Wind up the thimble', 'Let the thimble down'],
      sound: 'cloth',
      kind: 'thing',
      time: 1.6,
      reach: 1.4,
    },
    () => {
      thread(hx, 0.008, hz + 0.003, hx, -0.014, hz + 0.003, 0x6a4a2a, 0.00025);
      add('cap', hx, -0.004, hz + 0.003, 0.016, 0.019, 0.016, 0xc9c6bc, 'white', pi, 0, 0, 'alloy');
      ring(hx, -0.0135, hz + 0.003, 0.0081, 0.0009, 0xb9b6ac, pi / 2, 0, 'alloy');
      ring(hx, 0.004, hz + 0.003, 0.0052, 0.0006, 0xb9b6ac, pi / 2, 0, 'alloy');
      // In it, a folded waybill.
      box(hx, 0.006, hz + 0.003, 0.008, 0.0025, 0.004, 0xe8dcc0, 'white', 0.4, 0, 0.3, 'petal');
    },
  );
  // The lamp, on a thread from the casting's rim, and its light.
  lamp(hx - 0.05, 0.07, hz + 0.045, 0.0032, 0.055);
  spill(hx - 0.05, hz + 0.045, 0.16, 0.12, 0x5a3c1a);
  // The day sheet, tied round the waste with the same brown thread.
  slip('b44day', px - 0.002, 0.034, pz + 0.033, 0.034, 0xe9ddc2, 0.15, -0.05);
  ring(px, 0.052, pz, 0.033, 0.0007, 0x6a4a2a, pi / 2, 0, 'petal');
  // A dropped wick, and a spent match.
  line(hx - 0.07, 0.0008, hz + 0.02, hx - 0.03, 0.0008, hz + 0.05, 0.0007, 0xf0e8d6, 'pole', 'white', 'petal');
  line(hx - 0.09, 0.001, hz - 0.03, hx - 0.06, 0.001, hz - 0.05, 0.0011, 0x2a2420, 'pole', 'white', 'petal');
  found(
    '44-2-bath',
    'Under the bath',
    'Walked in under Ruth Ellison’s bath at 44 Hudson and found the short lease’s hoist at the waste.',
    4.25,
    0,
    -7.0,
    0.28,
  );
}
