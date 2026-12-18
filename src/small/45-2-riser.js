// 45, second floor, Lou Byrne's front room: the radiator's feed pipe, at
// 7 cm. Where the pipe goes down through the boards the hole was cut wide
// in 1931 and never filled, and the light of Tiny Town's shop comes up
// round the iron. The short lease keeps a hoist over it: two nails and a
// matchstick for a gantry, a cotton reel on a bent pin for the drum, a
// brass thimble on a length of Lou's tarred marline for the bucket. What
// falls between the shop's floorboards and the toy railway's baseboards
// comes up here to the keeper of lost property, A. Marsh, who enters it.
// A grain-of-wheat bulb off the railway's own track feed lights the work.
// Built in the storey's frame; the radiator (keepsakes.js) stands at the
// middle window, scaled 0.765, its feed 0.474 m left of its middle.
import { add, ball, box, line, pole } from '../render.js';
import { slide } from '../works.js';
import { baysFor } from '../addresses.js';
import { cell, crack, egg, flame, nail, paper, pen, pi, pool, rows, thread } from './kit-45-47.js';

const marsh = pen('A. Marsh, keeper of lost property for the short lease');
cell('riser45', 0.72, (c, w, h) => {
  rows(c, ['S.L.T.A.   LOST PROPERTY'], 12, 24, 'bold #px Georgia', 13);
  rows(c, ['taken up at 45 / 2, the pipe'], 12, 42, 'italic #px Georgia', 12);
  c.fillRect(10, 50, w - 20, 1.2);
  const lines = [
    '26/214  Oct 9   rail joiner, brass',
    '26/216  Oct 15  figure, H0, porter',
    '            with trolley, paint chipped',
    '26/219  Oct 21  bulb 12 v, sound',
    '26/220  Oct 21  ballast, 40 gr (back)',
    '26/226  Oct 28  coupling hook',
    '',
    'Shop sweeps Thurs. after 6.',
    'Do not lift while the 4.40 runs.',
  ];
  lines.forEach((t, k) => marsh(c, t, 12, 78 + k * 21, 15, w - 20));
});

