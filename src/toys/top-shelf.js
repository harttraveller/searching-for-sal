import * as T from 'three';
// On top of shelf unit B, out of reach and in view from the door: a globe
// on its meridian, a brass telescope on a tripod pointed out of the window,
// and the games that came in this week, still in their stacks.
import { add, canvas, shapes, box, ball, pole, line, ring, group, pi } from '../render.js';
import { plate } from '../printshop.js';
import { paint, generator } from './kit.js';

const { sin, cos } = Math;

function globe() {
  // Land as rough outlines in degrees; as on the Lenox globe.
  const land = [
    [
      [-168, 66],
      [-140, 70],
      [-95, 72],
      [-62, 60],
      [-55, 48],
      [-66, 44],
      [-76, 35],
      [-81, 25],
      [-97, 26],
      [-105, 20],
      [-87, 15],
      [-80, 8],
      [-92, 15],
      [-110, 23],
      [-117, 33],
      [-124, 40],
      [-124, 49],
      [-135, 58],
      [-152, 59],
      [-165, 60],
    ],
    [
      [-80, 9],
      [-75, 11],
      [-62, 10],
      [-50, 0],
      [-35, -6],
      [-39, -15],
      [-48, -26],
      [-58, -38],
      [-65, -46],
      [-70, -54],
      [-74, -45],
      [-71, -30],
      [-70, -18],
      [-77, -12],
      [-81, -4],
    ],
    [
      [-10, 36],
      [-9, 44],
      [-2, 48],
      [-5, 53],
      [5, 58],
      [10, 64],
      [20, 70],
      [30, 70],
      [40, 66],
      [60, 70],
      [80, 73],
      [110, 76],
      [140, 72],
      [170, 68],
      [180, 66],
      [160, 60],
      [142, 52],
      [135, 43],
      [122, 40],
      [121, 30],
      [110, 21],
      [105, 10],
      [100, 14],
      [98, 8],
      [92, 22],
      [80, 15],
      [77, 8],
      [72, 20],
      [60, 25],
      [56, 26],
      [50, 30],
      [44, 13],
      [36, 23],
      [32, 31],
      [36, 36],
      [28, 41],
      [20, 40],
      [13, 45],
      [12, 38],
      [3, 43],
    ],
    [
      [-17, 21],
      [-16, 12],
      [-8, 5],
      [7, 4],
      [9, -1],
      [13, -10],
      [12, -18],
      [17, -29],
      [20, -35],
      [27, -33],
      [33, -26],
      [35, -18],
      [40, -12],
      [40, -2],
      [51, 11],
      [43, 12],
      [32, 31],
      [20, 32],
      [10, 37],
      [-6, 36],
    ],
    [
      [114, -22],
      [122, -18],
      [130, -12],
      [137, -12],
      [142, -11],
      [146, -19],
      [153, -26],
      [151, -34],
      [146, -39],
      [138, -35],
      [131, -31],
      [115, -34],
    ],
    [
      [-180, -70],
      [-120, -73],
      [-60, -64],
      [0, -70],
      [60, -67],
      [120, -66],
      [180, -70],
      [180, -90],
      [-180, -90],
    ],
    [
      [-55, 60],
      [-45, 60],
      [-20, 70],
      [-25, 82],
      [-60, 82],
      [-70, 76],
    ],
  ];
  canvas(
    'tinyWorld',
    768,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = '#4e8291';
      ctx.fillRect(0, 0, w, h);
      const X = (x) => ((x + 180) / 360) * w,
        Y = (y) => ((90 - y) / 180) * h;
      ctx.strokeStyle = '#70482f';
      for (const [j, edge] of land.entries()) {
        ctx.fillStyle = ['#d7b578', '#c89258', '#dac889', '#e4a555', '#bb9b65', '#e4d7b4', '#e4d7b4'][j];
        ctx.beginPath();
        for (const [i, [x, y]] of edge.entries()) i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#473515';
      ctx.font = 'italic 11px Georgia';
      ctx.textAlign = 'center';
      for (const [x, y, label] of [
        [-101, 50, 'AMERICA'],
        [86, 50, 'ASIA'],
        [16, 14, 'AFRICA'],
        [23, 55, 'EUROPE'],
        [132, -24, 'AUSTRALIA'],
      ])
        ctx.fillText(label, X(x), Y(y));
      ctx.fillStyle = '#e6d29969';
      for (let x = 0; x < w; x += w / 24) ctx.fillRect(x, 0, 1, h);
      for (let y = 0; y < h; y += h / 12) ctx.fillRect(0, y, w, 1);
    },
    false,
    190000,
  );
  shapes.tinyWorld ??= new T.SphereGeometry(0.5, 40, 28);
  pole(0, 0.01, 0, 0.08, 0.02, paint.walnut, 'wood');
  pole(0, 0.1, 0, 0.012, 0.18, paint.walnut, 'wood');
  group(0, 0.32, 0, 0, () => {
    add('tinyWorld', 0, 0, 0, 0.26, 0.26, 0.26, 0xffffff, 'tinyWorld', 0, 0.68, -0.41);
    group(0, 0, 0, 0, () => pole(0, 0, 0, 0.005, 0.305, paint.brass), 1, 0, -0.41);
    group(0, 0, 0, 0, () => ring(0, 0, 0, 0.142, 0.006, paint.brass, 0, 0, 'metal'), 1, 0, 0.41);
  });
}

