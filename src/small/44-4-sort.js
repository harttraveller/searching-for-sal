import { loft } from '../assets/profiles.js';
// 44 Hudson, 4th floor (Ken Sato's studio): under the table, 7 cm.
// A sort of 36-point type lies on the rug under Ken's table, a chalk
// ring round it and a tag on a thread: the Slate's keeper has found it
// and entered it, and found property is not moved until it has been
// held. Turned up, its face is a lower-case e, reversed, with a nick out
// of the bowl. Ken's proof of Caslon 36 has one e cast wrong.
// Suite frame of floor 4. Ken's table is at (2.74, -3.66), 0.70 high.
import { add, box, group, line, pi, ring } from '../render.js';
import { swing } from '../works.js';
import { write } from '../handwriting.js';
import { cell, slip, tag, thread } from './kit-44-46.js';
import { egg } from '../eggs/kit.js';

cell('k44tag', 1.6, (c, w) =>
  write(c, '26/214  23 Oct|sort, e, 36 pt|44 – 4B, under table|Held.   A. Marsh', 10, 40, { who: 'a marsh keeper', px: 26, leading: 40, width: w - 12 }),
);
// The face of the sort as it would print, reversed, with the bowl broken.
cell('k44face', 0.44, (c, w, h) => {
  c.save();
  c.translate(w, 0);
  c.scale(-1, 1);
  c.font = '250px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('e', w / 2, h * 0.68);
  c.restore();
  c.clearRect(w * 0.5, h * 0.42, 22, 12);
});

export function sort44() {
  const x = 2.86,
    z = -3.52,
    f = 0.0042; // the top of the rug under Ken's table
  // The ring, chalked on the rug round where it lay.
  add(
    loft(
      'chalkRing',
      [
        [0, 1],
        [0, 0.94],
      ],
      64,
    ),
    x,
    f + 0.00017,
    z,
    0.032,
    1,
    0.032,
    0xe8e4d6,
    'white',
    0,
    0,
    0,
    'petal',
  );
  // The sort, type-high 23.3 mm along x, body 12.7 by 5.6 mm, lying on its
  // side, the face toward +x. Worked, it stands up on its feet.
  const L = 0.0233,
    B = 0.0127,
    S = 0.0056;
  swing(
    x - L / 2,
    f,
    z,
    pi / 2,
    {
      axis: 'z',
      title: ['Stand the sort up', 'Lay the sort down'],
      sound: 'metal',
      kind: 'thing',
      time: 0.6,
      reach: 1.4,
      then: (up) =>
        up && egg('44-4-sort', 'Cast wrong', 'Stood up the sort of type the short lease found under Ken Sato’s table.'),
    },
    () => {
      group(x, f + S / 2, z, 0, () => {
        box(0, 0, 0, L, S, B, 0x6e6e6a, 'white', 0, 0, 0, 'alloy');
        // The nick, the groove that tells a compositor which way is up.
        box(-0.002, -S / 2, B / 2 - 0.0025, L - 0.006, 0.0006, 0.0009, 0x3a3a38, 'white', 0, 0, 0, 'petal');
        box(-L / 2 + 0.0008, 0, 0, 0.0016, S + 0.0002, B + 0.0002, 0x5a5a56, 'white', 0, 0, 0, 'alloy');
        // The face, at the end, black with ink from Ken's last proof.
        group(L / 2 + 0.0005, 0, 0, pi / 2, () => tag('k44face', 0, 0, 0, S * 0.95, 0, 0, pi / 2));
      });
      thread(x, f + S + 0.0003, z - B / 2, x - 0.004, f + 0.0006, z - B / 2 - 0.012, 0xd8d0c0);
    },
  );
  // The tag, lying on the rug, and its knot.
  slip('k44tag', x - 0.006, f + 0.0006, z - B / 2 - 0.026, 0.026, 0xf0e8d4, 0.25, -pi / 2);
  // Ink dust and a paper shaving from the proof.
  line(x + 0.05, f + 0.0004, z + 0.02, x + 0.09, f + 0.0004, z + 0.031, 0.0006, 0xf2eee2, 'pole', 'white', 'petal');
  for (let k = 0; k < 5; k++)
    add(
      'pebble',
      x + 0.02 + 0.006 * k,
      f + 0.0003,
      z - 0.03 + 0.004 * (k % 2),
      0.0012,
      0.0004,
      0.001,
      0x2a2826,
      'white',
      0,
      k,
      0,
      'petal',
    );
}
