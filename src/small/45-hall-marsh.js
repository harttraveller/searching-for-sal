// 45, the stair hall on the second floor: A. Marsh keeps the short lease's
// lost property here, at 7 cm, in a cigar box turned on its side against
// the skirting of the flats' wall, the lid let down in front of it as a
// porch. What turns up in a stair hall: a shirt button, a sequin, the key
// of a bicycle lock, one earring, a lens out of a pair of reading glasses,
// a stamp off a letter. Each lies on its shelf with a tag tied to it, and
// the book is on the back of the box, in Marsh's careful print. A bulb
// hangs from the top: after dark the open box is a lit room at the foot of
// the wall, and its light lies out across the boards.
// Built in the hall's frame at (x, z), the wall behind local -z.
import { add, ball, box, group, line, plane, pole } from '../render.js';
import { cell, flame, found, ink, nail, paper, pi, pool, region, rows, thread } from './kit-45-47.js';

cell('marsh45', 0.78, (c, w) => {
  rows(c, ['LOST PROPERTY'], w / 2, 24, 'bold #px Georgia', 15, 1, 'center');
  rows(c, ['S.L.T.A. — 45 Hudson, 2nd fl.'], w / 2, 42, 'italic #px Georgia', 10, 1, 'center');
  c.fillRect(14, 50, w - 28, 1.2);
  rows(
    c,
    [
      'Sep 30   button, brown, 4 holes   stair',
      'Oct 4    sequin, plum             mat',
      'Oct 11   lens, reading, +2        rail',
      'Oct 19   key, Kryptonite 0426     door',
      'Oct 27   earring, hook, jet       hall',
      'Oct 28   stamp, 68¢, used         mail',
    ],
    14,
    72,
    '#px Courier New',
    9.5,
    1.55,
  );
  rows(c, ['Claimed: nothing yet.'], 14, 176, 'italic #px Georgia', 10, 1);
  rows(c, ['A. MARSH, keeper'], w - 14, 200, 'bold #px Georgia', 10.5, 1, 'right');
});
cell('palina45', 1.7, (c, w, h) => {
  c.fillRect(6, 6, w - 12, 2);
  c.fillRect(6, h - 8, w - 12, 2);
  rows(c, ['LA PALINA'], w / 2, h * 0.46, 'bold #px Georgia', 30, 1, 'center');
  rows(c, ['FINE CIGARS · 50 · PERFECTOS'], w / 2, h * 0.66, '#px Georgia', 11, 1, 'center');
  rows(c, ['Congress Cigar Co.'], w / 2, h * 0.82, 'italic #px Georgia', 9, 1, 'center');
});

const cedar = 0xa8683e,
  pale = 0xc89a6a,
  tag = 0xe8dcc0;

