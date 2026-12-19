import { eased } from '../../../edges.js';
import { add, box, ball, pole, line, ring, group, pi } from '../../../render.js';
import { slide } from '../../../works.js';
import { paperOnWall as sign } from '../../../printshop.js';
import { paint, running, smooth } from '../../../toys/kit.js';

export function till() {
  const brass = paint.brass,
    dark = 0x3a2c1c;
  // The base, its drawer and the body over it.
  box(0, 0.006, 0, 0.42, 0.012, 0.36, dark, 'wood');
  for (const s of [-1, 1]) box(s * 0.2, 0.06, 0, 0.02, 0.1, 0.36, brass, 'white', 0, 0, 0, 'metal');
  box(0, 0.06, -0.17, 0.4, 0.1, 0.02, brass, 'white', 0, 0, 0, 'metal');
  box(0, 0.112, 0, 0.42, 0.012, 0.36, brass, 'white', 0, 0, 0, 'metal');
  const drawer = slide(
    0,
    0,
    0,
    [0, 0, 0.2],
    {
      title: ['Ring up the till', 'Shut the drawer'],
      kind: 'till',
      time: 0.35,
      reach: 1.7,
      then(open, audio) {
        if (open) audio.toy?.('till');
      },
    },
    () => {
      box(0, 0.06, 0.162, 0.37, 0.09, 0.03, brass, 'white', 0, 0, 0, 'metal');
      ball(0, 0.06, 0.18, 0.03, 0.02, 0.012, 0xe7c77a, 'white', 'metal');
      box(0, 0.02, 0.02, 0.36, 0.01, 0.3, 0x4a3420, 'wood');
      for (let k = 0; k < 5; k++) box(-0.15 + k * 0.075, 0.035, -0.02, 0.066, 0.02, 0.12, 0x2b2016, 'wood');
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 4; j++)
          add(
            'pole',
            -0.15 + k * 0.075,
            0.03 + 0.003 * j,
            -0.04 + 0.01 * (j % 2),
            0.02 + 0.003 * k,
            0.003,
            0.02 + 0.003 * k,
            k < 2 ? 0xc8c0b0 : 0xc79a46,
            'white',
            0,
            0,
            0,
            'metal',
          );
      for (let k = 0; k < 3; k++) box(-0.1 + k * 0.1, 0.034, 0.08, 0.066, 0.006, 0.15, 0x6f8a5e);
    },
  );
  // The body, with three rows of keys on its sloping front.
  group(0, 0.118, -0.02, 0, () => {
    eased(0, 0.108, -0.013, 0.36, 0.22, 0.246, 0x762819, 0, 0, 0, 'lit', 'white', 0.14);
    eased(0, 0.217, -0.01, 0.373, 0.023, 0.268, brass);
    eased(0, 0.107, 0.12, 0.34, 0.186, 0.046, dark, 0, 0.24);
    for (const s of [-1, 1]) {
      ball(s * 0.18, 0.225, 0.13, 0.03, 0.03, 0.03, 0xe0b45c, 'white', 'metal');
      ball(s * 0.18, 0.225, -0.13, 0.03, 0.03, 0.03, 0xe0b45c, 'white', 'metal');
      for (let k = 0; k < 6; k++) ring(s * 0.181, 0.03 + 0.033 * k, 0, 0.03, 0.004, 0x9a7330, 0, pi / 2, 'metal');
    }
    box(0, 0.2, 0.136, 0.34, 0.03, 0.014, 0x9a7330, 'white', 0, 0, 0, 'metal');
    for (let row = 0; row < 3; row++)
      for (let k = 0; k < 7; k++) {
        const x = -0.135 + k * 0.045,
          y = 0.05 + row * 0.045,
          z = 0.177 - row * 0.012;
        line(x, y, z - 0.055, x, y + 0.012, z + 0.006, 0.0035, 0x5d4a2a);
        group(
          x,
          y + 0.014,
          z + 0.008,
          0,
          () => {
            add('round', 0, 0, 0, 0.037, 0.01, 0.037, brass, 'white', pi / 2, 0, 0, 'metal');
            add('round', 0, 0, 0.005, 0.031, 0.003, 0.031, 0xffedc1, 'white', pi / 2);
            const value = String([1, 5, 10, 15, 20, 25, 50][k]) + ['¢', '', '0'][row];
            sign('toyButton' + row + '_' + k, value, 0, 0, 0.007, 0.024, 0.015, '#ffedc1', '#361f11', 'Georgia');
          },
          1,
          -0.45,
        );
      }
    // The window on top, with the sale flags behind its glass.
    box(0, 0.255, 0, 0.3, 0.07, 0.12, brass, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) box(0, 0.255, 0.062 * s, 0.24, 0.045, 0.004, 0x1c1a18);
    sign('toyZeroBack', '0  0  .  0  0', 0, 0.255, -0.0643, 0.18, 0.038, '#201917', '#f8df96', 'Georgia', pi);
    add('cap', 0, 0.305, 0, 0.08, 0.04, 0.08, 0xe0b45c, 'white', 0, 0, 0, 'metal');
    // The crank on the right.
    line(0.19, 0.1, 0, 0.23, 0.1, 0, 0.008, brass, 'pole', 'white', 'metal');
    line(0.23, 0.1, 0, 0.23, 0.02, 0.04, 0.006, brass, 'pole', 'white', 'metal');
    ball(0.23, 0.02, 0.05, 0.022, 0.034, 0.022, 0x2a1810);
  });
  sign('toyZero', '0  0  .  0  0', 0, 0.373, 0.0443, 0.18, 0.038, '#201917', '#f8df96', 'Georgia');
  // The flag rises with the drawer.
  running(
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, 0.045 * smooth(drawer.state.s), 0);
      return false;
    },
    () => {
      sign('toyTillFlag', '$ 12.95', 0, 0.328, 0.045, 0.15, 0.04, '#f4ead0', '#7a1c14', 'Georgia');
      sign('toyTillFlagBack', '$ 12.95', 0, 0.328, -0.081, 0.15, 0.04, '#f4ead0', '#7a1c14', 'Georgia', pi);
    },
    4,
  );
  sign(
    'toyTillMaker',
    'KESTREL REGISTER CO.   •   TRENTON',
    0,
    0.03,
    0.182,
    0.3,
    0.018,
    '#d9b25e',
    '#3a2810',
    'Georgia',
  );
}
