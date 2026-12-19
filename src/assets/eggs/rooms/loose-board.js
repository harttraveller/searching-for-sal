import { add, ball, box, group } from '../../../render.js';
import { swing } from '../../../works.js';
import { egg } from '../../../eggs/kit.js';

// 45, second floor, Lou Byrne's: the flat he grew up in. One short board
// by the window is loose, a nail gone and its end worn darker by a thumb.
// Lift it and in the joist bay is what a boy put there: marbles, the
// steelie among them, a jackknife, a tin soldier. In the flat's frame.
export function looseBoard(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    const oak = 0x8a6440,
      L = 0.62,
      W = 0.095;
    // The bay under it: dark, and what is in it.
    box(0, 0.0012, 0, L - 0.01, 0.001, W - 0.01, 0x17110c, 'white', 0, 0, 0, 'lit');
    const glass = [0x3d7fb8, 0xd8a531, 0x9b2f2a, 0x3f8a57, 0xc9ccd0];
    glass.forEach((c, k) => ball(-0.2 + k * 0.045, 0.006, -0.02 + 0.03 * Math.sin(k * 2.1), 0.016, 0.009, 0.016, c, 'white', k === 4 ? 'alloy' : 'glass'));
    box(0.12, 0.0035, 0.012, 0.085, 0.005, 0.018, 0x5a4636, 'white', 0, 0.3, 0, 'lit');
    box(0.12, 0.0042, 0.012, 0.03, 0.002, 0.012, 0xbfc2c4, 'white', 0, 0.3, 0, 'alloy');
    box(0.22, 0.006, -0.018, 0.012, 0.009, 0.006, 0x4a5a3a, 'white', 0, 1.1, 0, 'metal');
    swing(
      -L / 2,
      0.0125,
      0,
      -0.55,
      {
        axis: 'z',
        title: ['Lift the loose board', 'Put the board back'],
        sound: 'lid',
        kind: 'thing',
        time: 0.5,
        reach: 1.9,
        then: (open) =>
          open && egg('loose-board', 'Under the board', 'Lifted the loose floorboard in Lou Byrne’s flat at 45 Hudson and found what a boy kept under it.'),
      },
      () => {
        box(0, 0.007, 0, L, 0.011, W, oak, 'wood');
        // The worn end and the empty nail hole.
        box(L / 2 - 0.04, 0.0127, 0, 0.07, 0.0005, W - 0.012, 0x5b3e26, 'white', 0, 0, 0, 'lit');
        add('pole', L / 2 - 0.02, 0.0128, 0.03, 0.004, 0.0004, 0.004, 0x0c0a08, 'white');
      },
    );
  });
}
