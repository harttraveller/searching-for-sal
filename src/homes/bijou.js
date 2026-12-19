import { loft, pipe } from '../assets/profiles.js';
// A rough cut of the block in other years. The silver prints in the
// neighbours' frames are individual frames from Ruth's old workprints.
import * as T from 'three';
import {
  pi,
  shapes,
  canvas,
  box,
  wall,
  group,
  line,
  add,
  plane,
  ball,
  ring,
  solid,
  pole,
  animateParts,
  point,
} from '../render.js';
import { eased } from '../edges.js';
import { framed, flat, photograph, paperOnWall } from '../printshop.js';
import { variation } from '../street-trees.js';
import { handhold } from '../perches.js';
import { jot, cup, pencil } from './post.js';
import { carpet, armchair, standardLamp, stack } from './interiors.js';
const iron = 0x202224,
  ox = 0x9b4631,
  brass = 0xcc9851,
  teal = 0x365745,
  silver = 0xbfc1c3,
  wood = 0x774029,
  white = 0xf5e4c4;
const { sin, cos } = Math,
  half = pi / 2;
function reel(x, y, speed) {
  const z = 0.103;
  line(x, y, 0, x, y, z, 0.029, brass);
  add('round', x, y, z, 0.376, 0.041, 0.376, 0x3c2e2c, 'white', half);
  // Winding ridges are concentric, so they can stay in the static batch.
  for (const face of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      ring(x, y, z + face * 0.0205, 0.089 + i * 0.011, 0.00085, i % 3 ? 0x281c19 : 0x68483b);
  }
  animateParts(
    x,
    y,
    z,
    (m, t) => m.makeRotationZ(t * speed),
    () => {
      for (let front of [-1, 1]) {
        const d = z + 0.024 * front;
        ring(x, y, d, 0.22, 0.009, silver, 0, 0, 'metal');
        ring(x, y, d, 0.194, 0.012, iron);
        ring(x, y, d, 0.078, 0.009, iron);
        for (let j = 0; j < 6; j++) {
          const a = (j * pi) / 3;
          ball(x + 0.194 * sin(a), y + 0.194 * cos(a), d + front * 0.011, 0.012, 0.012, 0.006, silver);
          box(x + 0.143 * sin(a), y + 0.143 * cos(a), d, 0.046, 0.151, 0.009, iron, 'white', 0, 0, -a);
        }
      }
      line(x, y, z - 0.034, x, y, z + 0.037, 0.052, iron);
      line(x, y, z + 0.034, x, y, z + 0.058, 0.021, silver, 'pole', 'white', 'metal');
      box(x, y, z + 0.061, 0.057, 0.013, 0.012, iron);
    },
    7,
  );
}
function machine() {
  group(0, 0, 0, -0.213, () => {
    eased(-0.118, 0.861, 0.001, 0.816, 0.089, 0.347, iron);
    // Cast shoulders around the motor and a louvred lamp house.
    eased(-0.096, 1.121, 0, 0.504, 0.447, 0.249, teal, 0, 0, 0, 'porcelain', 'white', 0.29);
    eased(-0.406, 1.107, 0, 0.196, 0.408, 0.286, 0x333b3a, 0, 0, 0, 'lit', 'white', 0.35);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 11; j++) {
        const y = 1.002 + j * 0.022;
        box(-0.407, y, 0.144 * side, 0.113, 0.011, 0.006, iron);
        box(-0.407, y + 0.005, 0.147 * side, 0.115, 0.006, 0.01, 0x61716c, 'white', 0, side * 0.31);
      }
      eased(-0.096, 1.126, side * 0.123, 0.362, 0.361, 0.024, brass);
      eased(-0.096, 1.126, side * 0.127, 0.354, 0.353, 0.025, 0x293634);
      for (const x of [-0.253, 0.06])
        for (const y of [0.976, 1.278]) add('round', x, y, side * 0.141, 0.012, 0.004, 0.012, silver, 'white', half);
    }
    for (const [x, y, r] of [
      [-0.238, 1.337, 0.034],
      [0.089, 1.166, 0.045],
      [-0.124, 1.14, 0.069],
      [0.14, 1.342, 0.031],
    ]) {
      line(x, y, 0.114, x, y, 0.177, r, iron);
      ring(x, y, 0.179, r * 0.84, 0.005, silver);
      line(x, y, 0.176, x, y, 0.191, r * 0.33, brass);
    }
    // Film from the feed reel across the gate and back to the take-up reel.
    const path = [
      [-0.295, 1.379],
      [-0.268, 1.318],
      [-0.194, 1.175],
      [-0.176, 1.096],
      [-0.116, 1.069],
      [0.093, 1.119],
      [0.134, 1.164],
      [0.167, 1.322],
      [0.178, 1.39],
    ];
    for (let j = 1; j < path.length; j++) {
      const [a, b] = path[j - 1],
        [x, y] = path[j];
      box(
        (a + x) / 2,
        (b + y) / 2,
        0.16,
        Math.hypot(x - a, y - b) + 0.002,
        0.003,
        0.023,
        0x4f2a20,
        'white',
        0,
        0,
        Math.atan2(y - b, x - a),
      );
    }
    paperOnWall('bijouSix', 'BIJOU    •    16', -0.123, 1.244, 0.141, 0.202, 0.065, '#1e2227', '#e6b56b', 'Georgia');
    for (let i = 0; i < 3; i++) {
      const x = -0.188 + i * 0.086;
      line(x, 1.01, 0.128, x, 1.01, 0.169, 0.031, iron);
      line(x, 1.01, 0.169, x, 1.01, 0.176, 0.027, silver);
      box(x, 1.01, 0.177, 0.011, 0.036, 0.002, iron, 'white', 0, 0, i * 0.761);
    }
    reel(-0.303, 1.561, 1.435);
    reel(0.214, 1.561, 1.67);
    for (let x of [-0.303, 0.214]) line(x, 1.55, 0.024, 0, 1.12, 0, 0.032, iron);
    // Lens turret and adjustable tilt.
    line(0.126, 1.264, 0, 0.333, 1.283, 0, 0.092, iron);
    for (let k = 0; k < 5; k++)
      line(0.327 + k * 0.014, 1.283, 0, 0.347 + k * 0.014, 1.284, 0, k % 2 ? 0.08 : 0.074, k % 2 ? brass : iron);
    line(0.396, 1.286, 0, 0.413, 1.286, 0, 0.057, white, 'pole', 'white', 'glow');
    line(0.125, 1.086, 0, 0.284, 1.086, 0, 0.065, iron);
    for (let x of [-0.434, 0.14]) pole(x, 0.845, 0, 0.055, 0.058, iron);
    for (let j = 0; j < 4; j++) eased(-0.451 + j * 0.028, 1.31, 0, 0.012, 0.026, 0.178, iron);
    for (let j = 0; j < 18; j++) {
      const a = (j * pi) / 9;
      line(0.304, 1.281 + 0.092 * cos(a), 0.092 * sin(a), 0.326, 1.282 + 0.092 * cos(a), 0.092 * sin(a), 0.003, brass);
    }
  });
}
// The four corners of the image are stationary on the wall even though
// the port sits just off axis. Give each face length and edge UVs.
function light() {
  const g = (shapes.projection = new T.BufferGeometry());
  const p = [],
    uv = [],
    index = [];
  const frame = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let k = 0; k < 4; k++) {
    const a = frame[k],
      b = frame[(k + 1) % 4];
    for (const [x, y] of [a, b]) p.push(-3.734 + x * 0.046, 1.286 + y * 0.033, -1.584);
    for (const [x, y] of [a, b]) p.push(-3.058 + x * 1.272, 1.594 + y * 0.75, -4.586);
    uv.push(0, 0, 1, 0, 0, 1, 1, 1);
    let i = k * 4;
    index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  index.push(2, 6, 10, 10, 14, 2, 0, 12, 8, 8, 4, 0);
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  add('projection', 0, 0, 0, 1, 1, 1, 0xffffff, 'white', 0, 0, 0, 'projected');
  const r = variation(469);
  for (let j = 0; j < 34; j++) {
    const t = r(0.08, 0.943);
    const x = -3.734 + t * (0.676 + r(-0.922, 0.924)),
      y = 1.286 + t * (0.308 + r(-0.5, 0.5)),
      z = -1.584 - t * 3;
    animateParts(
      x,
      y,
      z,
      (m, t) =>
        m.makeTranslation(
          0.037 * sin(1.52 * t + j),
          0.06 * sin(0.532 * t + j * 1.98),
          0.048 * cos(0.82 * t + j),
        ),
      () => ball(x, y, z, 0.002, 0.002, 0.002, 0xfed894, 'white', 'glow'),
      5,
    );
  }
}
function can(x, y, z, i) {
  const r = i % 2 ? 0.211 : 0.186;
  // A pressed cylindrical shell meets the round rolled seams all the way round.
  const tin = loft('bijouCan', [
    [0, 0], [0, 0.976], [0.005, 1], [0.009, 1], [0.012, 0.99],
    [0.041, 0.99], [0.044, 1], [0.057, 1],
  ], 32);
  add(tin, x, y, z, r, 1, r, 0x90989b, 'white', 0, 0, 0, 'metal');
  for (let j of [0.006, 0.043, 0.057]) ring(x, y + j, z, r, 0.0032, silver, half, 0, 'metal');
  const lid = loft('bijouLid', [
    [0.056, 1], [0.063, 1], [0.064, 0.984], [0.064, 0.926],
    [0.061, 0.908], [0.061, 0.865], [0.064, 0.844], [0.064, 0],
  ], 32);
  add(lid, x, y, z, r, 1, r, i % 2 ? silver : iron, 'white', 0, 0, 0, 'metal');
  ring(x, y + 0.065, z, r * 0.825, 0.0021, silver, half);
  flat(
    'filmGrease' + i,
    [
      'BIJOU   •   1967|LUCA    21  /  7',
      'REEL TWO|NORTH PIER     1958',
      'MARA   •   6.24.67|SAFETY',
      'HUDSON    1978|SNOW     /    4',
      'FERRY   •   12 MAY|KODAK   7222',
    ][i],
    x,
    y + 0.0644,
    z,
    0.219,
    0.092,
    '#ded5bd',
    '#252735',
    'hand:ruth:grease',
    i * 0.61 - 0.612,
  );
}
function film() {
  group(-4.328, 0.001, -2.883, -0.112, () => {
    for (let j = 0; j < 4; j++) can(0, j * 0.066, 0, j);
    group(
      0.212,
      0,
      -0.164,
      -0.55,
      () => {
        line(0, 0.205, 0.011, 0, 0.205, 0.025, 0.203, silver);
        line(0, 0.205, 0.024, 0, 0.205, 0.026, 0.192, 0x74706c);
        ring(0, 0.205, 0.03, 0.197, 0.008, iron);
        paperOnWall(
          'acid',
          'A-D  •  10 / 29|return to cold storage',
          0,
          0.183,
          0.0265,
          0.24,
          0.081,
          '#d9caad',
          '#333332',
          'hand:ruth:felt',
        );
        for (let j = 0; j < 5; j++)
          box(
            -0.073 + j * 0.036,
            0.117,
            0.032,
            0.036,
            0.015,
            0.001,
            [0x1958ba, 0x279cc3, 0x58935c, 0xadc236, 0xf1dc32][j],
          );
      },
      1,
      -0.174,
    );
  });
  // Sprocket holes edge a strip of outtakes standing on its side.
  group(-4.249, 0.00024, -2.501, 0.18, () => {
    const k = 'acetatePrint';
    canvas(k, 416, 605, (c, w, h) => {
      c.fillStyle = '#391e14';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#eead64';
      for (let j of [0, 1])
        for (let i = 0; i < 5; i++) {
          let x = 14 + i * 86,
            y = j === 1 ? 510 : 41;
          c.clearRect(x, y, 36, 48);
        }
      c.fillStyle = '#ffd37e';
      c.font = '24px Courier';
      c.fillText('EASTMAN        35   △  ○', 31, 28);
      c.fillStyle = '#9b744c';
      for (let x = 0; x < 416; x++) {
        let mag = 4 + 7 * Math.sin(x * 0.12) * Math.cos(x / 5) * Math.sin(x * 1.1) + 6 * Math.cos(x * 0.017);
        c.fillRect(x, 120 - mag, 1, 2 * mag);
      }
    });
    // Colour the boards with the transmitted image, stretched away
    // from the projector. The sprocket rails interrupt the light.
    canvas('throughFilm', 512, 146, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      for (let [t, a] of [
        [0, 0],
        [0.2, 0.24],
        [0.72, 0.67],
        [1, 0],
      ])
        g.addColorStop(t, 'rgba(248,158,81,' + a + ')');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-out';
      c.filter = 'blur(4px)';
      for (let j = 0; j < 9; j++) {
        let x = j * 57;
        c.fillStyle = '#0008';
        c.fillRect(x, 0, 6, h);
        c.beginPath();
        c.ellipse(x + 26, 72, 11 + (j % 4), 32, j * 0.227, 0, 7);
        c.fill();
        for (let i = 0; i < 5; i++) c.fillRect(x + i * 11, 116, 7, 12);
      }
    });
    plane(0, 0.00019, -0.041, 0.221, 0.082, 0xffffff, 'throughFilm', 0, -half, 0, 'powder');
    for (let j = 0; j < 9; j++) {
      const step = 0.767,
        start = (j - 4.5) * 0.023,
        end = start + 0.023;
      const z = 0.016 * cos(j * step),
        next = 0.016 * cos((j + 1) * step);
      group((start + end) * 0.5, 0.01751, (z + next) * 0.5, Math.atan2(z - next, 0.023), () => {
        const w = Math.hypot(next - z, 0.023);
        solid(0, 0, 0, w + 0.0035, 0.035, 0.0032);
        plane(0, 0, 0, w + 0.0001, 0.035, white, k, pi, 0, 0, 'paper');
        for (let k of [-1, 1])
          photograph([4, 5, 0, 14, 1, 2, 3, 11, 12][j], 0, -0.0011, k * 0.000076, 0.0201, k === -1 ? pi : 0);
      });
    }
  });
}
function cart() {
  group(-3.822, 0, -1.179, half, () => {
    handhold('projector cart', point(0, 0, 0), point(1, 0, 0), 1.61, 0.667, 0.814, false, 0.153);
    wall(0, 0.788, 0, 1.61, 0.052, 0.667, 0x636462);
    for (let s of [-1, 1])
      for (let k of [-1, 1]) {
        const x = 0.722 * s,
          z = 0.262 * k;
        wall(x, 0.431, z, 0.05, 0.742, 0.049, 0x555c60);
        line(x, 0.061, z - 0.029, x, 0.061, z + 0.029, 0.061, iron);
        line(x, 0.061, z - 0.033, x, 0.061, z + 0.033, 0.022, brass);
      }
    for (let s of [-1, 1]) box(0.77 * s, 0.837, 0, 0.046, 0.099, 0.651, iron);
    machine();
    can(0.55, 0.814, 0.054, 4);
  });
}
// Ethel has tucked her nose inside the loop of her tail.
function cat() {
  group(-1.982, 0.458, -2.187, 0.362, () => {
    const black = 0x1f1d20;
    animateParts(
      0,
      0,
      0,
      (m, t) => m.makeScale(1, 1 + 0.036 * sin(t * 2.21), 1),
      () => {
        ball(-0.044, 0.101, 0.017, 0.446, 0.213, 0.299, black, 'velvet', 'fur');
        ball(0.096, 0.085, 0.022, 0.151, 0.155, 0.239, white, 'velvet', 'fur');
      },
      4,
    );
    ball(-0.174, 0.087, -0.041, 0.182, 0.165, 0.172, black, 'velvet', 'fur');
    const tail = (k) => {
      const a = k * 0.129 + 2.271;
      return [0.248 * cos(a) - 0.017, 0.064 + 0.019 * sin(k * 0.136), 0.166 * sin(a)];
    };
    add(
      pipe(
        'sleepingTail',
        Array.from({ length: 14 }, (_, i) => tail(i * 1.9)),
        0.032,
        43,
        12,
      ),
      0,
      0,
      0,
      1,
      1,
      1,
      black,
      'velvet',
      0,
      0,
      0,
      'fur',
    );
    add(
      pipe('tailTip', [tail(24.6), tail(26.5), tail(27.4)], 0.032, 8, 12),
      0,
      0,
      0,
      1,
      1,
      1,
      white,
      'velvet',
      0,
      0,
      0,
      'fur',
    );
    ball(...tail(27.4), 0.062, 0.062, 0.062, white, 'velvet', 'fur');
    group(
      0.121,
      0.174,
      -0.051,
      2.537,
      () => {
        ball(0, 0, 0, 0.159, 0.146, 0.139, black, 'velvet', 'fur');
        ball(0, -0.014, 0.053, 0.048, 0.075, 0.05, white);
        for (let k of [-1, 1]) {
          const ear = loft(
            'tuxEar',
            [
              [0, 0.035, 0.026],
              [0.026, 0.032, 0.014],
              [0.071, 0.01, 0.006],
              [0.079, 0],
            ],
            16,
          );
          add(ear, 0.044 * k, 0.031, -0.008, 1, 1, 1, black, 'velvet', -0.258, 0, -k * 0.34, 'fur');
          add(ear, 0.052 * k, 0.047, 0.006, 0.62, 0.637, 0.33, 0xb88672, 'white', -0.37, 0, -k * 0.34);
          ball(0.017 * k, -0.029, 0.067, 0.048, 0.036, 0.038, white);
          line(0.023 * k, 0.004, 0.069, 0.048 * k, 0.005, 0.058, 0.0021, 0xa69573, 'twig');
          for (let i = -1; i <= 1; i++)
            line(0.022 * k, -0.024, 0.079, 0.104 * k, -0.018 + i * 0.013, 0.099 - 0.008 * i, 0.00057, white, 'twig');
        }
        ball(0, -0.021, 0.089, 0.017, 0.011, 0.013, 0xa45648);
      },
      1,
      0.263,
    );
  });
}
export function bijou() {
  cart();
  light();
  film();
  cat();
  carpet(0, -1.273, -3.287, 3.321, 2.227, -0.043);
  standardLamp(-0.617, -1.853, 1.636);
  armchair(0.61, -3.641, -1.432, 0x98512d, true);
  group(-1.624, 0, -3.362, pi, () => {
    handhold('walnut table', point(0, 0, 0), point(1, 0, 0), 1.271, 0.597, 0.48, false, 0.226);
    for (let s of [-1, 1])
      for (let k of [-1, 1]) line(0.541 * s, 0.007, 0.223 * k, 0.493 * s, 0.444, 0.187 * k, 0.028, wood, 'twig');
    wall(0, 0.456, 0, 1.271, 0.048, 0.597, wood, 'wood');
    cup(0.471, 0.48, 0.097, 0xc5d8d8, 0.67);
    cup(0.339, 0.48, -0.074, 0xf3dfb4);
    box(-0.106, 0.501, 0.043, 0.478, 0.042, 0.348, 0x493120, 'wood', 0.062);
    // Her report from the booth, and a message taken at the box office.
    jot(
      'bijou1',
      -0.221,
      0.523,
      0.041,
      0.202,
      0.062,
      'form',
      ':Thu. Oct. 29   Projectionist R. Ellison|:2:00   paid 26, passes 2|:7:00   paid 41, passes 2|:Reel 2, splice at 1,410 ft — holding|:Changeover to reel 3 late, 3 sec.|:Turnstile sticking again. Told mgr.',
      { head: 'BIJOU THEATRE|Projection booth|NIGHTLY REPORT' },
    );
    jot(
      'bijou2',
      0.009,
      0.523,
      0.037,
      0.213,
      0.063,
      'phone',
      '\tRuth (booth)|\t10/28\t4:15 p.m.|\tDot — your mother|\tthe chair place|\t—|\tsix programmes for|Mrs. Ferrante. She’ll sit up|front Sat. No need to call.|Gus',
      {
        who: 'gus, bijou box office',
        pen: 'ballpoint',
        draw: (c, w, h, writing) => {
          if (!writing) return;
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(30, 305);
          c.lineTo(44, 319);
          c.moveTo(44, 305);
          c.lineTo(30, 319);
          c.stroke();
        },
      },
    );
    pencil(0.173, 0.481, 0.041, 1.71);
    ball(-0.494, 0.092 + 0.48, 0, 0.169, 0.211, 0.161, 0xa54c19, 'white', 'porcelain');
    pole(-0.494, 0.692, 0, 0.037, 0.116, 0xb25619);
    ring(-0.494, 0.748, 0, 0.039, 0.005, brass, half);
    for (let i = 0; i < 7; i++) {
      let a = i * 2.399,
        x = -0.494 + 0.117 * cos(a),
        z = 0.117 * sin(a),
        h = 0.881 + 0.084 * cos(i * 5.6);
      line(-0.494, 0.655, 0, x, h, z, 0.004, 0x3f5420, 'twig');
      for (let j = 0; j < 23; j++) {
        let b = 2.4 * j,
          d = 0.036 * Math.sqrt(j / 23);
        ball(
          x + d * cos(b),
          h + 0.023 - 0.032 * (j / 23),
          z + d * sin(b),
          0.025,
          0.031,
          0.024,
          j % 2 ? 0xf08319 : 0xfebe29,
        );
      }
    }
  });
  stack([67, 23, 79, 33, 15, 42], -0.178, 0, -2.522, -0.088);
  // Ruth's workprint hangs on the pier between the two sash windows.
  framed(6, -4.802, 1.891, -2.606, 0.691, half, wood, 0.024);
}
