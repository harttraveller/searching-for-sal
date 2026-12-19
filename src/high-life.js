import { radioFace, clothesClip, leadPencil } from './assets/roof-hardware.js';
import { loft } from './assets/profiles.js';
import * as T from 'three';
import { winterNest, plume } from './lint.js';
import {
  canvas,
  shapes,
  section,
  box,
  wall,
  add,
  pi,
  solid,
  group,
  pole,
  line,
  plane,
  ball,
  ring,
  animateParts,
} from './render.js';
import { label, cream, iron, brass } from './block.js';
import { variation } from './street-trees.js';
import { laundry } from './drying.js';
import { blade, potPlant } from './vines.js';
import { eased } from './edges.js';

const { sin, cos } = Math;
const silver = 0x918d80,
  elm = 0xa27a4d,
  copper = 0x664737;
// The edge of the first pillowcase has come loose over the lip.
// Only a visitor below the basket can read the owner's stitched name.
function washday() {
  // Whole folded garments, with round turns and a pair of overlapping hems.
  const roll = loft(
    'foldedLinen',
    [
      [-0.53, 0],
      [-0.5, 0.74],
      [-0.38, 0.95],
      [-0.17, 1],
      [0.06, 0.99],
      [0.22, 0.96],
      [0.22, 0.88],
      [0.25, 0.91],
      [0.28, 0.95],
      [0.39, 0.92],
      [0.52, 0.69],
      [0.58, 0],
    ],
    32,
  );
  const g = shapes[roll];
  if (!g.userData.hem) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const crease = 0.103 * sin(x * 12 + z * 2) + 0.07 * sin(z * 9 - 3 * x) + 0.09 * x * z;
      p.setXYZ(
        i,
        Math.sign(x) * Math.sqrt(Math.abs(x)) + 0.03 * sin(z * 7),
        y + crease,
        Math.sign(z) * Math.sqrt(Math.abs(z)) + 0.049 * sin(11 * x + y),
      );
    }
    g.computeVertexNormals();
    g.userData.hem = true;
  }
  for (let j = 0; j < 7; j++) {
    const col = [0x748fa7, 0xc09b70, 0xabbca8, 0xaaa397, 0x943627, 0x567772, 0xeddccc][j];
    add(
      roll,
      j % 2 ? 0.131 : -0.125,
      0.084 + Math.floor(j / 2) * 0.064,
      0.01 * cos(j),
      0.146,
      0.077,
      0.158,
      col,
      'clothtowel',
      0.057 * cos(j),
      0.12 * sin(j),
      0.046 * cos(j),
    );
  }
  canvas(
    'hemByrne',
    384,
    768,
    (c, w, h) => {
      const r = variation(116);
      c.fillStyle = '#ffedd2';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < w; j++) {
        c.fillStyle = j % 3 ? '#5636250e' : '#79594919';
        c.fillRect(j, 0, 0.817, h);
        c.fillRect(0, j * 2, w, 0.7);
      }
      c.fillStyle = '#953421';
      c.fillRect(0, h - 27, w, 4);
      c.fillRect(0, h - 19, w, 7);
      c.strokeStyle = '#7e3226';
      c.font = 'italic 24px Georgia,serif';
      c.lineWidth = 1.57;
      c.setLineDash([2, 1]);
      c.strokeText('F. Byrne', w - 106, h - 41);
      for (let j = 0; j < 184; j++) {
        c.fillStyle = r() < 0.5 ? '#5947363a' : '#f6efdc';
        c.fillRect(r(0, w), r(0, h), r(1, 3), r(1, 4));
      }
    },
    false,
    133000,
  );
  const sheet = (shapes.byrne = new T.PlaneGeometry(1, 1, 44, 63));
  const a = sheet.attributes.position;
  const path = new T.CatmullRomCurve3(
    [
      [0, 0.316, -0.14],
      [0, 0.323, 0.116],
      [0, 0.316, 0.211],
      [0, 0.238, 0.235],
      [0, 0.074, 0.241],
    ].map((v) => new T.Vector3(...v)),
  );
  for (let j = 0; j < a.count; j++) {
    const u = a.getX(j),
      v = 0.5 - a.getY(j),
      t = path.getTangent(v),
      q = path.getPoint(v);
    const amp =
      (0.24 + 0.71 * v * v) * (0.015 * sin(27 * u + 3 * v) + 0.011 * cos(16 * u - 2 * v) + 0.004 * sin(42 * u - 4 * v));
    a.setXYZ(
      j,
      u * 0.287 - 0.089 + 0.035 * sin(v * 3) + 0.021 * v,
      q.y + t.z * amp - 0.023 * u * sin(4 * v),
      q.z - t.y * amp,
    );
  }
  sheet.computeVertexNormals();
  add('byrne', 0, 0, 0, 1, 1, 1, 0xffffff, 'hemByrne');
}
function springPin(x, z, a) {
  group(x, 0, z, a, () => {
    group(0, 0.0087, 0, 0, clothesClip, 0.88, 0, -pi / 2);
  });
}
function basket() {
  group(1.724, 0, -3.53, 0.217, () => {
    eased(0, 0.029, 0, 0.613, 0.054, 0.373, cream);
    solid(0, 0.141, 0, 0.62, 0.251, 0.381);
    for (let s of [-1, 1]) {
      for (let i = 0; i <= 14; i++) box(0.042 * i - 0.294, 0.171, s * 0.191, 0.018, 0.26, 0.02, cream);
      for (let i = 0; i <= 8; i++) box(0.305 * s, 0.171, i * 0.044 - 0.174, 0.02, 0.26, 0.018, cream);
      for (let h of [0.107, 0.168, 0.245, 0.298]) {
        box(0, h, 0.191 * s, 0.646, 0.019, 0.024, cream);
        box(0.309 * s, h, 0, 0.032, 0.019, 0.381, cream);
      }
      box(s * 0.31, 0.277, 0, 0.047, 0.044, 0.142, 0x426250);
    }
    washday();
    springPin(-0.479, 0.097, 0.351);
    springPin(0.185, 0.344, -0.274);
    springPin(0.239, 0.39, 1.423);
  });
}
// The watchmaker's bench cloth goes out to dry above the yard.
function sparrow() {
  group(3.854, 0, -2.855, 0, () => {
    for (let j = -3; j <= 3; j++) {
      box(0, 0.244, j * 0.139, 1.067, 0.042, 0.123, elm, 'wood');
      for (let s of [-1, 1]) pole(0.419 * s, 0.266, j * 0.139, 0.008, 0.006, iron);
    }
    for (let s of [-1, 1]) wall(0.479 * s, 0.116, 0, 0.087, 0.236, 0.969, copper, 'wood');
    solid(0, 0.242, 0, 1.071, 0.041, 0.977);
    group(-0.107, 0, 0.103, -0.236, winterNest);
    plume(0.232, 0.0004, 0.234, -0.326, 0.16, 0.059, 0x837e79);
  });
}
function ballGame() {
  group(4.333, 0.035, -1.634, -0.746, () => {
    ball(0, 0, 0, 0.069, 0.069, 0.069, 0xc2cc59, 'stone');
    for (let i = 0; i < 30; i++) {
      const p = (t) => {
        const a = t * pi * 2,
          b = 0.61 * sin(a * 2);
        return [0.0344 * cos(b) * sin(a), 0.0344 * sin(b), 0.0344 * cos(a) * cos(b)];
      };
      line(...p(i / 30), ...p((i + 1) / 30), 0.00125, cream, 'twig');
    }
  });
  // An old red bottle cap, with the scoring visible on the liner.
  group(3.774, 0, -1.944, 0.05, () => {
    pole(0, 0.0016, 0, 0.015, 0.003, 0xecdfaf);
    for (let i = 0; i < 21; i++) {
      const a = (i * 2 * pi) / 21;
      box(0.015 * sin(a), 0.004, 0.015 * cos(a), 0.004, 0.009, 0.002, 0xb33926, 'white', a, 0.243);
    }
    plane(
      0,
      0.0033,
      0,
      0.019,
      0.013,
      0xffffff,
      label('soda', '2¢', '#eadab7', '#af2627', 'Georgia', 1.5),
      0,
      -pi / 2,
      0,
      'sign',
    );
  });
}
function oldChair() {
  group(-3.188, 0, -3.897, 1.16, () => {
    for (let s of [-1, 1]) {
      line(s * 0.297, 0.024, 0.146, s * 0.297, 0.983, -0.135, 0.019, silver);
      line(s * 0.265, 0.023, 0.009, s * 0.265, 0.651, 0.143, 0.019, silver);
    }
    for (const s of [-1, 1]) {
      // Offset inner legs ride on a transverse pin through the crossing.
      line(s * 0.246, 0.291, 0.066, s * 0.32, 0.291, 0.066, 0.011, iron);
      for (const x of [0.281, 0.317, 0.321])
        line(s * x, 0.291, 0.066, s * (x + 0.004), 0.291, 0.066, x > 0.32 ? 0.012 : 0.023, brass);
      line(s * 0.265, 0.65, 0.143, s * 0.297, 0.715, -0.057, 0.011, silver);
      for (const [u, y, z] of [
        [0.265, 0.65, 0.143],
        [0.297, 0.715, -0.057],
      ])
        line(s * (u - 0.023), y, z, s * (u + 0.024), y, z, 0.009, brass);
      ball(s * 0.265, 0.022, 0.009, 0.043, 0.043, 0.043, iron);
    }
    line(-0.265, 0.65, 0.143, 0.265, 0.65, 0.143, 0.019, silver);
    for (let i = 0; i < 5; i++)
      box(0, 0.318 + i * 0.069, 0.069 + i * 0.015, 0.516, 0.061, 0.019, i === 2 ? cream : 0x426858, 'white', 0, 0.21);
    for (let k of [0.039, 0.197, 0.517, 0.913]) {
      line(-0.308, k + 0.051, 0.146 - k * 0.28, 0.309, k + 0.051, 0.146 - k * 0.28, 0.021, silver);
      box(0, k, 0.141 - k * 0.28, 0.597, 0.087, 0.035, k < 0.5 ? 0x35493d : 0x426858, 'white', 0, -0.263);
    }
    solid(0, 0.501, 0, 0.566, 0.974, 0.223);
  });
}
// Mike is keeping score by ear. A roof aerial is pointed at a different
// borough from the one picked out in the miniature schedule.
function receiver() {
  group(2.401, 0, -3.586, -0.163, () => {
    wall(0, 0.173, 0, 0.768, 0.342, 0.524, 0x524239, 'wood');
    for (let s of [-1, 1])
      for (let k = 0; k < 2; k++) box(0.359 * s, 0.05 + k * 0.248, 0.267, 0.045, 0.051, 0.029, brass);
    eased(-0.142, 0.473, -0.067, 0.337, 0.241, 0.149, 0x6b452c, 0, 0, 0, 'lit', 'wood');
    group(-0.142, 0.473, 0.01, 0, () => radioFace(0xd7b277), 1.11);
    for (const x of [-0.278, -0.006]) for (const z of [-0.11, -0.028]) pole(x, 0.349, z, 0.012, 0.014, iron);
    line(-0.248, 0.578, -0.106, -0.471, 1.205, -0.236, 0.005, silver, 'twig');
    plane(
      0.15,
      0.345,
      0.114,
      0.244,
      0.198,
      0xffefa7,
      label(
        'scores',
        '1969    WORLD   SERIES|BATTER     1   2   3   4   5| H.   ///   x    o    /    x| R.    o   o    //   x    /',
        '#e8d5ad',
        '#252732',
        'Georgia',
        1.31,
      ),
      0,
      -pi / 2,
      -0.076,
      'sign',
    );
    group(0.258, 0.351, 0.012, 0.225, () => leadPencil(0xe0a21b), 1, pi / 2);
  });
}
export function roofLife(id) {
  switch (id) {
    case 0:
      ballGame();
      break;
    case 1: {
      laundry(0.178, 2.206, -2.003, 0.093, 7.148, [
        [-2.306, 0.718, 1.03, 'jeans'],
        [-0.589, 2.194, 1.511, 'geese'],
        [1.251, 0.765, 0.782, 'towel'],
        [2.468, 1.194, 0.869, 'shirt'],
      ]);
      section(-1, false, 'deck', basket);
      break;
    }
    case 2:
      plume(-2.766, 0.00028, -3.632, 0.521, 0.164, 0.047, 0xa59c8e);
      break;
    case 3: {
      laundry(-1.927, 2.449, -3.267, pi / 2, 4.522, [
        [-1.427, 1.008, 0.739, 'shirt', 0xa5b7cb],
        [-0.228, 0.651, 0.811, 'check'],
        [0.973, 0.815, 0.823, 'towel'],
      ]);
      oldChair();
      break;
    }
    case 4: {
      for (let k = 0; k < 4; k++)
        potPlant(
          -2.933 + 0.683 * k,
          0,
          -5.052,
          0.201,
          0.423 + k * 0.09,
          524 + k,
          k % 2 ? 0x938866 : 0x75523d,
        );
      break;
    }
    case 5:
      receiver();
      break;
    case 7:
      sparrow();
      break;
  }
}
