// 49 Hudson, fourth floor, Hal's studio (the door is shut; at seven
// centimetres one goes under it): under his corkboard, against the
// skirting, the keeper of the Slate keeps a cutting file. Hal's spoiled
// galleys of the Village Gazette go in his basket; the short lease cut the
// lost-and-found column out of them, by leave, and file each notice
// against the number of the thing in their own register. The file is
// three matchboxes glued into a chest; the top drawer pulls out on a loop
// of thread. Two papers that are true together: register 84/31, the
// St. Christopher, "owner known, kept", and the 1984 classified on Hal's
// desk upstairs of it.
import { ball, box, group, pi, plane } from '../render.js';
import { slide } from '../works.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { found, lamp, mouth, note, pool, printed, slip, wash, worn } from './kit-49-51.js';

note(
  'p49index',
  'marsh slate keeper',
  'GAZETTE, lost & found|cut from Mr Hal’s spoils, by leave|84/31 St Christopher, silver|  Gaz. 17 Oct 84 · owner known · kept|19/22 bell, brass, on its wire|  Gaz. 4 Sep 19 · no claim|26/207 cup, gold band · none yet|26/211 silk, navy, 18 in. · none yet|A. Marsh',
  0.68,
  20,
);
printed('p49lost84', '*LOST|Hudson at Perry, Mon. Oct. 15.|Silver St. Christopher medal,|fell through the curb grate.|Reward. Call the Gazette,|(212) 555-0190.', 0.9, 19, 'Times New Roman', 'normal');
printed('p49box', '*SAFETY MATCHES|STRIKE ON BOX|DIAMOND', 1.6, 26, 'Arial', 'bold');
// Under Hal's corkboard: the party wall's face at u -4.785.
export const fileAt = [-4.715, -3.86];

export function clippings() {
  const [x, z] = fileAt;
  const blue = 0x2c4a7a;
  // The chest: three boxes, 5.3 by 3.6 by 1.4 cm, glued in a stack, end
  // on to the room.
  group(x, 0, z, pi / 2, () => {
    for (let k = 0; k < 3; k++) {
      const y = 0.007 + k * 0.0142;
      for (const side of [-1, 1]) {
        box(0, y + side * 0.00657, 0, 0.036, 0.00077, 0.053, 0xd8c690, 'white', 0, 0, 0, 'petal');
        box(side * 0.0176, y, 0, 0.0008, 0.0125, 0.053, 0xc8b480, 'white', 0, 0, 0, 'petal');
      }
      if (k < 2) {
        box(0, y, 0.026, 0.033, 0.011, 0.001, 0xe2d4b7, 'white', 0, 0, 0, 'petal');
        ball(0, y, 0.027, 0.0025, 0.0025, 0.0025, 0x943a25, 'white', 'petal');
      }
      plane(0.0181, y, 0, 0.051, 0.012, blue, 'white', pi / 2, 0, 0, 'petal');
      if (k === 0) slip('p49box', 0.01815, y, 0, 0.02, blue, pi / 2);
    }
    // The top drawer, out a little on its pull.
    slide(
      0,
      0,
      0,
      [0, 0, 0.026],
      { title: ['Pull the drawer', 'Push the drawer in'], sound: 'drawer', reach: 0.45, time: 0.5, kind: 'drawer' },
      () => {
        const y = 0.0355;
        box(0, y - 0.0055, 0, 0.033, 0.00077, 0.052, 0xb9a276, 'white', 0, 0, 0, 'petal');
        for (const side of [-1, 1]) box(side * 0.016, y, 0, 0.0007, 0.011, 0.052, 0xd4c093, 'white', 0, 0, 0, 'petal');
        box(0, y, 0.027, 0.034, 0.012, 0.0012, 0xf0e8d6, 'white', 0, 0, 0, 'petal');
        ball(0, y, 0.0285, 0.003, 0.003, 0.003, 0x9a2a24, 'white', 'petal');
        // The clippings stood on edge inside, the 1984 one at the front.
        for (let k = 0; k < 6; k++)
          plane(0, y + 0.0025, 0.022 - k * 0.0075, 0.031, 0.011, k ? 0xe2dccb : 0xd9cfa8, 'white', 0, 0, 0, 'petal');
      },
    );
  });
  // The index card, propped against the chest, and the 1984 notice laid out
  // on the boards to be read.
  slip('p49index', x + 0.002, 0.03, z + 0.05, 0.04, 0xf2ecdc, pi / 2 + 0.2, -0.06);
  slip('p49lost84', x + 0.06, 0.0007, z - 0.01, 0.03, 0xe6dfc8, 0.3, -pi / 2);
  lamp(-4.745, 0, z - 0.06);
  pool(-4.725, z - 0.04, 0.12);
  wash(-4.782, 0.05, z - 0.06, 0.07, undefined, pi / 2);
  mouth(-4.78, z - 0.19, 0.03, 0.028, pi / 2);
  worn(-4.715, z - 0.2, -4.715, z - 0.09);
  touch(
    x + 0.002,
    0.03,
    z + 0.05,
    0.018,
    0.35,
    'Read the index card',
    (audio, notify) => {
      audio.hand('paper');
      notify(
        'GAZETTE, lost and found, cut from Mr Hal’s spoils, by leave. 84/31 St Christopher, silver: Gaz. 17 Oct 84, owner known, kept. 19/22 bell, brass, on its wire: Gaz. 4 Sep 19, no claim. 26/207 cup, gold band: none yet. 26/211 silk, navy, 18 in.: none yet. A. Marsh',
        9000,
      );
    },
    () => lens.height < 0.1,
  );
  found(
    x + 0.04,
    0,
    z,
    0.2,
    0.071,
    'small-49-4-clippings',
    'The cutting file',
    'Found the matchbox chest under Hal’s corkboard where the keeper of the Slate files the Gazette’s lost-and-found notices against her register.',
  );
}
