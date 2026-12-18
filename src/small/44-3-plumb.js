// 44 Hudson, 3rd floor (Clara Lin's room): the plumb at the skirting, 7 cm.
// The short lease has read how No. 44 stands since 1951: a pin in the top
// of the skirting by the party wall, a thread, a split shot over a brass
// tack punched into the board, and the readings pencilled on the skirting
// beside it in lines (twelfths of an inch) off the tack toward Hudson
// Street, one each 12 March when the lease is renewed and the peppercorn
// goes to the super. Then two this October. Nothing says why.
// Suite frame of floor 3: the party wall's skirting face is at x -4.787.
import { ball, box, line, pi, pole } from '../render.js';
import { mover } from '../works.js';
import { write } from '../handwriting.js';
import { cell, tag, thread } from './kit-44-46.js';
import { egg } from '../eggs/kit.js';

cell('c44plumb', 0.62, (c, w) =>
  write(
    c,
    'B.M. 44/3|plumb off the tack|lines, to Hudson|12 Mar 1951   0|12 Mar 1972   1|12 Mar 1993   2|12 Mar 2014   3½|1 Oct 2026     4½|19 Oct 2026   5',
    8,
    30,
    { who: 'o pell sec', px: 21, leading: 30, tool: 'pencil' },
  ),
);

export function plumb44() {
  const face = -4.787,
    z = -2.62,
    px = face + 0.018,
    top = 0.196;
  // The pin, driven into the top edge of the skirting and bent out.
  line(face - 0.004, top, z, px, top + 0.002, z, 0.0005, 0xc7c9c9, 'pole', 'white', 'alloy');
  ball(face - 0.004, top + 0.0005, z, 0.0022, 0.0022, 0.0022, 0x1a1a1a, 'white', 'alloy');
  // The tack in the board, its cross cut, ringed in pencil.
  pole(px, 0.0004, z, 0.0032, 0.0008, 0xb08a46, 'white', 'alloy');
  for (const r of [0, pi / 2]) box(px, 0.0009, z, 0.005, 0.0002, 0.0004, 0x3a2a1a, 'white', r, 0, 0, 'petal');
  // Off-true: the shot hangs five lines toward the street side of the cut.
  const off = 0.0106;
  mover(
    px,
    top,
    z,
    (m, s) => m.makeRotationX(0.22 * Math.sin(s * pi * 5) * (1 - s * 0.75)),
    {
      title: ['Set the plumb swinging', 'Set the plumb swinging'],
      sound: 'key',
      kind: 'thing',
      time: 2.6,
      reach: 1.4,
      then: () => egg('44-3-plumb', 'Five lines', 'Set the short lease’s plumb line swinging at the skirting in 44 Hudson, 3rd floor.'),
    },
    () => {
      thread(px, top, z, px, 0.012, z + off, 0x9a948a, 0.00022);
      ball(px, 0.009, z + off, 0.005, 0.006, 0.005, 0x55585a, 'white', 'alloy');
      box(px, 0.009, z + off, 0.0055, 0.0008, 0.0012, 0x2a2c2e, 'white', 0, 0, 0, 'petal');
    },
  );
  // The readings, in pencil on the paint of the skirting.
  tag('c44plumb', face + 0.0006, 0.11, z - 0.058, 0.072, pi / 2);
}