export function marsh45(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    // The box: 22 by 13 cm, 10 high on its side, its back 2.5 cm off the
    // wall where the skirting stands. Cedar 4 mm thick: the top is a roof
    // over a 7 cm head, the sides and back are walls, the floor a step.
    const z0 = 0.025,
      D = 0.13,
      W = 0.22,
      H = 0.1,
      t = 0.004;
    box(0, t / 2, z0 + D / 2, W, t, D, cedar, 'wood');
    box(0, H - t / 2, z0 + D / 2, W, t, D, cedar, 'wood');
    for (const s of [-1, 1]) box((s * (W - t)) / 2, H / 2, z0 + D / 2, t, H - 2 * t, D, cedar, 'wood');
    for (const side of [-1, 1]) {
      box((side * (W - t)) / 2, H / 2, z0 + D + 0.00006, t, H - 2 * t, 0.00012, 0x875132);
      for (let k = 1; k <= 3; k++)
        box((side * (W - t)) / 2, (k * H) / 4, z0 + D + 0.00015, t * 0.84, 0.00023, 0.00014, 0x724325);
    }
    box(0, H / 2, z0 + t / 2, W - 2 * t, H - 2 * t, t, pale, 'wood');
    // The paper hinge, and the lid let down in front, its label up.
    box(0, 0.0012, z0 + D + 0.002, W - 0.01, 0.0016, 0.004, 0xd8ccae);
    box(0, 0.0015, z0 + D + 0.068, W, 0.003, 0.13, cedar, 'wood');
    plane(0, 0.0032, z0 + D + 0.068, 0.2, 0.118, 0xe6d6b0, 'white', 0, -pi / 2);
    ink('palina45', 0, 0.0036, z0 + D + 0.068, 0.17, 0, -pi / 2);
    // The book on the back wall, held by a nail.
    paper('marsh45', 0.045, 0.052, z0 + t + 0.0008, 0.06, 0xf0e8d4);
    nail([0.045, 0.087, z0 + t + 0.003], [0.045, 0.087, z0 - 0.004]);
    // Shelves of matchbox drawers on the left, three high, two wide.
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 2; k++) {
        const bx = -0.085 + k * 0.038,
          by = t + 0.008 + r * 0.0162,
          bz = z0 + t + 0.03;
        box(bx, by, bz, 0.036, 0.015, 0.055, 0x3a4a6a);
        box(bx, by, bz + 0.0277, 0.034, 0.0135, 0.0008, 0xe0d4b4);
        add('pole', bx, by, bz + 0.0285, 0.0032, 0.0016, 0.0032, 0x8a7a5a, 'white', pi / 2, 0, 0, 'alloy');
      }
    // On the top drawers and the floor, the found things, each with a tag.
    const tagged = (px, py, pz, tz) => {
      thread([px, py, pz], [px + 0.006, py, tz], 0xd8ccb0, 0.0003);
      box(px + 0.008, py + 0.0005, tz, 0.008, 0.0005, 0.005, tag);
    };
    // A brown shirt button, four holes.
    pole(-0.085, 0.0533, z0 + 0.04, 0.0055, 0.0018, 0x5a3a24);
    tagged(-0.085, 0.0538, z0 + 0.04, z0 + 0.05);
    // The plum sequin.
    pole(-0.047, 0.0526, z0 + 0.038, 0.0035, 0.0004, 0x8a2a5a, 'white', 'metal');
    tagged(-0.047, 0.053, z0 + 0.038, z0 + 0.048);
    // The lens, out of its frame, leant against the back.
    add('pole', 0.0, 0.0175, z0 + t + 0.007, 0.034, 0.002, 0.034, 0xd8e4e4, 'white', pi / 2 - 0.3, 0, 0, 'glass');
    tagged(0.0, 0.004, z0 + 0.02, z0 + 0.03);
    // The lock key, and its flat orange head.
    box(0.03, 0.0055, z0 + 0.07, 0.003, 0.0016, 0.026, 0xb8b4aa, 'white', 0.3, 0, 0, 'metal');
    box(0.026, 0.0058, z0 + 0.054, 0.012, 0.0024, 0.012, 0xd86a1a, 'white', 0.3);
    tagged(0.034, 0.0055, z0 + 0.08, z0 + 0.09);
    // One jet earring on its hook.
    ball(0.075, 0.0075, z0 + 0.06, 0.006, 0.007, 0.006, 0x101012);
    line(0.075, 0.011, z0 + 0.06, 0.078, 0.016, z0 + 0.064, 0.0004, 0xc8b878, 'pole', 'white', 'alloy');
    tagged(0.075, 0.0055, z0 + 0.068, z0 + 0.078);
    // The stamp, the flag.
    plane(0.06, 0.0046, z0 + 0.1, 0.022, 0.025, 0x6a8ab8, 'white', 0.2, -pi / 2);
    tagged(0.06, 0.005, z0 + 0.113, z0 + 0.12);
    // A bulb on a pair of wires through the roof, and its light.
    line(-0.02, H - t, z0 + 0.07, -0.02, H - 0.016, z0 + 0.07, 0.0004, 0x3a2a1a);
    flame(-0.02, H - 0.02, z0 + 0.07, 0.0028, 0xffd08a);
    pool(-0.01, t, z0 + 0.065, 0.2, 0.12, 0x6a4418);
    pool(0, 0.003, z0 + D + 0.09, 0.26, 0.2, 0x4a3010);
    found(
      region([-W / 2, z0 + D], [W / 2, z0 + D + 0.14], [0.07], 0.05),
      '45-hall-marsh',
      'Lost property',
      'Stood on the lid of A. Marsh’s lost-property box and looked in: six things in a month, none claimed.',
    );
  });
}
