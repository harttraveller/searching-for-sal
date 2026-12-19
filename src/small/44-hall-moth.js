import { mothScale } from '../assets/minuscule.js';
import { cutout } from '../assets/miniatures.js';
// 44 Hudson, the top landing: a moth under the lamp, 8 mm.
// In October the moths that come in at the street door climb the light
// floor by floor and end at the top. One has died under the pendant and
// lies on its back against the skirting. Its wings are tiled with scales,
// and when it fell the scales came off in a dust round it: each one at
// 8 mm is a shingle the size of a hand, ridged, and laid in rows on the
// wing like a roof.
// Building frame at the hall's floor 4 (10.4 m).
import { add, ball, group, line, pi } from '../render.js';
import { found, seeded } from './kit-44-46.js';

const brown = 0x8a7458,
  dusk = 0x5a4a38;
function wingOf(s, r) {
  const outline = [
    [0, 0],
    [1.5, -0.34],
    [5, -0.71],
    [9, -0.58],
    [11, -0.04],
    [11.27, 0.46],
    [10.3, 1.96],
    [8.5, 3.64],
    [6.3, 4.5],
    [4.6, 4.25],
    [2.16, 2.83],
  ];
  add(
    cutout(
      'forewing' + s,
      outline.map(([x, z]) => [x, z * s]),
      0.11,
    ),
    0,
    0,
    0,
    0.001,
    0.001,
    0.001,
    brown,
    'white',
    0,
    0,
    0,
    'petal',
  );
  for (let k = 0; k < 12; k++) {
    const u = (k + 1) / 13,
      depth = Math.sin(u * pi) * 0.00397;
    for (let j = 0; j < 9; j++)
      add(
        mothScale(),
        0.011 * u,
        0.00013 + j * 0.000016,
        s * ((depth * j) / 9),
        0.00049,
        0.00144,
        0.000099,
        j === 5 || (j === 7 && k > 7) ? dusk : brown + ((r() * 10) << 16),
        'white',
        pi / 2,
        0.94,
        0.21,
        'petal',
      );
  }
}
export function moth44() {
  const x = 0.18,
    z = -8.055;
  const r = seeded(1931);
  group(x, 0.0004, z, 0.3, () => {
    ball(0.00135, 0.0011, 0, 0.0016, 0.0015, 0.0016, dusk);
    // The body on its back, legs folded up.
    ball(0, 0.0012, 0, 0.0028, 0.0022, 0.0024, 0x6a5a46, 'white', 'petal');
    ball(-0.0045, 0.001, 0, 0.0062, 0.0019, 0.0021, 0x7a6850, 'white', 'petal');
    for (let k = 0; k < 5; k++)
      line(
        -0.0068 + k * 0.0012,
        0.0019,
        -0.001,
        -0.0068 + k * 0.0012,
        0.0021,
        0.001,
        0.00008,
        0x4a3a2a,
        'pole',
        'white',
        'petal',
      );
    for (const s of [-1, 1]) {
      for (const k of [-1, 0, 1])
        line(
          0.0004 * k,
          0.0022,
          s * 0.0005,
          0.0006 * k + 0.0008,
          0.0034,
          s * 0.0002,
          0.00006,
          0x4a3a2a,
          'pole',
          'white',
          'petal',
        );
      // The feathered antennae.
      line(0.0016, 0.0012, s * 0.0005, 0.007, 0.0006, s * 0.0028, 0.00006, 0x5a4a36, 'pole', 'white', 'petal');
      for (let k = 1; k < 7; k++)
        line(
          0.0016 + k * 0.0008,
          0.0011 - k * 0.00008,
          s * (0.0005 + k * 0.00033),
          0.0016 + k * 0.0008 + 0.0004,
          0.0011,
          s * (0.0005 + k * 0.00033 + 0.0005),
          0.00002,
          0x5a4a36,
          'pole',
          'white',
          'petal',
        );
      // The wings, spread flat under it.
      group(0.0004, 0, s * 0.0004, s * -0.35, () => wingOf(s, r));
    }
  });
  // The fallen scales, a dust that thins away from it.
  for (let k = 0; k < 90; k++) {
    const a = r() * 2 * pi,
      d = 0.006 + 0.03 * r() * r();
    add(
      mothScale(),
      x + d * Math.cos(a),
      0.00006,
      z - Math.abs(d * Math.sin(a)) * 0.8 + 0.002,
      0.00016,
      0.00042,
      0.000044,
      brown + ((r() * 10) << 16),
      'white',
      pi / 2,
      r() * pi,
      0,
      'petal',
    );
  }
  found(
    '44-hall-moth',
    'Shingles',
    'Walked through the scales a dead moth has shed on the top landing of 44 Hudson.',
    x,
    0,
    z - 0.01,
    0.04,
    0.009,
  );
}
