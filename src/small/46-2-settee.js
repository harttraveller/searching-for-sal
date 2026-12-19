import { button } from '../ground/finds.js';
import { loft } from '../assets/profiles.js';
// 46 Hudson, 2nd floor (Iris Mora): under the settee, 7 cm.
// What falls down the back of a settee is lost property, and the short
// lease keeps lost property. The Slate's keeper has been under Iris's
// settee on her round: everything that came through the cushions since
// spring is laid out in a row on the rug and entered, by a lamp hung
// from the frame. The last entry is a card from a Fifth Avenue pack,
// face down. Eva's note on the tea table says Iris's father cheats.
// Flat frame of floor 2. The settee stands at (3.26, -1.06), turned to
// the room, scaled 0.81: 7.8 cm clear under its seat.
import { add, ball, box, group, line, pi, plane, pole, ring } from '../render.js';
import { swing } from '../works.js';
import { hand, write } from '../handwriting.js';
import { cell, tag, slip, lamp, spill, thread, found } from './kit-44-46.js';
import { egg } from '../eggs/kit.js';

cell('i46list', 0.95, (c, w) =>
  write(
    c,
    '46 – 2F, under the settee|Tue 27 Oct|26/219  dime, 1987|26/220  hair grip|26/221  button, horn|26/222  pencil, 2B, 3 in.|26/223  card, Fifth Ave.|Held.   A. Marsh',
    10,
    28,
    { who: 'a marsh keeper', px: 21, leading: 28, width: w - 14 },
  ),
);
// The back of the pack, as the playing-card company printed it.
cell('i46back', 0.72, (c, w, h) => {
  c.lineWidth = 3;
  c.strokeRect(8, 8, w - 16, h - 16);
  c.lineWidth = 1.2;
  for (let k = -20; k < 30; k++) {
    c.beginPath();
    c.moveTo(14 + k * 14, 14);
    c.lineTo(14 + k * 14 + (h - 28), h - 14);
    c.moveTo(14 + k * 14, h - 14);
    c.lineTo(14 + k * 14 + (h - 28), 14);
    c.stroke();
  }
  c.clearRect(w / 2 - 66, h / 2 - 30, 132, 60);
  c.strokeRect(w / 2 - 66, h / 2 - 30, 132, 60);
  c.font = 'bold 26px Georgia';
  c.textAlign = 'center';
  c.fillText('FIFTH AVE.', w / 2, h / 2 + 9);
});
cell('i46ace', 0.72, (c, w, h) => {
  c.font = 'bold 30px Georgia';
  c.fillText('A', 12, 36);
  c.save();
  c.translate(w - 12, h - 10);
  c.rotate(pi);
  c.fillText('A', 0, 26);
  c.restore();
  // The spade, large, with the maker's scroll in it.
  const sp = (x, y, s) => {
    c.beginPath();
    c.moveTo(x, y - s);
    c.bezierCurveTo(x + s * 1.1, y - s * 0.2, x + s * 0.9, y + s * 0.6, x + s * 0.1, y + s * 0.35);
    c.lineTo(x + s * 0.35, y + s * 0.9);
    c.lineTo(x - s * 0.35, y + s * 0.9);
    c.lineTo(x - s * 0.1, y + s * 0.35);
    c.bezierCurveTo(x - s * 0.9, y + s * 0.6, x - s * 1.1, y - s * 0.2, x, y - s);
    c.fill();
  };
  sp(w / 2, h / 2 - 8, 60);
  sp(22, 56, 10);
  c.font = hand('a marsh keeper', 15);
  c.fillText('26/223', w / 2 - 22, h - 26);
});

