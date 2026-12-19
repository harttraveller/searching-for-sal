import { add, box, ball, pole, plane, line, group, solid, pi } from '../../../render.js';
import { hinge } from '../../../yards/yard-ground.js';

// The sandbox, with a lid against the cats.
export function sandbox() {
  group(-2.75, 0, -12.95, 0.08, () => {
    for (const s of [-1, 1]) {
      box(s * 0.6, 0.16, 0, 0.04, 0.32, 0.94, 0x8b6e4f, 'wood');
      box(0, 0.16, s * 0.45, 1.24, 0.32, 0.04, 0x8b6e4f, 'wood');
    }
    solid(0, 0.17, 0, 1.24, 0.34, 0.94);
    box(0, 0.2, 0, 1.16, 0.02, 0.86, 0xd8c39a, 'stone');
    // What was left in it: a castle with a paper flag, a tin bucket on its
    // side, a yellow digger with its bucket down, a soldier up to his waist.
    for (const [x, z, w] of [
      [-0.2, -0.1, 0.1],
      [-0.08, -0.1, 0.1],
      [-0.2, 0.04, 0.1],
      [-0.08, 0.04, 0.1],
    ])
      add('cap', x, 0.255, z, w, 0.09, w, 0xcdb68e, 'stone', pi);
    box(-0.14, 0.235, -0.03, 0.16, 0.05, 0.16, 0xcdb68e, 'stone');
    line(-0.14, 0.26, -0.03, -0.14, 0.325, -0.03, 0.003, 0xc9a76d, 'twig');
    plane(-0.115, 0.31, -0.03, 0.05, 0.03, 0xd23c2a, 'white');
    add('cap', 0.25, 0.25, 0.2, 0.12, 0.13, 0.12, 0x2f6fae, 'white', pi / 2, 0, 0.3, 'metal');
    group(0.3, 0.21, -0.2, 0.6, () => {
      box(0, 0.04, 0, 0.16, 0.06, 0.09, 0xe0b021, 'white');
      box(-0.02, 0.09, 0, 0.07, 0.05, 0.07, 0xe0b021, 'white');
      box(-0.02, 0.095, 0, 0.06, 0.035, 0.072, 0x2b3a44, 'white');
      line(0.05, 0.07, 0, 0.15, 0.03, 0, 0.012, 0xe0b021);
      box(0.16, 0.015, 0, 0.05, 0.03, 0.08, 0x777777, 'white', 0, 0, 0, 'metal');
      for (const s of [-1, 1])
        for (const x of [-0.05, 0.05]) add('pole', x, 0.02, s * 0.05, 0.04, 0.015, 0.04, 0x222222, 'white', pi / 2);
    });
    group(-0.35, 0.21, 0.22, 0, () => {
      box(0, 0.012, 0, 0.012, 0.024, 0.008, 0x2a5a2a, 'white');
      ball(0, 0.03, 0, 0.009, 0.01, 0.009, 0xd9b48a, 'white');
      add('cap', 0, 0.038, 0, 0.011, 0.006, 0.011, 0x2a5a2a, 'white');
    });
    line(0.05, 0.21, 0.25, 0.1, 0.36, 0.33, 0.012, 0xd23c2a);
    box(0.04, 0.215, 0.23, 0.07, 0.008, 0.06, 0xd23c2a, 'white', 0.6);
    // The lid: two boards on a batten, hinged at the back.
    for (const x of [-0.45, 0.45]) box(x, 0.296, -0.474, 0.068, 0.078, 0.009, 0x504534, 'white', 0, 0, 0, 'metal');
    hinge(
      0,
      0.335,
      -0.47,
      -1.9,
      { axis: 'x', title: ['Lift the lid', 'Shut the lid'], sound: 'lid', time: 0.7 },
      () => {
        for (let k = 0; k < 5; k++)
          box(0, 0, 0.086 + k * 0.192, 1.26, 0.022, 0.19, [0x967c5b, 0x9b8160, 0xa48b68][k % 3], 'wood');
        for (const x of [-0.45, 0.45]) {
          line(x - 0.045, 0, 0, x + 0.045, 0, 0, 0.014, 0x554635, 'pole', 'white', 'metal');
          box(x, 0.012, 0.061, 0.05, 0.005, 0.123, 0x504534, 'white', 0, 0, 0, 'metal');
          for (const z of [0.031, 0.099]) pole(x, 0.015, z, 0.004, 0.002, 0x88745e, 'white', 'metal');
        }
        for (const x of [-0.45, 0.45]) box(x, -0.022, 0.47, 0.05, 0.022, 0.86, 0x8a7052, 'wood');
        box(0, 0.016, 0.92, 0.12, 0.012, 0.02, 0x2d2b28, 'white', 0, 0, 0, 'metal');
      },
    );
  });
}
