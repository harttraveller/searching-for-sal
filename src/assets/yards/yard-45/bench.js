import { loft } from '../../profiles.js';
import { eased } from '../../../edges.js';
import { canvas } from '../../../render.js';
import { label } from '../../../props.js';
import { add, box, ball, pole, plane, ring, group, solid, pi } from '../../../render.js';
import { variation } from '../../../street-trees.js';

// A scaffold board on two blocks against the house: where the grown-ups
// sit to watch the sandbox. Sun has left a shoebox of prints out on it,
// sorting for the model of the old block, with a mug gone cold.
export function bench() {
  group(-2.05, 0, -11.38, 0, () => {
    for (const x of [-0.75, 0.75]) {
      box(x, 0.095, 0, 0.2, 0.19, 0.39, 0x8f8b84, 'stone');
      box(x, 0.285, 0, 0.2, 0.19, 0.39, 0x86827a, 'stone');
    }
    box(0, 0.4, 0, 1.9, 0.04, 0.24, 0x9a8466, 'wood', 0.01);
    for (const s of [-1, 1]) box(s * 0.93, 0.4, 0, 0.012, 0.042, 0.25, 0x6a6a6a, 'white', 0, 0, 0, 'metal');
    solid(0, 0.21, 0, 1.9, 0.42, 0.36);
    // A flattened cushion with the shape of whoever sat on it.
    eased(-0.45, 0.453, 0.002, 0.423, 0.067, 0.296, 0x8d4634, 0.05, 0, 0, 'lit', 'velvet', 0.47);
    for (const x of [-0.54, -0.36])
      for (const z of [-0.06, 0.06]) {
        pole(x, 0.487, z, 0.011, 0.003, 0x682f25);
        pole(x, 0.49, z, 0.007, 0.004, 0xe3a876);
      }
    // Turned-down lid, folded sides, a label and a row of loose prints.
    group(0.35, 0.421, 0, 0, () => {
      box(0, 0.003, 0, 0.34, 0.006, 0.21, 0xc4ad8a, 'white', 0.05);
      box(0, 0.01, 0, 0.32, 0.008, 0.19, 0x998165);
      for (const s of [-1, 1]) {
        box(s * 0.158, 0.061, 0, 0.004, 0.106, 0.19, 0xd7caac);
        box(0, 0.061, s * 0.093, 0.312, 0.106, 0.004, 0xe8dfc9);
        box(0, 0.101, s * 0.095, 0.312, 0.005, 0.001, 0x9a422b);
      }
      plane(
        -0.073,
        0.055,
        0.096,
        0.125,
        0.053,
        0xffffff,
        label('sunPrints', 'HUDSON ST. | 1949', '#fff3d5', '#514332', 'Georgia', 2.4),
      );
      for (let j = 0; j < 12; j++)
        box(
          j * 0.019 - 0.11,
          0.063,
          0,
          0.002,
          0.107,
          0.138,
          j % 2 ? 0xaf9479 : 0xfff3d5,
          'white',
          0,
          0,
          -0.23 + j * 0.02,
        );
    });
    for (let i = 0; i < 3; i++)
      canvas('yardPrint' + i, 108, 144, (c, w, h) => {
        c.fillStyle = '#fff6dc';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#c3b59e';
        c.fillRect(6, 6, 96, 119);
        for (let j = 0; j < 4; j++) {
          const top = 20 + ((j * 23 + i * 17) % 50);
          c.fillStyle = ['#786451', '#594a43', '#695a53'][(i + j) % 3];
          c.fillRect(6 + j * 24, top, 24, 125 - top);
          c.fillStyle = '#382d27';
          c.fillRect(6 + j * 24, top, 24, 3);
          for (let y = top + 7; y < 117; y += 14)
            for (let a = 0; a < 2; a++) {
              c.fillStyle = (a + y) % 3 ? '#d5bea0' : '#362b22';
              c.fillRect(10 + j * 24 + a * 10, y, 5, 8);
            }
        }
        c.fillStyle = '#4d4238';
        c.font = '10px Georgia';
        c.fillText('NYC   /   194' + (i + 7), 13, 137);
      });
    const g = variation(45909);
    for (let k = 0; k < 9; k++)
      plane(
        0.66 + (k % 2) * 0.13 + g(-0.012, 0.012),
        0.421 + k * 0.00065,
        g(-0.026, 0.026),
        0.09,
        0.12,
        0xffffff,
        'yardPrint' + (k % 3),
        g(-0.3, 0.3),
        -pi / 2,
      );
    ball(0.78, 0.438, 0.02, 0.05, 0.025, 0.04, 0x6f6a62, 'stone');
    const mug = loft('yardCoffee', [
      [0, 0],
      [0, 0.031],
      [0.006, 0.036],
      [0.097, 0.041],
      [0.101, 0.04],
      [0.101, 0.037],
      [0.007, 0.032],
      [0.007, 0],
    ]);
    add(mug, 0.05, 0.42, 0.05, 1, 1, 1, 0x2f5c9e, 'white', 0, 0, 0, 'porcelain');
    pole(0.05, 0.499, 0.05, 0.036, 0.002, 0x59391b);
    ring(0.095, 0.47, 0.05, 0.022, 0.0055, 0x2f5c9e, 0, 0, 'porcelain');
  });
}
