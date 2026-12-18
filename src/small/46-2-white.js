// 46 Hudson, 2nd floor (Iris Mora): a fly in the white, 8 mm.
// A thumb's worth of flake white dropped off the palette knife onto the
// drop cloth a day ago. Oil paint dries from the skin inward, and the skin
// has wrinkled over the soft body of the blob like a sheet over a bed. A
// housefly walked into it in the warm of the afternoon: it is mired to
// the knees, one wing laid flat in the paint, the other still up and
// shivering in the radiator's draught. At 8 mm the fly is as tall as the
// visitor and the blob is a hill.
// Flat frame of floor 2. The drop cloth is centred at (-3.79, -3.55).
import { add, animateParts, ball, group, line, pi, plane } from '../render.js';
import { found, seeded } from './kit-44-46.js';

const white = 0xf3efe4;
function wing(c = 0xdfe6ea) {
  // A housefly's wing, 6 mm, its veins dark.
  plane(0.003, 0, 0, 0.0062, 0.0024, c, 'white', 0, -pi / 2, 0, 'petal');
  for (const [a, b] of [[0.0003, 0.0007], [0.0001, 0.0002], [-0.0002, -0.0004], [-0.0006, -0.0009]])
    line(0.0002, 0.0001, a, 0.0058, 0.0001, b, 0.00003, 0x3a3228, 'pole', 'white', 'petal');
}
export function white46() {
  const x = -3.35,
    z = -2.78;
  group(x, 0.002, z, 0.6, () => {
    const r = seeded(1883);
    // The blob, the skin over it puckered in ridges.
    add('ball', 0, 0.002, 0, 0.034, 0.008, 0.026, white, 'white', 0, 0.2, 0, 'porcelain');
    for (let k = 0; k < 16; k++) {
      const a = r() * 2 * pi,
        d = 0.004 + r() * 0.01;
      add('ball', d * Math.cos(a), 0.0048 - d * 0.18, d * Math.sin(a) * 0.75, 0.009 + r() * 0.007, 0.0012, 0.0012, 0xe6e0d0, 'white', 0, a + 1.4 + r() * 0.5, 0, 'porcelain');
    }
    // A knife's stroke where it came off, and a skin of oil round the foot.
    add('ball', 0.019, 0.0008, 0.004, 0.016, 0.0016, 0.007, white, 'white', 0, 0.3, 0, 'porcelain');
    plane(0, 0.0004, 0, 0.05, 0.04, 0xb8a074, 'white', 0.2, -pi / 2, 0, 'petal');
    // The fly, sunk to its middle near the edge, head out.
    group(-0.008, 0.0048, 0.003, 2.4, () => {
      ball(0.0026, 0.0012, 0, 0.0024, 0.0022, 0.0028, 0x2a2622, 'white', 'petal');
      for (const s of [-1, 1]) ball(0.0034, 0.0016, s * 0.0009, 0.0014, 0.0018, 0.0012, 0x7a2a1a, 'white', 'petal');
      ball(0, 0.0014, 0, 0.0036, 0.0026, 0.0028, 0x4a4844, 'white', 'petal');
      for (const s of [-1, 0, 1]) line(-0.0016, 0.0027, s * 0.0006, 0.0016, 0.0027, s * 0.0006, 0.00012, 0x141210, 'pole', 'white', 'petal');
      ball(-0.0034, 0.0008, 0, 0.0046, 0.0022, 0.0032, 0x5a544a, 'white', 'petal');
      // Bristles, and the two front legs braced on the skin.
      for (let k = 0; k < 10; k++) line(-0.002 + 0.0005 * k, 0.0026, -0.0011 + (k % 3) * 0.0011, -0.002 + 0.0005 * k, 0.0034, -0.0013 + (k % 3) * 0.0013, 0.00004, 0x0e0c0a, 'pole', 'white', 'petal');
      for (const s of [-1, 1]) {
        line(0.0012, 0.0004, s * 0.0012, 0.0036, -0.0004, s * 0.0034, 0.00013, 0x1a1714, 'pole', 'white', 'petal');
        line(0.0036, -0.0004, s * 0.0034, 0.0052, -0.0008, s * 0.0036, 0.0001, 0x1a1714, 'pole', 'white', 'petal');
      }
      // The trapped wing, laid flat in the paint.
      group(-0.0005, 0.0006, -0.001, -2.6, () => wing(0xc8ccc8));
    });
    // The free wing, up, shivering.
    const at = [-0.008 + 0.0005 * Math.cos(2.4), 0.0072, 0.003 + 0.0005 * Math.sin(2.4)];
    animateParts(
      at[0],
      at[1],
      at[2],
      (m, t) => m.makeRotationX(0.06 * Math.sin(t * 17) * (0.5 + 0.5 * Math.sin(t * 0.7))),
      () => group(at[0], at[1], at[2], 2.4 + 2.5, () => wing(), 1, 0.7),
      0.2,
    );
  });
  found('46-2-white', 'Flake white', 'Came face to face with a housefly caught in a drop of Iris Mora’s white paint.', x, 0, z, 0.045, 0.009);
}
