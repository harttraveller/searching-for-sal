import { loft, pipe } from '../assets/profiles.js';
import { flowerPot, mug } from '../assets/household.js';
import { add, box, pole, plane, line, ring, ball, group, pi, canvas, textures } from '../render.js';
import { artFor, upper } from './editions.js';
import { headArt, trioArt } from '../art/second-walls.js';
const parchment = 0xffedce,
  metal = 0xabaca8,
  brass = 0xdc9741,
  wood = 0xbe8652,
  dark = 0x25232a;
const colors = [0xa84329, 0x17534f, 0xeee5bd, 0x584337, 0xe6ac36, 0xa47864, 0x7a993a];
export function rack(n, w) {
  const key = 'ceramic' + (n % 4);
  if (!textures[key])
    canvas(key, 480, 112, (c, w, h) => {
      c.fillStyle = '#81755d';
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 30; k++)
        for (let j = 0; j < 7; j++) {
          c.fillStyle = ['#c4d6d4', '#dbc9a3', '#9aaf93', '#dfcbc9'][n % 4];
          const x = k * 16 - (j % 2) * 8,
            y = j * 16;
          c.fillRect(x, y, 15, 15);
          c.fillStyle = (k + j) % 4 ? '#fff2' : '#0001';
          c.fillRect(x + 1, y + 1, 12, 12);
          if (n % 2 && j === 2) {
            c.fillStyle = '#495d5c';
            c.fillRect(x + 4, y + 4, 7, 7);
          }
        }
    });
  plane(0, 1.266, -0.298, w, 0.654, 0xffffff, key);
  box(0, 1.279, -0.311, w, 0.675, 0.021, wood);
  box(0, 1.579, -0.104, w, 0.034, 0.31, wood, 'wood');
  for (const t of [-1, 1]) {
    box(t * w * 0.325, 1.546, -0.042, w * 0.243, 0.026, 0.054, parchment, 'white', 0, 0, 0, 'glow');
    for (let j = 0; j < 3; j++) {
      const x = t * (0.5 * j + 0.25) * w * 0.3;
      box(x, 1.233, -0.257, 0.088, 0.13, 0.019, parchment);
      for (const k of [-1, 1]) box(x + 0.013 * k, 1.242, -0.245, 0.007, 0.024, 0.004, dark);
    }
  }
  // Dry dishes and a row of odd cups where an upper cabinet ends.
  for (let j = 0; j < 3; j++) {
    const x = 0.129 * (j - 1);
    add(
      pipe(
        'cupHook',
        [
          [0, 1.564, 0],
          [0, 1.532, 0],
          [0, 1.522, 0.023],
          [0, 1.542, 0.035],
        ],
        0.0035,
      ),
      x,
      0,
      0,
      1,
      1,
      1,
      brass,
    );
    group(x, 1.46, 0.018, 0, () => mug(-0.001, -0.054, 0, 0.045, 0.111, colors[(j + n) % 7]), 1, 0, pi / 2);
  }

  for (let k = 0; k < 6; k++) {
    const x = (n % 2 ? 1 : -1) * w * 0.284;
    pole(x, 2.4 + 0.02 * k, -0.106, 0.14, 0.018, parchment);
    ring(x, 2.41 + 0.02 * k, -0.106, 0.119, 0.005, colors[n % 7], pi / 2);
  }
}
function hangingGarden(x, y, z, i) {
  group(x, y, z, 0, () => {
    flowerPot(0, 0, 0, 0.123, 0.217, colors[i % 7]);
    for (let k = 0; k < 7; k++) {
      let a = 0,
        h = 0.18,
        d = 0.031;
      for (let j = 0; j < 7 + (k % 4); j++) {
        const b = 0.024 * (k - 3) * Math.sin(j * 0.23 + 0.391) + a,
          H = h + 0.058 - j * 0.027,
          D = d + 0.094 / (1 + j * 0.58);
        line(a, h, d, b, H, D, 0.003, 0x57601d);
        add(
          'ball',
          b,
          H,
          D,
          0.053,
          0.013,
          0.094,
          j % 2 ? 0x6f862c : 0x314b24,
          'white',
          0.18 + j * 0.089,
          (j + k) * 2.4,
          0.15,
        );
        h = H;
        a = b;
        d = D;
      }
    }
  });
}
// Kitchen wall facing the table. Leave the aisle and approach to
// the back bedrooms clear, even in the short two-bedroom plans.
export function pantry(n) {
  const names = upper[n];
  group(-4.84, 0, -5.61, pi / 2, () => {
    const h = 1.302 + 0.07 * Math.cos(n);
    box(0, h, 0.127, 1.963, 0.058, 0.244, wood, 'wood');
    for (const a of [-1, 1]) {
      line(0.692 * a, h - 0.314, 0.004, 0.692 * a, h - 0.031, 0.212, 0.016, brass);
      line(0.692 * a, h - 0.314, 0.004, 0.692 * a, h, 0.004, 0.016, brass);
    }
    hangingGarden(-0.773, h + 0.029, 0.127, n);
    for (let j = 0; j < 5; j++) {
      const x = 0.391 + j * 0.111;
      const k = 0.112 + 0.081 * (1 + Math.sin(n + j * 2));
      pole(x, h + 0.029 + k / 2, 0.132, 0.048, k, colors[(n + j) % 7]);
      pole(x, h + 0.033 + k, 0.132, 0.051, 0.021, brass);
      pole(x, h + 0.025 + k * 0.61, 0.132, 0.0487, 0.059, parchment);
    }
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.611,
        y = 2.107 + 0.086 * Math.cos(n + j * 2);
      box(x, y, 0.042, 0.535, 0.726, 0.06, j === 1 ? dark : wood, 'wood');
      box(x, y, 0.077, 0.497, 0.683, 0.012, parchment);
      plane(x, y, 0.085, 0.449, 0.607, 0xffffff, trioArt(n, j) ?? artFor(names[j % names.length], 3 + j), 0, 0, 0, 'sign');
    }
    const x = 0.033;
    for (let j = 0; j < 3; j++) {
      box(x, h + 0.052 + j * 0.048, 0.127, 0.382, 0.047, 0.239, colors[(j + n) % 7], 'white', 0.03 * j);
      box(x, h + 0.052 + j * 0.048, 0.248, 0.255, 0.021, 0.004, parchment);
    }
    if (n % 3 === 0) {
      for (let j = 0; j < 8; j++)
        box(0, 0.257 + j * 0.052, 0.049, 1.678, 0.041, 0.087, parchment, 'white', 0, 0, 0);
    }
  });
}
export function sharedMeal(n, x, z) {
  group(x, 0.808, z, 0, () => {
    for (const s of [-1, 1]) {
      ring(0, 0.005, s * 0.209, 0.11, 0.0015, colors[n % 7], pi / 2);
      if ((n + s) % 3 && !(n === 2 && s > 0)) {
        for (let i = -1; i <= 1; i++) {
          const X = 0.047 * i;
          add(
            loft('roll', [
              [0, 0],
              [0, 0.019, 0.043],
              [0.014, 0.022, 0.064],
              [0.026, 0.017, 0.058],
              [0.032, 0],
            ]),
            X,
            0,
            s * 0.209,
            1,
            1,
            1,
            0xca8434,
          );
          for (let j = -1; j <= 1; j++)
            line(
              X - 0.01,
              0.026,
              s * 0.209 + j * 0.022 - 0.007,
              X + 0.01,
              0.026,
              s * 0.209 + j * 0.022 + 0.007,
              0.003,
              0xf0c184,
            );
        }
      }
    }
    for (let j = 0; j < 2; j++) {
      pole(0.37 + j * 0.092, 0.061, 0.023, 0.035, 0.157, j ? parchment : dark);
      pole(0.37 + j * 0.092, 0.137, 0.023, 0.033, 0.017, metal);
    }
  });
}
// Pantry wall facing the rear of the second-floor kitchen. A rail of
// well-used pans and warm strips of light follow the actual counter run.
export function galleyDetails(id, s, edge, z, g) {
  const width = g * 4;
  const x = s * (edge + width / 2);
  group(x, 0, z, 0, () => {
    box(0, 1.268, 0.092, width, 0.623, 0.046, 0x9e9986);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 15; i++) {
        const tile = width / 15;
        box(
          -width / 2 + (i + 0.5) * tile,
          1.018 + j * 0.123,
          0.117,
          tile - 0.005,
          0.118,
          0.016,
          (i + j) % 7 === 0 ? colors[(id + 1) % 7] : 0xddd0b8,
        );
      }
    box(0, 1.564, 0.232, width, 0.061, 0.36, wood, 'wood');
    for (const a of [-1, 1]) {
      box(a * width * 0.25, 1.524, 0.302, width * 0.38, 0.021, 0.041, parchment, 'white', 0, 0, 0, 'glow');
      line(a * width * 0.435, 1.422, 0.124, a * width * 0.435, 1.422, 0.199, 0.013, metal);
    }
    line(-width * 0.435, 1.422, 0.199, width * 0.435, 1.422, 0.199, 0.014, brass);
    for (let i = 0; i < 4; i++) {
      const X = (i - 1.5) * width * 0.193;
      ring(X, 1.403, 0.199, 0.027, 0.005, brass, 0, pi / 2);
      if (i === 2) continue;
      line(X, 1.384, 0.214, X + 0.012, 1.219, 0.22, 0.012, dark);
      if (i % 2 === id % 2)
        add(
          loft('skillet', [
            [0, 0],
            [0, 0.067],
            [0.008, 0.079],
            [0.044, 0.089],
            [0.045, 0.085],
            [0.012, 0.075],
            [0.006, 0.061],
            [0.006, 0],
          ]),
          X,
          1.207,
          0.196,
          1,
          1,
          1,
          id % 2 ? 0xc97746 : metal,
          'white',
          pi / 2,
          0,
          0,
          'metal',
        );
      else
        add(
          loft('ladle', [
            [0, 0],
            [0.006, 0.018, 0.031],
            [0.015, 0.026, 0.043],
            [0.016, 0.024, 0.041],
            [0.004, 0],
          ]),
          X,
          1.204,
          0.216,
          1,
          1,
          1,
          wood,
          'white',
          pi / 2,
        );
    }
  });
}
export function headboard(id, key, c) {
  const x = id % 2 ? 2.95 : -2.95;
  group(x, 0, -7.858, 0, () => {
    const n = [3, 1, 3, 2, 3, 2, 1, 2][id];
    for (let j = 0; j < n; j++) {
      const X = (j - (n - 1) / 2) * 0.731,
        Y = 1.877 + 0.073 * Math.cos(j * 2 + id),
        w = n === 1 ? 0.821 : 0.581;
      for (const s of [-1, 1]) {
        box(X + s * (w / 2 + 0.046), Y, 0.048, 0.037, w * 1.3 + 0.125, 0.059, wood, 'wood');
        box(X, Y + s * (w * 0.65 + 0.045), 0.048, w + 0.058, 0.035, 0.059, wood, 'wood');
      }
      box(X, Y, 0.082, w + 0.073, w * 1.3 + 0.073, 0.022, parchment);
      plane(
        X,
        Y,
        0.095,
        w,
        w * 1.3,
        0xffffff,
        headArt(key, j) ?? (id ? artFor(key, j ? j + 2 : 0) : 'print' + (j + 1)),
        0,
        0,
        0,
        'sign',
      );
    }
    for (let j = 0; j < 12; j++) {
      const u = (j - 5.5) * 0.254;
      box(u, 0.552, 0.066, 0.244, 1.09, 0.054, [0x926345, 0x986f4f, 0x825139, 0xa37149, 0x8b6042][j % 5], 'wood');
      for (const s of [-1, 1]) box(u + s * 0.11, 0.584, 0.097, 0.014, 0.92, 0.009, wood, 'wood');
    }
    for (const y of [0.071, 1.073]) box(0, y, 0.101, 3.082, 0.081, 0.061, wood, 'wood');
    for (const s of [-1, 1]) {
      box(s * 1.565, 0.581, 0.084, 0.083, 1.162, 0.109, wood, 'wood');
      ball(s * 1.565, 1.206, 0.084, 0.114, 0.121, 0.114, brass);
    }
    box(0, 1.111, 0.076, 3.111, 0.041, 0.172, brass);
    if (id === 2 || id === 5 || id === 7)
      for (let i = 0; i < 10; i++) {
        const X = (i - 4.5) * 0.282,
          Y = 2.62 + 0.146 * Math.cos(0.699 * i);
        if (i) line(X - 0.282, 2.62 + 0.146 * Math.cos(0.699 * (i - 1)), 0.19, X, Y, 0.19, 0.005, dark);
        ball(X, Y - 0.017, 0.19, 0.056, 0.081, 0.056, i % 3 ? 0xffc454 : c, 'white', 'glow');
      }
  });
}
