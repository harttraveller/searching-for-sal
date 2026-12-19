import { vessel } from '../assets/miniatures.js';
// 47, third floor, on the window desk: the east lampmen's watch, at 7 cm.
// The short lease trims the street's lanterns, and from this corner of the
// desk, against the glass, the lantern on the curb outside 47 can be seen
// three metres down. Each evening one of them sits here on a thread spool
// with a lens out of a pair of reading glasses, set in a bottle cap on a
// pencil stub, and writes down when the lantern's photocell lit it and the
// sunset in the almanac. A wick in a watch crystal for the book, hooded
// with foil so it shows nothing in the window. Built in the storey's frame.
import { add, ball, box, group, line, pole } from '../render.js';
import { scope } from '../peephole.js';
import { cell, egg, flame, paper, pen, pi, pool, rows } from './kit-45-47.js';
import { at, every, visitor } from '../eggs/kit.js';

const okafor = pen('Okafor, lampman of the short lease, east side');
cell('watch47', 0.74, (c, w) => {
  rows(c, ['LAMP 2 EAST · OUTSIDE 47'], 12, 22, 'bold #px Georgia', 12);
  rows(c, ['date      sunset    lit by cell'], 12, 42, 'italic #px Georgia', 12);
  c.fillRect(10, 50, w - 20, 1.2);
  const lines = [
    'Oct 24    6.07    6.22',
    'Oct 25    6.05    6.20',
    'Oct 26    6.04    6.19',
    'Oct 27    6.03    6.18   Hogan',
    'Oct 28    6.01    5.49   rain',
    'Oct 29    6.00',
    '',
    'Cell slow by 2 min since the 20th.',
    'Glass wants cleaning Sat.  Okafor',
  ];
  lines.forEach((t, k) => okafor(c, t, 12, 76 + k * 21, 15, w - 20));
});

// (x, top, z): the desk's street-side corner; the lantern in world metres.
export function watch47(x, top, z, lantern = [10.26, 4.18, 6]) {
  group(x, top, z, 0, () => {
    // The spool seat and the lens on its stand, aimed down at the curb.
    pole(-0.02, 0.009, 0.0, 0.007, 0.018, 0xe8dcc0, 'wood');
    pole(-0.02, 0.0185, 0.0, 0.0095, 0.0015, 0xc8b490, 'wood');
    pole(-0.02, 0.0005, 0.0, 0.0095, 0.0015, 0xc8b490, 'wood');
    pole(0.0, 0.012, 0.0119, 0.0022, 0.024, 0xd8a040, 'wood');
    vessel(0, 0.034, 0.008, 0.012, 0.006, 0xc8c4b0, 'sleeve', 'metal', 'white', 1.2);
    add('pole', 0.0, 0.035, 0.0108, 0.019, 0.0058, 0.019, 0xd8e8f0, 'white', 1.2, 0, 0, 'glass');
    // The book, open, and its pencil.
    paper('watch47', -0.05, 0.0006, 0.006, 0.05, 0xf0e6cc, 0, -pi / 2);
    line(-0.076, 0.001, -0.01, -0.066, 0.001, 0.02, 0.0008, 0x2a2a2a);
    // The lamp, hooded on the window side.
    box(-0.075, 0.0025, 0.03, 0.016, 0.005, 0.016, 0x1a1a1a);
    pole(-0.075, 0.007, 0.03, 0.0065, 0.003, 0xd0d8d8, 'white', 'glass');
    flame(-0.075, 0.0105, 0.03, 0.0012);
    box(-0.075, 0.014, 0.0385, 0.018, 0.022, 0.0012, 0xb8b8b4, 'white', 0, 0, 0, 'metal');
    pool(-0.06, 0, 0.012, 0.12, 0.1, 0x7a4c1c);
    ball(-0.02, 0.0205, 0, 0.012, 0.002, 0.012, 0x6a4a3a);
  });
  scope(x, top + 0.034, z + 0.008, {
    title: ['Look through the lampmen’s glass', 'Step back'],
    kind: 'lens',
    world: lantern,
    fov: 9,
    box: [0.03, 0.03, 0.03],
    reach: 1.2,
    id: '47-3-watch',
    ready: () => visitor.h < 0.1,
  });
  // The glass puts the eye where the lens is: that is when it was used.
  const [ex, ey, ez] = at(x, top + 0.034, z + 0.008);
  let told = false;
  every((v) => {
    if (told || Math.hypot(v.x - ex, v.eye - ey, v.z - ez) > 0.02) return;
    told = true;
    egg(
      '47-3-watch',
      'Lamp 2 east',
      'You looked through the lampmen’s glass on the desk at 47 at the lantern on the curb.',
    );
  });
}
