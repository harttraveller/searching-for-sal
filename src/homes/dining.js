import { eased } from '../edges.js';
import { loft, pipe } from '../assets/profiles.js';
import { add, box, ball, group, line, ring, pi, pole } from '../render.js';

const cream = 0xffeabc,
  gold = 0xfbb642,
  red = 0xd63a26,
  ink = 0x192438,
  wood = 0x995733;
const sides = [-1, 1];
function disc(x, y, z, r, c) {
  add(loft('paintedDisc', [
    [-0.006, 0], [-0.006, 0.97], [-0.004, 1], [0.004, 1], [0.006, 0.97], [0.006, 0],
  ], 28), x, y, z, r, 1, r, c, 'white', pi / 2);
}

// The twins' version of Forty-sixth Street, in painted scraps of wood.
function sunsetPark() {
  box(0, 1.65, 0.027, 2.17, 1.36, 0.055, wood, 'wood');
  box(0, 1.65, 0.058, 2.09, 1.28, 0.012, cream);
  box(0, 1.65, 0.071, 1.96, 1.16, 0.016, 0x25566b);
  disc(0.68, 1.998, 0.086, 0.155, gold);
  box(0, 1.36, 0.093, 0.84, 0.53, 0.035, 0xc26345);
  box(0, 1.63, 0.106, 0.84, 0.054, 0.049, cream);
  box(0, 1.253, 0.117, 0.202, 0.301, 0.014, ink);
  disc(0, 1.394, 0.122, 0.1, ink);
  for (const side of sides) {
    const x = side * 0.474;
    box(x, 1.463, 0.113, 0.29, 0.72, 0.04, 0xedaa5d);
    box(x, 1.812, 0.143, 0.333, 0.06, 0.032, cream);
    // The lower half of each diamond tucks behind its tower.
    box(x, 1.836, 0.091, 0.296, 0.296, 0.021, red, 'white', 0, 0, pi / 4);
    line(x, 2.026, 0.094, x, 2.183, 0.094, 0.008, cream);
    box(x + 0.078, 2.148, 0.094, 0.155, 0.068, 0.013, red);
    for (const y of [1.302, 1.629]) {
      box(x, y, 0.142, 0.12, 0.195, 0.016, ink);
      box(x, y, 0.154, 0.085, 0.147, 0.009, gold);
      box(x, y, 0.163, 0.105, 0.016, 0.008, ink);
    }
    box(side * 0.218, 1.395, 0.126, 0.104, 0.14, 0.016, cream);
    line(side * 0.107, 1.312, 0.13, side * 0.107, 1.098, 0.278, 0.006, ink);
  }
  box(0, 1.078, 0.139, 2.06, 0.044, 0.19, wood, 'wood');
  box(0, 1.114, 0.207, 0.214, 0.03, 0.167, 0xd99451, 'wood');
  // Sun's little blue car, parked across from the house.
  box(-0.768, 1.172, 0.174, 0.288, 0.084, 0.103, 0x289bd5);
  box(-0.781, 1.241, 0.174, 0.168, 0.065, 0.091, 0x98d5ef);
  box(-0.781, 1.241, 0.22, 0.012, 0.065, 0.009, 0x289bd5);
  for (const x of [-0.853, -0.69]) {
    disc(x, 1.144, 0.23, 0.043, ink);
    disc(x, 1.144, 0.239, 0.016, cream);
  }
}

// Clara's five windows and the tangerines she ate in the O.
function canalStreet() {
  box(0, 1.72, 0.03, 2.25, 0.87, 0.06, wood, 'wood');
  // Each pair of digits indexes a point on a small sign painter's grid.
  const strokes = [
    ['00063645433202', '2240'],
    ['002640', '1333'],
    ['00062645412000'],
    ['0646', '2620', '0040'],
    ['103041453616050110'],
  ];
  strokes.forEach((glyph, i) => {
    const x = (i - 2) * 0.435;
    box(x, 1.72, 0.068, 0.389, 0.774, 0.018, ink);
    box(x, 1.961, 0.083, 0.389, 0.024, 0.018, wood);
    for (const s of sides) {
      // Pressed tacks keep each dark letter board on the frame.
      ball(x + 0.174 * s, 2.084, 0.077, 0.018, 0.018, 0.008, gold);
      ball(x + 0.174 * s, 1.355, 0.077, 0.018, 0.018, 0.008, gold);
    }
    for (const path of glyph) {
      for (let j = 2; j < path.length; j += 2)
        line(
          x + 0.058 * (path[j - 2] - 2),
          1.444 + path[j - 1] * 0.072,
          0.091,
          x + 0.058 * (path[j] - 2),
          1.444 + path[j + 1] * 0.072,
          0.091,
          0.016,
          gold,
        );
    }
  });
  box(0, 1.277, 0.075, 2.32, 0.059, 0.159, wood, 'wood');
  for (let i = 0; i < 3; i++) {
    const x = 0.74 + i * 0.087;
    ball(x, 1.345, 0.11, 0.084, 0.077, 0.083, 0xff8f22);
    pole(x, 1.384, 0.11, 0.005, 0.01, 0x534c25);
    add('ball', x + 0.014, 1.387, 0.11, 0.03, 0.006, 0.014, 0x768537, 'white', 0, i * 0.25, 0.23);
  }
}