export function riser45() {
  const rx = baysFor(1, 1)[1],
    X = rx - 0.62 * 0.765,
    Z = -0.316;
  // The hole round the pipe: dark at its edge, lit from the shop below.
  pole(X, 0.0003, Z, 0.034, 0.0006, 0x0e0b08);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * 2 * pi;
    crack(X + 0.026 * Math.cos(a), 0.0007, Z + 0.026 * Math.sin(a), 0.017, 0.004, a + pi / 2, 0xffc070);
  }
  for (let k = 0; k < 10; k++) {
    const a = ((k + 0.5) / 10) * 2 * pi;
    add('plane', X + 0.026 * Math.cos(a), 0.0009, Z + 0.026 * Math.sin(a), 0.016, 0.012, 1, 0xffb050, 'white', -pi / 2, -a, 0, 'glow');
  }
  pool(X, 0, Z, 0.16, 0.16, 0x7a4c1c);
  // The gantry: two nails in the boards, a matchstick across them.
  const G = [X + 0.05, Z];
  for (const s of [-1, 1]) nail([G[0], 0.04, G[1] + s * 0.024], [G[0], 0.0, G[1] + s * 0.024]);
  add('box', G[0], 0.041, G[1], 0.0022, 0.0022, 0.056, 0xe0c890, 'wood');
  ball(G[0], 0.0425, G[1] + 0.0, 0.0034, 0.003, 0.0034, 0xb02a1e);
  // The drum: a cotton reel on a bent pin, a crank of hairpin wire.
  const D = [X + 0.085, 0.017, Z];
  add('pole', D[0], D[1], D[2], 0.016, 0.022, 0.016, 0xc8a06a, 'wood', pi / 2, 0, 0);
  for (const s of [-1, 1]) pole(D[0], D[1], D[2] + s * 0.0115, 0.0105, 0.0014, 0xb48a52, 'wood');
  add('pole', D[0], D[1], D[2], 0.0074, 0.0216, 0.0074, 0x3a2a1c, 'white', pi / 2, 0, 0);
  line(D[0], D[1], D[2] + 0.014, D[0], D[1] + 0.01, D[2] + 0.018, 0.0005, 0x8a8a84, 'pole', 'white', 'metal');
  line(D[0], D[1] + 0.01, D[2] + 0.018, D[0] + 0.004, D[1] + 0.01, D[2] + 0.024, 0.0007, 0x2a2420);
  for (const s of [-1, 1]) {
    line(D[0], D[1], D[2] + s * 0.013, D[0] + 0.004, 0, D[2] + s * 0.016, 0.0005, 0x8a8a84, 'pole', 'white', 'metal');
    line(D[0], D[1], D[2] + s * 0.013, D[0] - 0.004, 0, D[2] + s * 0.016, 0.0005, 0x8a8a84, 'pole', 'white', 'metal');
  }
  // The line: off the drum, over the matchstick, down through the hole.
  thread([D[0] - 0.007, D[1] + 0.006, D[2]], [G[0], 0.043, G[1]], 0x3a2a1a, 0.0005);
  thread([G[0] - 0.001, 0.042, G[1]], [X + 0.03, -0.1, Z], 0x3a2a1a, 0.0005);
  // The bulb, on two fine wires that go down beside the pipe to the track.
  const B = [X - 0.02, 0.02, Z + 0.045];
  flame(B[0], B[1], B[2], 0.0016, 0xfff0c0);
  ball(B[0], B[1], B[2], 0.006, 0.0075, 0.006, 0xfff6d8, 'white', 'glow');
  pole(B[0], B[1] - 0.0052, B[2], 0.0018, 0.003, 0x9a8a5a, 'white', 'metal');
  for (const s of [-1, 1]) line(B[0] + s * 0.001, B[1] - 0.006, B[2], X - 0.026 + s * 0.002, -0.05, Z + 0.024, 0.00025, s > 0 ? 0xa03020 : 0x202020);
  nail([B[0], 0.026, B[2] + 0.004], [B[0], 0.0, B[2] + 0.004]);
  pool(B[0], 0, B[2], 0.13, 0.13, 0x6a4418);
  // The keeper's sheet, on a slip of card leaning on the radiator's foot.
  paper('riser45', rx - 0.44 * 0.765 + 0.02, 0.026, Z - 0.006, 0.036, 0xefe2c2, 0, -0.18);
  // The bucket, down in the hole with this week's find, brought up by the
  // reel: a thimble with a figure of a porter, 2 cm high, standing in it.
  slide(
    X + 0.03,
    -0.07,
    Z,
    [0, 0.074, 0],
    {
      title: ['Wind up the thimble', 'Let the thimble down'],
      sound: 'metal',
      kind: 'hoist',
      time: 1.6,
      reach: 1.4,
      range: 2,
      hit: [D[0], D[1], D[2], 0.05, 0.05, 0.05],
      then(up) {
        if (up) egg('45-2-hoist', 'Up from Tiny Town', 'You wound up the short lease’s thimble at Lou Byrne’s radiator pipe and brought up what fell in the toy shop.');
      },
    },
    () => {
      add('cap', X + 0.03, -0.07, Z, 0.016, 0.019, 0.016, 0xc9a24a, 'white', pi, 0, 0, 'metal');
      ring3(X + 0.03, -0.0605, Z);
      // The porter, in his cap, his trolley tipped against the rim.
      pole(X + 0.03, -0.054, Z, 0.0018, 0.009, 0x2a3a5a);
      ball(X + 0.03, -0.0475, Z, 0.0028, 0.003, 0.0028, 0xe0b090);
      pole(X + 0.03, -0.0458, Z, 0.0017, 0.001, 0x1a2440);
      box(X + 0.034, -0.057, Z + 0.003, 0.004, 0.006, 0.003, 0x5a3a24, 'white', 0.3);
    },
  );
}
function ring3(x, y, z) {
  // The thimble's rim, its dimples catching the bulb.
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 2 * pi;
    ball(x + 0.0079 * Math.cos(a), y, z + 0.0079 * Math.sin(a), 0.0016, 0.0016, 0.0016, 0xd8b45a, 'white', 'metal');
  }
}
