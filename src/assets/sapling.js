import { add, ball, group, line, pi, pole, ring } from '../render.js';
import { blade } from '../vines.js';
import { loft, pipe } from './profiles.js';

export function tub(r, h) {
  const oak = loft(
    'oakBarrel',
    [
      [0, 0],
      [0, 0.88],
      [0.06, 0.9],
      [0.35, 0.98],
      [0.65, 1],
      [1, 0.98],
      [1, 0.92],
      [0.7, 0.94],
      [0.12, 0.84],
      [0.12, 0],
    ],
    32,
  );
  add(oak, 0, 0, 0, r, h, r, 0x775539, 'wood');
  for (const f of [0.18, 0.83]) ring(0, h * f, 0, r * (f < 0.5 ? 0.93 : 0.987), 0.012, 0x433c32, pi / 2, 0, 'metal');
  pole(0, h - 0.016, 0, r * 0.925, 0.014, 0x352615, 'humus');
}

// Opposite pairs off short laterals on a tapering twig.
export function spray(base, tip, random, type, count) {
  const maple = type === 'maple',
    lemon = type === 'lemon';
  const tones = maple
    ? [0xb52919, 0xdb751e, 0x9b1717, 0xc9371b]
    : lemon
      ? [0x2f5b2a, 0x3e6b2c, 0x24482a]
      : [0x8a7a2a, 0x6a7a2a, 0xa8822a, 0x5a6a2a];
  for (let j = 0; j < count; j++) {
    const t = 1 - (j / count) * 0.68,
      a = j * 2.4 + tip[0] * 4;
    const start = base.map((p, i) => p + t * (tip[i] - p)),
      len = random(0.15, 0.38);
    const at = (u) => [
      start[0] + len * u * Math.sin(a),
      start[1] + len * (0.4 * u + 0.26 * u * u),
      start[2] + len * u * Math.cos(a),
    ];
    line(...start, ...at(0.6), 0.006, 0x493727, 'twig');
    line(...at(0.6), ...at(1), 0.0036, 0x64482d, 'twig');
    for (let k = 1; k <= 4; k++) {
      const u = k < 3 ? 0.6 : 0.99;
      const [x, y, z] = at(u),
        s = random(0.062, 0.108);
      blade(
        x,
        y,
        z,
        s,
        s * (lemon ? 0.44 : 0.79),
        a + (k % 2 ? 1 : -1) * random(0.51, 1.31),
        random(-0.76, 0.41),
        tones[(k + j) % tones.length],
        maple ? 'figLeaf' : lemon ? 'lanceolate' : 'cordate',
      );
    }
    if (!maple && (j % 2 || !lemon)) {
      const [x, y, z] = at(0.6),
        d = lemon ? 0.061 : 0.026;
      line(x, y, z, x, y - d, z, 0.0021, 0x604325, 'twig');
      ball(x, y - d, z, d, d * 1.08, d, lemon ? 0xe4bb31 : 0xb92a1a);
    }
  }
}

export function gardenSnail(x, y, z, yaw = 0) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      const shell = loft(
        'stripedSnail',
        [
          [-9, 0],
          [-8, 4],
          [-5, 8.4],
          [0, 10.5],
          [4, 9],
          [7, 7],
          [9, 4],
          [10, 0],
        ],
        24,
      );
      add(shell, 0, 13, 0, 1, 1, 1, 0xba864a, 'white', pi / 2, 0, 0, 'porcelain');
      const thread = pipe(
        'snailWhorl',
        Array.from({ length: 49 }, (_, k) => {
          const a = k * 0.317,
            r = 0.25 + 0.192 * k;
          return [Math.sin(a) * r, Math.cos(a) * r, 10 * Math.sqrt(1 - (r / 10) ** 2)];
        }),
        0.66,
        60,
        6,
      );
      for (const s of [-1, 1]) {
        add(thread, 0, 13, 0, 1, 1, 1, 0x724125, 'white', 0, s > 0 ? 0 : pi, 0, 'porcelain');
        line(20, 5, s * 2, 25, 12, s * 5, 0.45, 0x77664e);
        ball(25, 12, s * 5, 1.65, 1.65, 1.65, 0x382c21);
        line(21, 4, s * 2, 26, 5, s * 4, 0.36, 0x77664e);
      }
      ball(4, 3.2, 0, 41, 6.4, 10, 0x90795b, 'white', 'dew');
      ball(19, 4, 0, 9, 8, 8, 0x897754, 'white', 'dew');
    },
    0.001,
  );
}
