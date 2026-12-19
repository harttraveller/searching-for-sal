import { loft } from '../assets/profiles.js';
import { cutout } from '../assets/miniatures.js';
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
    const fur = loft(
      'underwingBody',
      [
        [-10, 0],
        [-9, 1.23],
        [-6, 1.87],
        [-1, 2.13],
        [3, 2.04],
        [5, 2.43],
        [8, 2.46],
        [10, 1.68],
        [11, 0],
      ],
      14,
    );
    add(fur, 0, 0.00264, 0, 0.001, 0.001, 0.001, brown, 'white', 0, 0, -pi / 2, 'petal');
    ball(0.0113, 0.0031, 0, 0.0034, 0.0036, 0.004, dark, 'white', 'petal');
    ball(0.0128, 0.0038, 0.0012, 0.0013, 0.0016, 0.0012, 0x1a1a14, 'white', 'glass');
    // Antennae, and the legs curled in death.
    for (const s of [-1, 1]) {
      line(0.0125, 0.005, s * 0.001, 0.024, 0.008, s * 0.006, 0.00018, dark, 'pole', 'white', 'petal');
      for (let k = 0; k < 3; k++)
        line(
          0.004 - k * 0.003,
          0.002,
          s * 0.0015,
          0.005 - k * 0.003,
          0.0035,
          s * 0.004,
          0.00025,
          dark,
          'pole',
          'white',
          'petal',
        );
    }
    // The hindwing, orange with its black border, half under the forewing,
    // lying on the boards; and the forewing over it.
    const hind = [
      [6, 0],
      [-4, -2],
      [-13, -7],
      [-15, -13],
      [-13, -18],
      [-8, -21],
      [-3, -22],
      [2, -20],
      [6, -16],
      [8, -11],
    ];
    const front = [
      [7, 0],
      [-3, -1],
      [-13, -3],
      [-17, -6],
      [-16, -10],
      [-13, -14],
      [-9, -16],
      [-3, -15],
      [4, -9],
      [8, -4],
    ];
    add(cutout('underwingEdge', hind, 0.21), 0, 0.0004, 0, 0.001, 0.001, 0.001, band, 'white', 0, 0, 0, 'petal');
    add(cutout('underwingEdge', hind, 0.21), 0, 0.00064, 0, 0.00092, 0.001, 0.00087, orange, 'white', 0, 0, 0, 'petal');
    add(cutout('ochreWing', front, 0.21), 0, 0.001, 0, 0.001, 0.001, 0.001, brown, 'white', 0, 0, 0, 'petal');
    for (let k = 0; k < 8; k++) {
      const a = 0.03 + k * 0.11;
      line(
        0.006,
        0.00122,
        -0.002,
        0.006 - 0.016 * Math.cos(a),
        0.00122,
        -0.002 - 0.016 * Math.sin(a),
        0.00005,
        0x9f8054,
        'pole',
        'white',
        'petal',
      );
    }
    ball(0.002, 0.00127, -0.006, 0.003, 0.0002, 0.002, dark);
    ball(-0.012, 0.00125, -0.013, 0.002, 0.0002, 0.002, band);
    // The shingles, near the wing's root where the visitor stands: rows
    // of scales a fifth of a millimetre, tipped up a little, overlapping.
    for (let row = 0; row < 7; row++)
      for (let k = 0; k < 10; k++) {
        const x = 0.006 - k * 0.0003 - row * 0.0002,
          z = -0.0035 - row * 0.00018 - k * 0.00012;
        plane(
          x,
          0.00127 + row * 0.00001,
          z,
          0.0001,
          0.00022,
          k % 3 ? brown : 0x7a6044,
          'white',
          0.32 + pi / 2,
          -pi / 2 + 0.15,
          0,
          'petal',
        );
      }
    // Where the scales are rubbed away: the clear membrane and its veins.
    ball(-0.01, 0.00126, -0.0054, 0.006, 0.00019, 0.0032, 0xc8c0b0, 'white', 'glass');
    for (let k = 0; k < 3; k++)
      line(
        -0.013,
        0.0013,
        -0.004 - k * 0.001,
        -0.007,
        0.0013,
        -0.0045 - k * 0.0013,
        0.00004,
        0x5a4a38,
        'pole',
        'white',
        'petal',
      );
    // And the rubbed scales fanned across the boards, thinning away from
    // the wall.
    for (let k = 0; k < 90; k++) {
      const a = 0.3 + ((k * 2.39) % 2.4),
        d = 0.006 + 0.0006 * k;
      plane(
        -0.012 + Math.cos(a) * d * 0.6,
        0.00008,
        0.004 + Math.sin(a) * d * 0.4,
        0.0001,
        0.00022,
        k % 4 ? brown : orange,
        'white',
        a,
        -pi / 2,
        0,
        'petal',
      );
    }
  });
  touch(
    mx,
    0.003,
    mz,
    0.012,
    0.06,
    'Look at the moth',
    (audio, notify) => {
      notify(
        'A large yellow underwing, dead under the landing light. Up close its wing is a roof of shingles: each scale a flattened hair, ridged along its length, laid in overlapping rows. Where it beat against the glass they are rubbed off, the clear membrane shows through, and the rubbed scales lie fanned across the boards like dust.',
        9000,
      );
      tell(
        'small-48-hall-moth',
        'The underwing',
        'Stood on the third-floor landing of 48 at eight millimetres beside a dead moth and saw its wing was made of scales.',
      );
    },
    () => lens.height < 0.02,
  );
}