function telescope() {
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * pi) / 3;
    line(0, 0.34, 0, 0.16 * sin(a), 0, 0.16 * cos(a), 0.007, paint.walnut);
  }
  pole(0, 0.345, 0, 0.026, 0.035, paint.brass);
  for (const s of [-1, 1]) {
    line(0, 0.35, 0.016 * s, 0, 0.402, 0.033 * s, 0.007, paint.ink);
    line(0, 0.402, 0.019 * s, 0, 0.402, 0.042 * s, 0.009, paint.brass);
    line(0, 0.402, 0.038 * s, 0, 0.402, 0.046 * s, 0.013, paint.walnut);
  }
  group(0, 0.402, 0, 0, () => {
    // Pointed up and out through the prism glass.
    group(
      0,
      0,
      0,
      0,
      () => {
        ring(0, 0, 0, 0.026, 0.005, paint.ink, 0, pi / 2, 'metal');
        add('pole', 0, 0, 0, 0.05, 0.5, 0.05, paint.brass, 'white', 0, 0, pi / 2, 'metal');
        add('pole', 0.29, 0, 0, 0.034, 0.12, 0.034, 0xb08a3c, 'white', 0, 0, pi / 2, 'metal');
        add('pole', -0.25, 0, 0, 0.064, 0.05, 0.064, paint.brass, 'white', 0, 0, pi / 2, 'metal');
        ball(-0.276, 0, 0, 0.002, 0.05, 0.05, 0x6a8a9a);
        ring(-0.05, 0, 0, 0.028, 0.004, 0x8a6a30, 0, pi / 2, 'metal');
      },
      1,
      0,
      -0.35,
    );
  });
}

export function topShelf() {
  // Shop frame: unit B stands against the lobby partition, its top at 2.69.
  group(3.12, 2.69, -0.9, 0, globe);
  group(3.1, 2.69, -1.6, -pi / 2, telescope);
  const r = generator(5310);
  for (const [z, n] of [
    [-2.35, 5],
    [-2.85, 4],
    [-3.3, 6],
  ]) {
    let y = 2.69;
    for (let k = 0; k < n; k++) {
      const h = r(0.05, 0.09),
        w = r(0.28, 0.4);
      group(3.1 + r(-0.02, 0.02), y + h / 2, z, -pi / 2 + r(-0.12, 0.12), () => {
        box(0, 0, 0, w, h, 0.3, [0xc23a2a, 0x2a5a8a, 0xe6b23a, 0x3a7a4a, 0xefe1b6][k % 5]);
        plate('games', (7 * k + 13 * n) % 100, 0, 0, 0.151, w - 0.004, h - 0.004);
      });
      y += h;
    }
  }
}
