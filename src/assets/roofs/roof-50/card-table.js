import { capBody } from '../../../ground/finds.js';
import { loft } from '../../profiles.js';
import { add, ball, box, group, line, plane, pole, solid, pi } from '../../../render.js';
import { slip } from '../../../roofs/kit.js';

export function cardTable() {
  // A folding card table behind the chimney, the board set up mid-game.
  const x = -2.2,
    z = -4.4;
  group(x, 0, z, 0.15, () => {
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        line(u * 0.36, 0, v * 0.36, u * 0.34, 0.7, v * 0.34, 0.012, 0x2b2a28, 'pole', 'white', 'metal');
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        line(u * 0.347, 0.455, v * 0.347, u * 0.154, 0.703, v * 0.34, 0.007, 0x5a5a57, 'pole', 'white', 'metal');
        box(u * 0.36, 0.015, v * 0.36, 0.033, 0.03, 0.033, 0x202024);
      }
    box(0, 0.715, 0, 0.8, 0.025, 0.8, 0x3c5a48, 'wood');
    solid(0, 0.36, 0, 0.8, 0.72, 0.8);
    // The board and the men, set from the cards.
    plane(0, 0.729, 0, 0.36, 0.36, 0xffffff, 'checker', 0, -pi / 2, 0, 'label');
    const men = [
      [-3, 3, 0],
      [2, 3, 0],
      [-1, 2, 1],
      [1, 1, 1],
      [3, -2, 1],
      [0, -1, 0],
      [-2, -3, 1],
      [2, -3, 0],
      [-3, 0, 1],
      [1, 2, 0],
    ];
    for (const [u, v, black] of men) {
      const cx = (u + 0.5) * 0.045 - 0.0,
        cz = (v - 0.5) * 0.045;
      const pawn = loft(
        'pawnPostal',
        [
          [0, 0],
          [0, 13],
          [2, 13],
          [4, 11],
          [5, 12],
          [7, 9],
          [9, 7],
          [17, 4],
          [20, 7],
          [22, 7],
          [23, 5],
          [26, 7],
          [31, 7],
          [35, 3],
          [36, 0],
        ],
        16,
      );
      add(pawn, cx, 0.729, cz, 0.001, 0.001, 0.001, black ? 0x211b18 : 0xdad2bc, 'wood');
    }
    // A ginger ale cap for the white knight.
    capBody(-0.25 * 0.18, 0.729, 0.3 * 0.18, 0x2e7d3c);
    // Manny's card under a stone.
    slip('w50card', 0.26, 0.729, 0.2, 0.15, 0xf0e6cc, -0.4, -pi / 2);
    ball(0.28, 0.745, 0.22, 0.05, 0.035, 0.04, 0x8a837a, 'stone');
    // Two folding chairs pushed in.
    for (const s of [-1, 1])
      group(0, 0, s * 0.62, s > 0 ? pi : 0, () => {
        for (const u of [-1, 1]) {
          line(u * 0.18, 0, -0.18, u * 0.18, 0.86, 0.2, 0.01, 0x2b2a28, 'pole', 'white', 'metal');
          line(u * 0.18, 0, 0.2, u * 0.18, 0.44, -0.05, 0.01, 0x2b2a28, 'pole', 'white', 'metal');
        }
        box(0, 0.45, 0.0, 0.38, 0.02, 0.36, 0x7a3b2c, 'wood');
        box(0, 0.78, 0.17, 0.38, 0.14, 0.02, 0x7a3b2c, 'wood', 0, -0.2);
        solid(0, 0.4, 0, 0.4, 0.8, 0.4);
      });
  });
}
