// 48 Hudson, the third-floor landing, at the foot of the flats' wall a
// little past the Duet's door: a large yellow underwing that came in at
// the street door in October, beat itself against the pendant all night
// and fell. It lies on its side, a forewing over the orange hindwing.
// For the eight-millimetre visitor the wing is a roof of shingles, each
// scale a flattened hair, ridged along its length, laid in rows like
// slates; where the wing struck the glass the scales are rubbed off and
// the clear membrane shows, and the rubbed scales lie fanned across the
// boards as dust.
import { add, ball, group, line, pi, plane } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { tell } from './kit-48-50.js';

const brown = 0x6a5038,
  dark = 0x3e2e20,
  orange = 0xd8901a,
  band = 0x1a1410;

export function mothScales() {
  const mx = 2.6,
    mz = -8.075;
  group(mx, 0, mz, 0.5, () => {
    // The body, 2 cm, furred, and the head with its eye.
    for (let k = 0; k < 7; k++) ball(-0.008 + k * 0.0028, 0.0035, 0, 0.004, 0.0042 - Math.abs(k - 3) * 0.0003, 0.0042, k < 3 ? 0x8a7050 : brown, 'white', 'petal');
    ball(0.0115, 0.0036, 0, 0.0034, 0.0036, 0.004, dark, 'white', 'petal');
    ball(0.0128, 0.0038, 0.0012, 0.0013, 0.0016, 0.0012, 0x1a1a14, 'white', 'glass');
    // Antennae, and the legs curled in death.
    for (const s of [-1, 1]) {
      line(0.0125, 0.005, s * 0.001, 0.024, 0.008, s * 0.006, 0.00018, dark, 'pole', 'white', 'petal');
      for (let k = 0; k < 3; k++) line(0.004 - k * 0.003, 0.002, s * 0.0015, 0.005 - k * 0.003, 0.0035, s * 0.004, 0.00025, dark, 'pole', 'white', 'petal');
    }
    // The hindwing, orange with its black border, half under the forewing,
    // lying on the boards; and the forewing over it.
    plane(-0.004, 0.0006, -0.012, 0.022, 0.018, orange, 'white', 0.15, -pi / 2, 0, 'petal');
    plane(-0.004, 0.0007, -0.0215, 0.02, 0.0035, band, 'white', 0.15, -pi / 2, 0, 'petal');
    plane(-0.002, 0.0012, -0.008, 0.026, 0.012, brown, 'white', 0.32, -pi / 2, 0, 'petal');
    // The forewing's own markings: the kidney mark, a dark spot at the tip.
    plane(0.002, 0.00125, -0.006, 0.003, 0.002, dark, 'white', 0.32, -pi / 2, 0, 'petal');
    plane(-0.012, 0.00125, -0.013, 0.0022, 0.0022, band, 'white', 0.32, -pi / 2, 0, 'petal');
    // The shingles, near the wing's root where the visitor stands: rows
    // of scales a fifth of a millimetre, tipped up a little, overlapping.
    for (let row = 0; row < 7; row++)
      for (let k = 0; k < 10; k++) {
        const x = 0.006 - k * 0.0003 - row * 0.0002,
          z = -0.0035 - row * 0.00018 - k * 0.00012;
        plane(x, 0.00127 + row * 0.00001, z, 0.0001, 0.00022, k % 3 ? brown : 0x7a6044, 'white', 0.32 + pi / 2, -pi / 2 + 0.15, 0, 'petal');
      }
    // Where the scales are rubbed away: the clear membrane and its veins.
    plane(-0.01, 0.00126, -0.0045, 0.006, 0.004, 0xc8c0b0, 'white', 0.32, -pi / 2, 0, 'glass');
    for (let k = 0; k < 3; k++) line(-0.013, 0.0013, -0.004 - k * 0.001, -0.007, 0.0013, -0.0045 - k * 0.0013, 0.00004, 0x5a4a38, 'pole', 'white', 'petal');
    // And the rubbed scales fanned across the boards, thinning away from
    // the wall.
    for (let k = 0; k < 90; k++) {
      const a = 0.3 + (k * 2.39) % 2.4,
        d = 0.006 + 0.0006 * k;
      plane(-0.012 + Math.cos(a) * d * 0.6, 0.00008, 0.004 + Math.sin(a) * d * 0.4, 0.0001, 0.00022, k % 4 ? brown : orange, 'white', a, -pi / 2, 0, 'petal');
    }
  });
  touch(mx, 0.003, mz, 0.012, 0.06, 'Look at the moth', (audio, notify) => {
    notify('A large yellow underwing, dead under the landing light. Up close its wing is a roof of shingles: each scale a flattened hair, ridged along its length, laid in overlapping rows. Where it beat against the glass they are rubbed off, the clear membrane shows through, and the rubbed scales lie fanned across the boards like dust.', 9000);
    tell('small-48-hall-moth', 'The underwing', 'Stood on the third-floor landing of 48 at eight millimetres beside a dead moth and saw its wing was made of scales.');
  }, () => lens.height < 0.02);
}
