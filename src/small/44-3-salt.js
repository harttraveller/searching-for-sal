// 44 Hudson, 3rd floor (Theo's room): salt on the desk, 8 mm.
// Theo brought a bottle of the river home from the Battery at low water.
// It stood on the desk wet, and the ring it left has dried to salt. Salt
// that dries slowly at the edge of a film grows hopper crystals: cubes
// whose faces grow faster at the edges than in the middle, so each face is
// a stepped hollow, a square funnel. At 8 mm they stand knee to chest
// high round the ring, and one bead of brine is left inside it, drying.
// Suite frame of floor 3. Theo's desk is at (1.52, -0.98), top 0.7995; it
// can be climbed at 7 cm and 8 mm.
import { add, ball, box, group, line, pi, pole } from '../render.js';
import { write } from '../handwriting.js';
import { cell, bottleTag, found, seeded } from './kit-44-46.js';

cell('t44vial', 2.4, (c) => write(c, 'Battery, Thu 29|low 11:06', 10, 38, { who: 'theo', px: 30, leading: 38 }));

// A hopper: four stepped square frames, each wider than the one below.
function hopper(s) {
  for (let k = 0; k < 4; k++) {
    const w = s * (0.45 + 0.18 * k),
      t = s * 0.121,
      y = s * 0.12 * k + t / 2;
    for (const [x, z, a] of [[0, w / 2, 0], [0, -w / 2, 0], [w / 2, 0, pi / 2], [-w / 2, 0, pi / 2]])
      box(x, y, z, w + t, t, t, 0xf4f2ee, 'white', a, 0, 0, 'porcelain');
  }
  box(0, s * 0.03, 0, s * 0.4, s * 0.06, s * 0.4, 0xeceae4, 'white', 0, 0, 0, 'porcelain');
}
export function salt44() {
  const top = 0.7995,
    x = 2.16,
    z = -1.0,
    R = 0.017;
  const r = seeded(1106);
  // The ring: a crust where the bottle's foot stood, a bloom of fine salt.
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * 2 * pi,
      d = R + 0.0012 * (r() - 0.5);
    add(
      'pebble',
      x + d * Math.cos(a),
      top + 0.0002,
      z + d * Math.sin(a),
      0.0024,
      0.0004,
      0.0018,
      0xe8e6e0,
      'white',
      0,
      a,
      0,
      'petal',
    );
  }
  // The hoppers, grown on the crust, the biggest a millimetre and a half.
  for (let k = 0; k < 14; k++) {
    const a = r() * 2 * pi,
      d = R + 0.0016 * (r() - 0.5);
    group(x + d * Math.cos(a), top, z + d * Math.sin(a), r() * pi, () => hopper(0.0006 + 0.0011 * r()));
  }
  // Inside, a bead of brine still drying, and a grain of sand it carried.
  add('ball', x + 0.004, top + 0.0006, z - 0.003, 0.009, 0.0016, 0.007, 0xd8e2e6, 'white', 0, 0.4, 0, 'dew');
  ball(x - 0.006, top + 0.0004, z + 0.004, 0.0009, 0.0007, 0.0008, 0x9a8466, 'white', 'petal');
  for (let k = 0; k < 9; k++)
    add(
      'pebble',
      x - 0.01 + 0.02 * r(),
      top + 0.0002,
      z - 0.01 + 0.02 * r(),
      0.0007,
      0.0004,
      0.0007,
      0xf0eeea,
      'white',
      0,
      r() * 3,
      0,
      'porcelain',
    );
  // The bottle, moved off it, corked, its paper label in Theo's hand.
  group(x + 0.05, top, z + 0.012, 0.3, () => {
    pole(0, 0.035, 0, 0.0115, 0.07, 0xc4d4d0, 'white', 'glass');
    pole(0, 0.024, 0, 0.0108, 0.046, 0x8a9a8e, 'white', 'petal');
    pole(0, 0.077, 0, 0.0058, 0.014, 0xb08a5a);
    bottleTag('t44vial', 0.04, 0.01182, 0.0088);
  });
  line(
    x + 0.03,
    top + 0.0003,
    z + 0.018,
    x + 0.04,
    top + 0.0003,
    z + 0.017,
    0.0001,
    0x2a2622,
    'pole',
    'white',
    'petal',
  );
  found(
    '44-3-salt',
    'Hoppers',
    'Walked among the salt crystals left on Theo’s desk by a bottle of the river.',
    x,
    top,
    z,
    0.03,
    0.009,
  );
}
