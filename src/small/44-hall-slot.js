// 44 Hudson, the street lobby: the Association's letter slot, 7 cm.
// Carmody let the voids of No. 44 in 1888, and Stop 1 of the Pneumatic is
// under this house. At the foot of the party wall below the tenants'
// mailboxes is a brass flap no wider than a matchbox, a card pinned over
// it, and a line of light under it from the chute behind. Lift it and the
// draught comes up, warm, and far down something knocks.
// Building frame at the hall's ground floor (x = u, z = -depth).
import { box, plane, pi } from '../render.js';
import { swing } from '../works.js';
import { write } from '../handwriting.js';
import { cell, slip, spill } from './kit-44-46.js';
import { egg } from '../eggs/kit.js';

cell('h44slot', 1.2, (c, w) =>
  write(c, 'S.L.T.A.|Letters for the line,|to Stop 1 below.|3¢ to 10 grains.|Cleared 7 a.m. and 5 p.m.', 10, 36, { who: 'o pell sec', px: 23, leading: 34, width: w - 14 }),
);

export function slot44() {
  const x = -4.747, // the face of the lobby's wood skirting
    z = -1.98,
    y = 0.03;
  // The hole behind, the light at its sill.
  plane(x + 0.0006, y - 0.002, z, 0.038, 0.017, 0x060504, 'white', pi / 2, 0, 0, 'petal');
  spill(x + 0.012, z, 0.024, 0.07, 0x4a3016);
  plane(x + 0.0012, y - 0.0102, z, 0.034, 0.0018, 0xffc870, 'white', pi / 2, 0, 0, 'warmpool');
  // The plate round it, screwed to the board.
  for (const [a, b, w, h] of [
    [0, 0.0105, 0.048, 0.004],
    [0, -0.0125, 0.048, 0.003],
    [0.022, 0, 0.004, 0.024],
    [-0.022, 0, 0.004, 0.024],
  ])
    box(x + 0.001, y + b, z + a, 0.002, h, w, 0xb08a46, 'white', 0, 0, 0, 'alloy');
  for (const s of [-1, 1]) {
    box(x + 0.00135, y - 0.002, z + s * 0.0188, 0.0021, 0.018, 0.0013, 0x69401e, 'white', 0, 0, 0, 'alloy');
    box(x + 0.00135, y - 0.002 + s * 0.0087, z, 0.0021, 0.0014, 0.039, 0x704324, 'white', 0, 0, 0, 'alloy');
  }
  box(x + 0.0014, y - 0.009, z, 0.002, 0.0018, 0.036, 0x987234, 'white', 0, 0, 0, 'alloy');
  // The flap, hinged along its top edge.
  swing(
    x + 0.0025,
    y + 0.0085,
    z,
    1.0,
    {
      axis: 'z',
      title: ['Lift the flap', 'Let the flap fall'],
      sound: 'metal',
      kind: 'thing',
      time: 0.35,
      reach: 1.4,
      then: (open, audio, notify) => {
        if (!open) return;
        notify?.('A warm draught comes up the chute. Far below, something knocks twice.', 3200);
        egg(
          '44-hall-slot',
          'Stop 1',
          'Lifted the brass flap of the short lease’s letter slot in the lobby of 44 Hudson.',
        );
      },
    },
    () => {
      box(x + 0.0025, y - 0.0005, z, 0.0016, 0.018, 0.04, 0xc09a52, 'white', 0, 0, 0, 'alloy');
      box(x + 0.0038, y - 0.007, z, 0.0012, 0.0024, 0.012, 0x8a6a36, 'white', 0, 0, 0, 'alloy');
    },
  );
  // The card over it, on two pins.
  slip('h44slot', x + 0.0012, y + 0.05, z, 0.05, 0xe6dcc4, pi / 2);
}
