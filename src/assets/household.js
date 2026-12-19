// The books, crockery and other objects found both in the flats and below.
import { add, ball, box, group, line, pi, pole, ring } from '../render.js';
import { eased } from '../edges.js';
import { loft, pipe } from './profiles.js';
import { editions, plate } from '../printshop.js';

const half = pi / 2,
  gold = 0xd6a761;
const titles = [
  'Emma',
  'Kim',
  'O Pioneers!',
  'The Waves',
  'My Ántonia',
  'Dracula',
  'Little Dorrit',
  'Walden',
  'Moby Dick',
  'The Trial',
  'Persuasion',
  'The Odyssey',
  'Winesburg',
  'North & South',
  'Dubliners',
  'The Seagull',
];
function imprint(c, i) {
  c.fillStyle = ['#253830', '#401f21', '#132737', '#40231b'][i % 4];
  c.fillRect(0, 0, 240, 240);
  c.fillStyle = '#efd297';
  for (const y of [6, 15, 222, 231]) c.fillRect(0, y, 240, 3);
  c.translate(120, 120);
  c.rotate(half);
  c.font = 'bold 54px Georgia';
  c.textAlign = 'center';
  c.fillText(titles[i], 0, 17, 188);
}
// Local +z is the spine. Turning a volume on its side keeps its covers
// flush against those above and below, while leaving the page edges inset.
export function volume(x, y, z, w, h, d, c) {
  editions('readingRoom', imprint, 96, titles.length);
  const i = Math.abs(Math.round((x + y + z + h) * 1421 + c)) % titles.length;
  box(x, y, z - 0.002, w - 0.005, h - 0.008, d - 0.012, i % 3 ? 0xeadcb9 : 0xd7c29a);
  for (const s of [-1, 1]) box(x + s * (w / 2 - 0.0015), y, z, 0.003, h, d, c);
  box(x, y, z + d / 2 - 0.004, w - 0.005, h, 0.008, c);
  plate('readingRoom', i, x, y + h * 0.06, z + d / 2 + 0.0005, w * 0.83, h * 0.69);
  box(x, y - h * 0.381, z + d / 2, w * 0.76, 0.003, 0.001, gold);
}
export function folio(x, y, z, w, h, d, c, a) {
  group(x, y, z, a, () => volume(0, 0, 0, h, w, d, c), 1, 0, half);
}
export function pencilStub(x, y, z, a, c, l = 0.18) {
  group(x, y + 0.0042, z, a, () => {
    add(
      loft(
        'hb',
        [
          [0, 0.004],
          [1, 0.004],
        ],
        6,
      ),
      -0.5 * l,
      0,
      0,
      1,
      l - 0.017,
      1,
      c,
      'white',
      0,
      0,
      -half,
    );
    add(
      loft(
        'cedar',
        [
          [0, 0.004],
          [0.013, 0.001],
        ],
        6,
      ),
      l / 2 - 0.017,
      0,
      0,
      1,
      1,
      1,
      0xeec48b,
      'white',
      0,
      0,
      -half,
    );
    add(
      loft(
        'graphite',
        [
          [0, 0.001],
          [0.004, 0],
        ],
        8,
      ),
      l / 2 - 0.004,
      0,
      0,
      1,
      1,
      1,
      0x262323,
      'white',
      0,
      0,
      -half,
    );
    line(-l / 2, 0, 0, -l / 2 + 0.012, 0, 0, 0.00435, gold);
    line(-l / 2 - 0.005, 0, 0, -l / 2, 0, 0, 0.004, 0xe18886);
    for (const t of [0.002, 0.009]) ring(-l / 2 + t, 0, 0, 0.0043, 0.0004, 0x986038, 0, half);
  });
}
export function saucer(x, y, z, r, h, c, flip = 0) {
  const form = loft(
    'servicePlate',
    [
      [0.22, 0],
      [0.22, 0.44],
      [0, 0.46],
      [0, 0.51],
      [0.24, 0.53],
      [0.29, 0.65],
      [0.76, 0.98],
      [0.88, 1],
      [1, 0.98],
      [0.98, 0.89],
      [0.56, 0.62],
      [0.5, 0],
    ],
    36,
  );
  add(form, x, y, z, r, h, r, c, 'white', flip, 0, 0, 'porcelain');
}
export function mug(x, y, z, r, h, c, fill) {
  const form = loft('stonewareMug', [
    [0.04, 0],
    [0.04, 0.61],
    [0, 0.65],
    [0, 0.73],
    [0.12, 0.86],
    [0.33, 0.95],
    [0.87, 0.98],
    [0.99, 1],
    [1, 0.969],
    [0.992, 0.91],
    [0.33, 0.86],
    [0.14, 0.74],
    [0.1, 0],
  ]);
  add(form, x, y, z, r, h, r, c, 'white', 0, 0, 0, 'porcelain');
  const handle = pipe(
    'stonewareEar',
    [
      [0.86, 0.72, 0],
      [1.36, 0.77, 0],
      [1.55, 0.6, 0],
      [1.42, 0.4, 0],
      [0.87, 0.26, 0],
    ],
    0.112,
    13,
  );
  add(handle, x, y + h * 0.11, z, r, h * 0.8, r, c, 'white', 0, 0, 0, 'porcelain');
  if (fill) add('round', x, y + h * 0.86, z, r * 1.814, 0.001, r * 1.814, fill, 'white', 0, 0, 0, 'dew');
}
// Return the inside of the lip to make an open pourer when uncorked.
export function bottle(x, y, z, r, h, c, cap, mode = 'bottleglass') {
  const bottle = loft(
    'cellarGlass',
    [
      [0.03, 0],
      [0, 0.79],
      [0.02, 0.98],
      [0.06, 1],
      [0.598, 1],
      [0.647, 0.982],
      [0.684, 0.907],
      [0.727, 0.725],
      [0.76, 0.483],
      [0.788, 0.36],
      [0.82, 0.337],
      [0.955, 0.33],
      [0.957, 0.377],
      [0.996, 0.37],
      [1, 0.271],
      [0.89, 0.26],
      [0.89, 0],
    ],
    20,
  );
  add(bottle, x, y, z, r, h, r, c, 'white', 0, 0, 0, mode);
  if (cap) add('round', x, y + h * 0.982, z, r * 0.82, h * 0.07, r * 0.82, cap, 'white', 0, 0, 0, 'metal');
}
export function shade(x, y, z, r, h, c, pendant = false, mode) {
  const shade = loft(
    'biasShade',
    [
      [0, 1],
      [1, 0.52],
      [1, 0.495],
      [0, 0.975],
      [0, 1],
    ],
    40,
  );
  add(shade, x, y, z, r, h, r, c, 'white', 0, 0, 0, mode);
  for (const f of [0, 1]) ring(x, y + h * f, z, r * (0.99 - 0.48 * f), 0.0034, gold, half);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * pi) / 3;
    line(x, y + h * 0.86, z, x + r * 0.52 * Math.cos(a), y + h, z + r * 0.52 * Math.sin(a), 0.0024, gold);
  }
  pole(x, y + h * (pendant ? 0.79 : 0.62), z, 0.018, h * (pendant ? 0.53 : 0.56), gold);
}
export function flowerPot(x, y, z, r, h, c) {
  const form = loft('taperedPot', [
    [0, 0],
    [0, 0.65],
    [0.78, 0.9],
    [0.79, 0.99],
    [0.98, 1],
    [1, 0.95],
    [0.99, 0.866],
    [0.8, 0.85],
    [0.7, 0.8],
    [0.69, 0],
  ]);
  add(form, x, y, z, r, h, r, c);
  add('round', x, y + 0.86 * h, z, r * 1.71, 0.01, r * 1.71, 0x443127);
}
export function shoe(c, sole = 0x2e2220) {
  add(
    loft('loaferSole', [
      [0, 0],
      [0, 0.044, 0.124],
      [0.005, 0.049, 0.13],
      [0.017, 0.049, 0.13],
      [0.019, 0],
    ]),
    0,
    0,
    0,
    1,
    1,
    1,
    sole,
  );
  add(
    loft('loafer', [
      [0.017, 0.047, 0.128],
      [0.028, 0.048, 0.128],
      [0.044, 0.046, 0.123],
      [0.052, 0.044, 0.109, -0.01],
      [0.061, 0.044, 0.094, -0.024],
      [0.074, 0.039, 0.07, -0.048],
      [0.076, 0.034, 0.066, -0.048],
      [0.061, 0.035, 0.07, -0.047],
      [0.021, 0.036, 0.071, -0.045],
      [0.021, 0, 0, -0.045],
    ]),
    0,
    0,
    0,
    1,
    1,
    1,
    c,
  );
  add('round', 0, 0.023, -0.045, 0.07, 0.002, 0.14, 0xaa7142);
  add(
    loft('vampEdge', [
      [0.068, 0.042, 0.082, -0.037],
      [0.075, 0.04, 0.072, -0.047],
      [0.077, 0.039, 0.069, -0.048],
      [0.077, 0.034, 0.066, -0.048],
      [0.069, 0.033, 0.065, -0.048],
    ]),
    0,
    0,
    0,
    1,
    1,
    1,
    sole,
  );
  for (let j = -2; j <= 2; j++) {
    const z = 0.023 - 0.0018 * j * j;
    line(0.009 * j - 0.003, 0.075, z, 0.009 * j + 0.003, 0.075, z, 0.0009, 0xf1c289);
  }
}
export function garment(c, h) {
  const wool = loft('rainCoat', [
    [-1, 0.178, 0.058],
    [-0.74, 0.165, 0.058],
    [-0.46, 0.136, 0.052],
    [-0.21, 0.154, 0.056],
    [-0.154, 0.166, 0.049],
    [-0.117, 0.153, 0.04],
    [-0.075, 0.055, 0.041],
    [-0.052, 0.052, 0.04],
    [-0.052, 0.045, 0.032],
    [-0.13, 0.04, 0.03],
    [-0.14, 0],
  ]);
  const sleeve = loft(
    'coatSleeve',
    [
      [-0.77, 0.041, 0.04, 0, 0.189],
      [-0.49, 0.04, 0.047, 0.004, 0.177],
      [-0.21, 0.049, 0.05, 0, 0.153],
      [-0.15, 0.044, 0.039, 0, 0.149],
      [-0.105, 0, 0, 0, 0.116],
    ],
    16,
  );
  add(wool, 0, 0, 0, 1, h, 1, c);
  for (const s of [-1, 1]) {
    add(sleeve, 0, 0, 0, 1, h, 1, c, 'white', 0, s < 0 ? pi : 0);
    line(0, -h * 0.065, 0, s * 0.144, -h * 0.14, 0, 0.009, 0x90552f);
    line(0.05 * s, -h * 0.075, 0.031, 0, -h * 0.24, 0.056, 0.008, c);
    line(0.058 * s, -h * 0.58, 0.049, 0.116 * s, -h * 0.52, 0.032, 0.005, c);
  }
  line(0, -h * 0.242, 0.055, 0, -h, 0.058, 0.0025, c);
  for (let i = 0; i < 5; i++) ball(0.013, -h * (0.257 + i * 0.121), 0.057, 0.015, 0.015, 0.006, 0x30271e);
  add(
    pipe(
      'suitHanger',
      [
        [0, -0.09, 0],
        [0, -0.025, 0],
        [0.02, 0, 0],
        [0, 0.02, 0],
        [-0.02, 0, 0],
        [-0.016, -0.011, 0],
      ],
      0.003,
    ),
    0,
    0,
    0,
    1,
    1,
    1,
    gold,
  );
}
export function chessman(x, y, z, c, kind, s = 1) {
  group(
    x,
    y,
    z,
    0,
    () => {
      add(
        loft(
          'turnedPawn',
          [
            [0, 0],
            [0, 0.02],
            [0.006, 0.021],
            [0.01, 0.018],
            [0.013, 0.018],
            [0.018, 0.013],
            [0.03, 0.008],
            [0.04, 0.007],
            [0.042, 0.012],
            [0.046, 0.012],
            [0.047, 0],
          ],
          16,
        ),
        0,
        0,
        0,
        1,
        kind ? 1.4 : 1,
        1,
        c,
      );
      const y = kind ? 0.066 : 0.047;
      if (kind === 1) {
        box(0, y + 0.013, 0, 0.007, 0.03, 0.007, c);
        box(0, y + 0.016, 0, 0.022, 0.007, 0.007, c);
      } else if (kind === 2) {
        pole(0, y, 0, 0.015, 0.01, c);
        for (let k = 0; k < 4; k++)
          box(0.011 * Math.sin(k * half), y + 0.007, 0.011 * Math.cos(k * half), 0.008, 0.008, 0.008, c);
      } else ball(0, y + 0.01, 0, 0.026, 0.027, 0.026, c);
    },
    s,
  );
}

