// 47, third floor, Otis's room: the shavings off his plane, at 8 mm. Otis
// is building a small schooner out of good ash, and "a man ought to be
// able to see daylight through a shaving": the long curls lie where they
// fell by his desk, and the longest has rolled into a tube as wide as a
// thumb. At 8 mm one walks into it. The ribbon is thinner than paper, and
// with the window behind it the wood glows amber, its grain in bands.
// Built in the storey's frame; the long curl lies along 'yaw' at (x, z).
import { add, group } from '../render.js';
import { around, found, pi } from './kit-45-47.js';

const tones = [0xe8c890, 0xdcb478, 0xf0d4a0, 0xd4a868];

// A helix of ribbon about local x: radius r, from x0 to x1, ribbon width
// 'band', the turns opened a little so daylight shows between them.
function curl(x0, x1, r, band, seed = 0) {
  const pitch = band * 1.45,
    n = 24;
  const turns = (x1 - x0) / pitch;
  for (let k = 0; k < turns * n; k++) {
    const a = (k / n) * 2 * pi,
      x = x0 + (k / n) * pitch,
      y = r + r * Math.cos(a),
      z = r * Math.sin(a);
    const c = tones[(Math.floor(k / 3) + seed) % 4];
    // A tile of the ribbon, tangent to the tube, leaning with the pitch.
    add('box', x, y, z, band * 1.02, 0.00016, ((2 * pi * r) / n) * 1.08, c, 'white', a, Math.atan2(pitch, 2 * pi * r), 0, 'petal');
  }
}

export function shaving47(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    // The long one, open at both ends: a tunnel 2.4 cm across.
    curl(-0.12, 0.12, 0.012, 0.014, 0);
    // Two shorter and tighter, half on top of each other.
    group(0.05, 0, 0.06, 0.5, () => curl(-0.05, 0.05, 0.007, 0.01, 1));
    group(-0.06, 0, -0.05, -0.3, () => curl(-0.04, 0.04, 0.005, 0.008, 2));
    // A flat one, lying where it was trodden.
    for (let k = 0; k < 12; k++) add('box', -0.18 + k * 0.012, 0.0003, 0.09 + Math.sin(k * 0.7) * 0.004, 0.012, 0.00016, 0.024, tones[k % 4], 'white', 0, 0.06 * Math.sin(k), 0, 'petal');
  });
  found(around(x, z, 0.12, [0.008], 0.03), '47-3-shaving', 'Daylight through a shaving', 'You walked into a curl of ash off Otis’s plane at 8 mm.');
}
