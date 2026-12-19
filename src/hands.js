// Local hand poses are defined in the coordinates of what they're
// holding. Reaching back to the shoulder from the wrist keeps a grip
// steady as the head and hips turn.
const { sin, cos, PI } = Math;
export function finger(b, pts, skin, nail, thumb = false) {
  // Sweep one continuous skin over the joints. Each knuckle widens
  // before the crease, with a flatter nail bed and a rounded fingertip.
  const rings = [
    [-.32, .15, .54], [-.2, .86, .71], [0, 1.12, .87], [.48, 1, .93],
    [.84, 1.01, .97], [.97, 1.05, 1.02], [1.05, .996, .88], [1.18, .96, 1],
    [1.54, .89, .96], [1.89, .91, .99], [2, .94, 1.04], [2.09, .862, .88],
    [2.17, .855, .96], [2.66, .813, .95], [3, .776, .91],
    [3.19, .67, .9], [3.31, .41, .85], [3.35, .01, .75],
  ];
  const sides = 12;
  const radius = thumb ? 12.7 : 9.63;
  const sample = (t) => {
    const j = Math.min(2, Math.max(0, Math.floor(t)));
    const delta = t - j;
    const a = pts[j], b = pts[j + 1];
    const scale = delta < 0 || delta > 1
      ? 2.24 * radius / Math.hypot(...a.map((v, k) => b[k] - v))
      : 1;
    const h = delta < 1 ? delta * scale : 1 + (delta - 1) * scale;
    return a.map((v, k) => v + h * (b[k] - v));
  };
  for (const [t, size, value] of rings) {
    const [x, y, z] = sample(t);
    const a = sample(t - .29), c = sample(t + .29);
    const dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2];
    const theta = Math.atan2(dz, dx), slope = Math.atan2(dy, Math.hypot(dx, dz));
    for (let j = 0; j < sides; j++) {
      const r = j * 2 * PI / sides;
      const lateral = radius * size * cos(r);
      const h = radius * size * sin(r);
      const light = value * (1 - .22 * sin(r) ** 4);
      b.v(x - lateral * sin(theta) - h * sin(slope) * cos(theta), y + h * cos(slope),
        z + lateral * cos(theta) - h * sin(slope) * sin(theta), skin, light, 8);
    }
    if (t > rings[0][0]) b.band(sides);
  }
  const [x, y, z] = sample(2.97);
  if (nail) b.ell(x, y + .24, z + 6.8, 6.28, 5.14, 1.39, nail, 0, 10, 8);
}
export const marketWrist = (s) => [-31 + s * 145, 1073, 253];
export function carry(b, skin) {
  for (const s of [-1, 1]) {
    const X = -31 + s * 134,
      h = 1081 + s * 4;
    b.ell(X, h, 302, 22, 41, 50, skin, 0.058 * s, 14, 8);
    b.ell(X + s * 7, 1082, 261, 24, 25, 36, skin, 0, 12, 8);
    const root = marketWrist(s);
    b.tube(root, [X, h, 305], 24, skin, 21, 12, 8);
    for (let j = 0; j < 4; j++) {
      const y = h + 29 - j * 18.3;
      const len = [48, 55, 48, 36][j];
      finger(
        b,
        [
          [X, y, 330],
          [X + s * 1.4, y - 2, 357],
          [X - s * 17, y - 1 - j, 381],
          [X - s * len, y + 5 - 5 * j, 383],
        ],
        skin,
        0xd2a08a,
      );
    }
    finger(
      b,
      [
        [X + s * 4, h + 5, 267],
        [X + s * 8, h + 33, 278],
        [X + s * 3, h + 57, 293],
        [X - s * 1, h + 67, 312],
      ],
      skin,
      null,
      true,
    );
    if (s === 1) b.tube([X - 22, h - 11, 378], [X - 29, h - 12, 379], 9.179, 0xcf9352, 9.188, 11, 11);
  }
}
export const paperWrist = (s) => [s * 252, -93, -132];
export function grip(b, s, skin) {
  const fold = paperWrist(s);
  b.ell(248 * s, -56, -114, 21, 44, 26, skin, 0.046 * s, 14, 8);
  b.tube(fold, [250 * s, -69, -107], 24, skin, 21, 12, 8);
  b.ell(...fold, 23, 21, 26, skin, 0, 12, 8);
  for (let j = 0; j < 4; j++) {
    const y = -24 - j * 18.64 + [0, 1, 2, 4][j];
    const len = [46, 55, 49, 33][j];
    const rise = [15, 11, 8, 3][j] + 2 * s;
    finger(
      b,
      [
        [250 * s, y, -102],
        [(245 - j) * s, y + 5, -82],
        [(220 + j) * s, y + rise * .91, -64],
        [s * (241 - len), y + rise, -58 - j * 2],
      ],
      skin,
      0xc6917b,
    );
  }
  finger(
    b,
    [
      [249 * s, -61, -122],
      [227 * s, -36, -111],
      [211 * s, -23, -98],
      [193 * s, -17, -88],
    ],
    skin,
    null,
    true,
  );
}