export function brushesInPot(x, y, z, r, n, c) {
  add(
    loft('brushHolder', [
      [0, 0],
      [0, 0.9],
      [0.02, 1],
      [0.142, 1],
      [0.143, 0.91],
      [0.008, 0.91],
      [0.008, 0],
    ]),
    x,
    y,
    z,
    r,
    1,
    r,
    c,
  );
  for (let i = 0; i < n; i++)
    group(
      x,
      y + 0.01,
      z,
      i * 2.4,
      () => {
        const h = 0.216 + 0.04 * Math.cos(i);
        pole(0, h / 2, 0, 0.004, h, i % 2 ? 0x9a3d23 : 0x463424);
        pole(0, h, 0, 0.005, 0.036, 0xc6bb9d);
        add(
          loft(
            'sableBrush',
            [
              [0.015, 0.004],
              [0.023, 0.0055],
              [0.038, 0.004],
              [0.048, 0, 0, 0.003],
            ],
            10,
          ),
          0,
          h,
          0,
          1,
          1,
          1,
          0x714328,
        );
      },
      1,
      r * 5.26,
    );
}

export function toothbrush(x, y, z, X, Y, c) {
  line(x, y, z, X, Y, z, 0.004, c);
  eased(X, Y + 0.011, z, 0.011, 0.029, 0.005, c);
  for (let i = 0; i < 6; i++)
    for (let j = -1; j <= 1; j++)
      line(
        X + j * 0.003,
        Y + i * 0.004,
        z + 0.002,
        X + j * 0.003,
        Y + i * 0.004,
        z + 0.012 - 0.001 * Math.sin(i),
        0.0013,
        i > 3 ? 0x75bcbc : 0xf7edd6,
        'twig',
      );
}

// Counter-wound cords follow the gathered neck after crossing on the belly.
export function produceNet(x, y, z, w, h, d) {
  for (const s of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6;
      const points = [
        [0, 0, 0],
        [0.65 * s, 0.025, 0.28],
        [0.82 * s, 0.22, 0.58],
        [0.35 * s, 0.49, 1],
        [-0.28 * s, 0.74, 0.84],
        [-0.496 * s, 0.94, 0.53],
        [0, 1.11, 0],
      ].map(([u, v, t]) => [u * Math.cos(a) + t * Math.sin(a), v, t * Math.cos(a) - u * Math.sin(a)]);
      const strand = pipe('grocerNet' + s + '-' + j, points, 0.009, 14, 4);
      add(strand, x, y, z, w, h, d, 0xedc077);
    }
  }
  ring(x, y + h * 1.09, z, 0.006, 0.0019, 0x953c23, pi / 2);
}
