import { loft } from '../assets/profiles.js';
// 50 Hudson, third floor, on Gia and Gita's coffee table, west of the
// game, for the eight-millimetre visitor who has climbed it: the ring a
// glass of tea left when it was lifted and the spill under it dried. A
// drying drop is pinned at its edge, and the water it loses at the edge
// is made up by a flow from the middle that carries the tea's grains out
// with it, so the stain is a dark rim round a pale floor: the coffee-ring
// effect. Sugar spilled off the spoon lies by it, each grain a clear
// slanted prism with its corners knocked off, two of them stuck where
// the tea reached them. And a fleck of leaf.
import { add, ball, group, pi, plane } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { tell } from './kit-48-50.js';

const r = (k) => ((Math.sin(k * 39.346 + 2.9) * 43758.5453) % 1 + 1) % 1;
const rim = 0x6a3818,
  film = 0xc89a6a;

// A dried ring: a pale film and a dark rim of n short lengths, thicker
// where the drop was pinned longest.
function ring(x, z, R, n, y) {
  add(
    loft(
      'teaFilm',
      [
        [0, 1],
        [0, 0],
      ],
      48,
    ),
    x,
    y,
    z,
    R,
    1,
    R,
    film,
    'white',
    0,
    0,
    0,
    'petal',
  );
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 2 * pi,
      w = 0.0009 + 0.0011 * Math.abs(Math.sin(a * 1.5 + 0.4)) * (R / 0.036);
    plane(
      x + Math.cos(a) * R,
      y + 0.00005,
      z + Math.sin(a) * R,
      ((2 * pi * R) / n) * 1.15,
      w,
      rim,
      'white',
      -a + pi / 2,
      -pi / 2,
      0,
      'petal',
    );
  }
}

export function teaRing() {
  const top = 0.4685,
    cx = 1.5,
    cz = -3.3;
  group(cx, top, cz, 0, () => {
    ring(0, 0, 0.034, 48, 0.0002);
    // A second ring, overlapping, from when the glass was set down again.
    ring(0.011, -0.007, 0.034, 48, 0.0003);
    // A drip that ran down the outside of the glass and dried alone.
    ring(0.046, 0.018, 0.005, 12, 0.0002);
    // Grains of the tea, caught in the rim: dark specks.
    for (let k = 0; k < 30; k++) {
      const a = r(k) * 2 * pi;
      ball(Math.cos(a) * 0.0335, 0.00035, Math.sin(a) * 0.0335, 0.0004, 0.00025, 0.0004, 0x3a2010, 'white', 'petal');
    }
    // The sugar: clear slanted prisms, half a millimetre, a spill trailing
    // off toward the edge of the table.
    for (let k = 0; k < 36; k++) {
      const t = r(k + 40),
        x = -0.05 - 0.05 * t,
        z = 0.02 + 0.03 * (r(k + 80) - 0.5) + 0.02 * t,
        s = 0.0004 + 0.0004 * r(k + 120);
      add('box', x, s * 0.5, z, s * 1.3, s, s * 0.9, 0xf4f2ec, 'white', 0.25, r(k) * pi, 0.18, 'glass');
    }
    // Two grains the tea reached, gone brown and glassy, stuck down.
    for (const [x, z] of [[-0.033, 0.012], [-0.036, 0.016]]) add('box', x, 0.0003, z, 0.0007, 0.0005, 0.0006, 0xc08a4a, 'white', 0.25, 1.1, 0.18, 'glass');
    // A fleck of leaf.
    plane(0.004, 0.0004, 0.006, 0.0022, 0.0012, 0x3a2a14, 'white', 0.6, -pi / 2, 0, 'petal');
  });
  touch(cx - 0.034, top + 0.001, cz, 0.006, 0.06, 'Look at the ring', (audio, notify) => {
    notify('Where a glass of tea stood. As the spill dried its edge stayed put, and the water lost there was made up from the middle, carrying the grains of the tea out with it: a dark rim round a pale floor. Sugar from the spoon lies beside it, each grain a little slanted prism.', 9000);
    tell('small-50-3-tea', 'The tea ring', 'Climbed the chess players’ coffee table at eight millimetres and stood at the rim of a dried tea ring.');
  }, () => lens.height < 0.02);
}
