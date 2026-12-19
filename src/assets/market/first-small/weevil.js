import { add, animateParts, ball, line } from '../../../render.js';

// The weevil, 3 mm, in the frame of its grain (x along the grain).
export function weevil() {
  const brown = 0x3a2416;
  // Wing cases, pronotum, the four spots.
  add('ball', 0.0012, 0.0006, 0, 0.0018, 0.0011, 0.0013, brown, 'white', 0, 0, 0.12);
  add('ball', -0.0002, 0.0008, 0, 0.0011, 0.001, 0.001, 0x2c1a10, 'white', 0, 0, 0.18);
  for (const [x, z] of [
    [0.0006, 0.0004],
    [0.0006, -0.0004],
    [0.0017, 0.00035],
    [0.0017, -0.00035],
  ])
    add('ball', x, x < 0.001 ? 0.00087 : 0.00098, z * 0.78, 0.0004, 0.00018, 0.0003, 0x9a4a22);
  // Six legs gripping the grain.
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const x = -0.0004 + k * 0.0008;
      const knee = [x + 0.00022 * (k - 1), 0.00071, s * 0.00086];
      line(x, 0.00065, s * 0.00025, ...knee, 0.000087, brown);
      line(...knee, x + 0.00043 * (k - 1), 0.0001, s * 0.00112, 0.000062, brown);
      line(x + 0.00043 * (k - 1), 0.0001, s * 0.00112, x + 0.00047 * (k - 1), -0.00018, s * 0.00106, 0.000045, brown);
    }
  // The head and snout, nodding into the hole as it bores.
  animateParts(
    -0.0008,
    0.0008,
    0,
    (m, t) => m.makeRotationZ(0.18 * Math.sin(5.2 * t) * Math.max(0, Math.sin(0.7 * t))),
    () => {
      add('ball', -0.0011, 0.0006, 0, 0.0007, 0.0006, 0.0006, 0x24160e);
      line(-0.0013, 0.0005, 0, -0.0024, -0.0001, 0, 0.00012, 0x24160e, 'pole', 'white', 'metal');
      for (const s of [-1, 1]) {
        line(-0.0016, 0.0004, s * 0.0001, -0.0016, 0.0009, s * 0.0005, 0.00005, 0x3a2416, 'pole', 'white', 'metal');
        line(-0.0016, 0.0009, s * 0.0005, -0.0021, 0.0011, s * 0.0007, 0.00005, 0x3a2416, 'pole', 'white', 'metal');
      }
    },
    0.02,
  );
}
