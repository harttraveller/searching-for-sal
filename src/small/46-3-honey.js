// 46 Hudson, 3rd floor (Imani's studio): a drop of honey, 8 mm.
// Buckwheat honey, for the honey cake for Saturday, fell off the spoon in
// front of the range. It has domed and darkened, and round its rim it has
// begun to crystallise, as raw honey does, into a pale sugary crust.
// Pavement ants have found it, come in along the skirting from the
// window: a file of them on the boards, and three at the rim, drinking,
// going round. At 8 mm the drop is a dark glass hill with the light in it.
// Suite frame of floor 3. Imani's studio is the right half; her kitchen
// runs along the partition at x = 0.
import { add, animateParts, ball, group, line, pi } from '../render.js';
import { found, seeded } from './kit-44-46.js';

// A pavement ant, 3 mm, head to +x.
function ant() {
  const c = 0x2a1e18;
  ball(0.0011, 0.0005, 0, 0.0008, 0.0007, 0.0007, c, 'white', 'petal');
  ball(0, 0.0005, 0, 0.001, 0.0006, 0.0005, 0x3a2a20, 'white', 'petal');
  ball(-0.0012, 0.0006, 0, 0.0013, 0.0009, 0.001, c, 'white', 'petal');
  for (const s of [-1, 1]) {
    for (const k of [-1, 0, 1]) line(k * 0.0003, 0.0004, s * 0.0002, k * 0.0008, 0, s * 0.0012, 0.00004, c, 'pole', 'white', 'petal');
    line(0.0014, 0.0007, s * 0.0002, 0.0021, 0.0009, s * 0.0007, 0.00003, c, 'pole', 'white', 'petal');
  }
}
export function honey46() {
  const x = 1.32,
    z = -5.05;
  const r = seeded(2208);
  // The drop, and the spatter where it hit.
  add('ball', x, 0.0018, z, 0.018, 0.0046, 0.015, 0x6a2c08, 'white', 0, 0.4, 0, 'bottleglass');
  add('ball', x, 0.0008, z, 0.021, 0.0016, 0.018, 0x4a1e06, 'white', 0, 0.4, 0, 'dew');
  for (let k = 0; k < 4; k++) add('ball', x + 0.016 * Math.cos(k * 1.7), 0.0004, z + 0.014 * Math.sin(k * 1.7), 0.003, 0.0008, 0.0025, 0x5a2406, 'white', 0, k, 0, 'dew');
  // The crust of crystals round the rim.
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * 2 * pi,
      d = 0.0095 + 0.001 * r();
    add('pebble', x + d * Math.cos(a), 0.0007, z + d * Math.sin(a) * 0.85, 0.0011, 0.0008, 0.001, 0xe8c888, 'white', 0, a, 0, 'porcelain');
  }
  // The file from the window, along the floor and across to the drop.
  for (let k = 0; k < 16; k++) {
    const u = k / 15,
      ax = x + 0.03 + u * 0.5 + 0.004 * Math.sin(k * 2.1),
      az = z + 0.02 + u * 0.26 + 0.004 * Math.cos(k * 1.3);
    group(ax, 0.0001, az, pi + Math.atan2(0.26, 0.5) + 0.3 * Math.sin(k), ant);
  }
  // Three at the rim, going round it as they drink.
  animateParts(
    x,
    0.0001,
    z,
    (m, t) => m.makeRotationY(0.35 * t),
    () => {
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1;
        group(x + 0.012 * Math.cos(a), 0.0004, z + 0.0105 * Math.sin(a), -a - pi / 2 + 0.6, ant);
      }
    },
    0.1,
  );
  found('46-3-honey', 'Buckwheat', 'Stood at a drop of Imani’s honey among the ants.', x, 0, z, 0.035, 0.009);
}