export function settee46() {
  // Everything stands on Iris's rug, whose top is 4 mm off the boards.
  group(0, 0.0042, 0, 0, settee);
}
function settee() {
  // Under the middle of the seat, nearer the front rail.
  const cx = 3.2,
    cz = -1.12;
  // The lamp, hung on a thread from the seat frame, and its light.
  lamp(cx + 0.05, 0.05, cz + 0.06, 0.0034, 0.026);
  spill(cx + 0.05, cz + 0.06, 0.22, 0.16, 0x5a3c1a);
  // The row: a strip of matchbook card on the rug as a tray.
  plane(cx - 0.09, 0.0012, cz - 0.02, 0.17, 0.035, 0xb8442a, 'white', 0.05, -pi / 2, 0, 'petal');
  // The dime, 1987.
  pole(cx - 0.155, 0.0021, cz - 0.02, 0.009, 0.0013, 0xb8bab8, 'white', 'alloy');
  ring(cx - 0.155, 0.0027, cz - 0.02, 0.0087, 0.0004, 0x9a9c9a, pi / 2, 0, 'alloy');
  // The hair grip, bronze, crimped.
  line(cx - 0.135, 0.0017, cz - 0.03, cx - 0.09, 0.0017, cz - 0.026, 0.0004, 0x5a4026, 'pole', 'white', 'alloy');
  for (let k = 0; k < 4; k++)
    line(
      cx - 0.135 + k * 0.011,
      0.0019,
      cz - 0.019,
      cx - 0.13 + k * 0.011,
      0.0019,
      cz - 0.019,
      0.0004,
      0x5a4026,
      'pole',
      'white',
      'alloy',
    );
  // The horn button, four holes.
  button(cx - 0.07, cz - 0.02, 0x4a3426, 0.0014);
  group(cx, 0.0048, cz - 0.022, 0, () => {
    add(
      loft(
        'venus2B',
        [
          [-38, 0],
          [-38, 3.5],
          [38, 3.5],
        ],
        6,
      ),
      0,
      0,
      0,
      0.001,
      0.001,
      0.001,
      0x2c5a3a,
      'white',
      0,
      0,
      -pi / 2,
    );
    add(
      loft(
        'cedarPoint',
        [
          [38, 3.5],
          [47, 0.92],
        ],
        6,
      ),
      0,
      0,
      0,
      0.001,
      0.001,
      0.001,
      0xd9b888,
      'white',
      0,
      0,
      -pi / 2,
    );
    add(
      loft(
        'leadPoint',
        [
          [47, 0.92],
          [50, 0.2],
          [50, 0],
        ],
        8,
      ),
      0,
      0,
      0,
      0.001,
      0.001,
      0.001,
      0x302e30,
      'white',
      0,
      0,
      -pi / 2,
    );
  });
  // Each thing has its tag on a thread.
  for (const [x, k] of [
    [-0.155, 0],
    [-0.112, 1],
    [-0.07, 2],
    [-0.01, 3],
  ]) {
    plane(cx + x, 0.0016, cz + 0.006, 0.006, 0.01, 0xece4d0, 'white', 0.1 * k, -pi / 2, 0, 'petal');
    thread(cx + x, 0.0018, cz + 0.001, cx + x + 0.002, 0.002, cz - 0.012, 0xc9bda4);
  }
  // The register, lying open at the head of the row.
  slip('i46list', cx - 0.11, 0.0016, cz + 0.05, 0.05, 0xece4d0, 0.04, -pi / 2);
  // The card, face down at the end, where she left it to be entered.
  swing(
    cx + 0.13,
    0.0016,
    cz - 0.01,
    -pi,
    {
      axis: 'z',
      title: ['Turn the card over', 'Turn the card back'],
      sound: 'paper',
      kind: 'thing',
      time: 0.7,
      reach: 1.4,
      then: (open) =>
        open &&
        egg('46-2-card', 'The spade ace', 'Turned over the card the short lease found under Iris Mora’s settee.'),
    },
    () => {
      group(cx + 0.13 + 0.032, 0.0016, cz - 0.01, 0, () => {
        plane(0, 0.0003, 0, 0.064, 0.089, 0xf2ecdc, 'white', 0, -pi / 2, 0, 'petal');
        tag('i46back', 0, 0.0006, 0, 0.061, 0, -pi / 2);
        tag('i46ace', 0, -0.0002, 0, 0.061, pi, pi / 2);
      });
    },
  );
  // Crumbs, and a curl of dust off the rug.
  for (let k = 0; k < 6; k++)
    add(
      'pebble',
      cx + 0.15 + 0.01 * Math.sin(k * 3),
      0.001,
      cz + 0.02 * Math.cos(k * 2),
      0.003,
      0.002,
      0.0025,
      0xc8a060,
      'white',
      0,
      k,
      0,
      'petal',
    );
  ball(cx - 0.25, 0.003, cz + 0.04, 0.02, 0.005, 0.014, 0x8a8478, 'white', 'petal');
  box(cx - 0.2, 0.0012, cz - 0.07, 0.03, 0.0012, 0.002, 0x2a2622, 'white', 0.6, 0, 0, 'petal');
  found(
    '46-2-settee',
    'Down the back',
    'Walked in under Iris Mora’s settee and found what the short lease had gathered there.',
    cx,
    0,
    cz,
    0.3,
  );
}
