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
    ball(-0.45, 0.435, 0.01, 0.42, 0.05, 0.3, 0x7a4b3a, 'velvet');
    ball(-0.45, 0.452, 0.0, 0.26, 0.03, 0.2, 0x6e4234, 'velvet');
    // The shoebox, its lid under it, prints in two piles and one held
    // down by a stone.
    box(0.35, 0.475, 0, 0.32, 0.11, 0.19, 0xe9e2d0, 'white');
    box(0.35, 0.47, 0.0, 0.3, 0.1, 0.17, 0x5a4e44, 'white');
    box(0.35, 0.423, 0.0, 0.34, 0.006, 0.21, 0xd9cfbd, 'white', 0.05);
    const g = variation(45909);
    for (let k = 0; k < 9; k++)
      plane(0.7 + (k % 2) * 0.12 + g(-0.01, 0.01), 0.4215 + k * 0.0009, g(-0.03, 0.03), 0.09, 0.12, [0x8b8073, 0xa59a8a, 0x6f665d, 0xc0b4a0][k % 4], 'white', g(-0.2, 0.2), -pi / 2);
    ball(0.78, 0.43, 0.02, 0.05, 0.025, 0.04, 0x6f6a62, 'stone');
    // The mug.
    add('cap', 0.05, 0.46, 0.05, 0.08, 0.1, 0.08, 0x2f5c9e, 'white', pi, 0, 0, 'porcelain');
    pole(0.05, 0.505, 0.05, 0.065, 0.002, 0x8a6a3a, 'white');
    ring(0.095, 0.46, 0.05, 0.022, 0.0055, 0x2f5c9e, 0, 0, 'porcelain');
  });
}