// Bea's aquarium flag on a short spar.
function fish() {
  line(-1, 2.262, 0.088, 1, 2.262, 0.088, 0.029, wood);
  for (const s of sides) {
    line(0, 2.58, 0.014, s * 0.831, 2.262, 0.088, 0.008, cream);
    box(s * 0.74, 2.222, 0.087, 0.092, 0.132, 0.075, cream);
  }
  box(0, 1.646, 0.083, 1.76, 1.152, 0.024, cream);
  box(0, 1.604, 0.102, 1.633, 0.947, 0.021, 0x217481);
  for (const s of sides) {
    const x = s * 0.383,
      y = 1.612 - s * 0.147;
    ball(x, y, 0.123, 0.47, 0.244, 0.046, 0xff862c);
    box(x + s * 0.231, y, 0.122, 0.166, 0.166, 0.014, gold, 'white', 0, 0, pi / 4);
    disc(x - s * 0.129, y + 0.03, 0.15, 0.047, cream);
    disc(x - s * 0.139, y + 0.03, 0.159, 0.024, ink);
    add('ball', x + s * 0.036, y - 0.03, 0.147, 0.147, 0.062, 0.018, gold, 'white', 0, 0, -s * 0.35);
    for (let i = 0; i < 3; i++)
      ball(x + s * (0.016 + i * 0.042), y + 0.056, 0.142, 0.021, 0.021, 0.012, cream);
    for (let j = 0; j < 3; j++) {
      ring(x - s * (0.233 + j * 0.043), y + 0.079 + j * 0.085, 0.116, 0.022 + j * 0.009, 0.005, cream);
    }
  }
  for (let j = -2; j <= 2; j++)
    add(
      'ball',
      -0.593 + 0.072 * j,
      1.264,
      0.132,
      0.064,
      0.3,
      0.035,
      j % 2 ? 0x92bb55 : 0x629a4f,
      'white',
      0,
      0,
      -j * 0.38,
    );
}

// Rosie's folded duck chair, hanging from a pair of wall hooks.
function chair() {
  const steel = 0x859696,
    teal = 0x387e7b;
  const frame = pipe(
    'chairBow',
    [
      [-0.274, 1.054, 0],
      [-0.274, 1.994, 0],
      [-0.239, 2.159, 0],
      [0, 2.193, 0],
      [0.239, 2.159, 0],
      [0.274, 1.994, 0],
      [0.274, 1.054, 0],
    ],
    0.019,
    40,
  );
  add(frame, 0, 0, 0.093, 1, 1, 1, steel);
  for (const s of sides) {
    const x = s * 0.228;
    line(x, 1.08, 0.043, x, 1.72, 0.109, 0.018, steel);
    line(x, 1.72, 0.109, x, 1.79, 0.149, 0.015, steel);
    line(x, 1.72, 0.109, s * 0.298, 1.72, 0.109, 0.018, ink);
    line(s * 0.274, 1.99, 0, s * 0.274, 1.99, 0.146, 0.014, gold);
    line(s * 0.274, 1.99, 0.146, s * 0.274, 2.039, 0.146, 0.014, gold);
    for (const [a, b, c] of [
      [x, 1.08, 0.043],
      [s * 0.274, 1.054, 0.093],
    ])
      pole(a, b, c, 0.024, 0.064, ink);
    disc(s * 0.203, 2.058, 0.157, 0.009, steel);
    disc(s * 0.271, 1.723, 0.118, 0.02, gold);
    for (const y of [1.349, 1.789]) disc(s * 0.203, y, 0.186, 0.009, steel);
  }
  line(-0.228, 1.157, 0.051, 0.228, 1.157, 0.051, 0.012, steel);
  eased(0, 2.058, 0.136, 0.531, 0.169, 0.039, teal, 0, 0, 0, 'porcelain', 'white', 0.33);
  eased(0, 1.567, 0.138, 0.489, 0.526, 0.058, ink, 0, 0, 0, 'lit', 'white', 0.37);
  eased(0, 1.567, 0.164, 0.466, 0.504, 0.043, teal, 0, 0, 0, 'porcelain', 'white', 0.39);
  ball(-0.019, 1.534, 0.186, 0.316, 0.167, 0.031, gold);
  disc(0.069, 1.638, 0.192, 0.09, gold);
  disc(0.092, 1.659, 0.2, 0.016, ink);
  ball(0.17, 1.623, 0.198, 0.096, 0.038, 0.022, red);
  ball(-0.059, 1.543, 0.199, 0.153, 0.088, 0.015, 0xffdf76);
}

// Two silver serving platters from Nina's mother, framed by theater drapes.
function ballroom() {
  box(0, 1.676, 0.033, 2.082, 1.279, 0.065, ink);
  for (const s of sides) {
    for (let j = 0; j < 4; j++)
      add(
        loft(
          'swag' + s,
          [
            [0, 0.071, 0.046],
            [0.051, 0.07, 0.047],
            [0.42, 0.049, 0.033, 0, 0.028 * s],
            [0.51, 0.044, 0.032, 0, 0.03 * s],
            [0.78, 0.062, 0.041],
            [1.29, 0.065, 0.044],
            [1.3, 0.065, 0.043],
          ],
          16,
        ),
        s * (0.774 + j * 0.085),
        1.03,
        0.086,
        1,
        1,
        1,
        j % 2 ? 0xa52b34 : red,
        'velvet',
      );
    const x = s * 0.346,
      y = 1.68 + s * 0.136;
    ball(x, y, 0.083, 0.594, 0.783, 0.087, 0xc6c7cf);
    ball(x, y, 0.112, 0.514, 0.7, 0.051, 0x708197);
    ball(x, y, 0.13, 0.456, 0.642, 0.04, s === 1 ? 0xffc1bc : cream);
  }
  for (let j = -2; j <= 2; j++) disc(0.31 * j, 2.265, 0.142, 0.044, gold);
}

const displays = { 0: canalStreet, 2: sunsetPark, 6: fish, 10: chair, 14: ballroom };
export function diningWall(n, depth) {
  group(-3.37, 0, -depth - 0.059, pi, displays[n]);
}
