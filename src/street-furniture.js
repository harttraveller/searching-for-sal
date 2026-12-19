import { rampHeight } from './curb.js';
import {
  pi,
  animateParts,
  add,
  plane,
  group,
  box,
  line,
  ring,
  pole,
  solid,
  canvas,
  lettering,
  ball,
  shapes,
} from './render.js';
import { label, cream, iron, brass } from './block.js';
import { eased } from './edges.js';
import { postDoor, lodged } from './streetworks/post.js';
import { meterWorks } from './streetworks/meter.js';
import { benchAndBasket } from './streetworks/bench.js';
import { touch } from './touch.js';
import { leadAndBowl } from './streetworks/lead.js';
import * as T from 'three';
import { standpipeCap } from './street-answers/fittings.js';
const { cos, sin } = Math;
const steel = 0xb5b5ac,
  dark = 0x242328,
  green = 0x345450;
function mailbox() {
  group(10.381, 0, 14.054, 1.296, () => {
    // The pickup is after the five o'clock shift. The side of the blue
    // box facing the curb carries the time as well as the front.
    const blue = 0x23528d;
    solid(0, 0.759, 0, 0.627, 0.952, 0.561);
    for (let s of [-1, 1]) {
      for (let t of [-1, 1]) {
        box(0.256 * s, 0.178, 0.197 * t, 0.069, 0.356, 0.073, blue);
        solid(0.256 * s, 0.176, 0.197 * t, 0.071, 0.352, 0.072);
        box(0.256 * s, 0.023, 0.197 * t, 0.133, 0.046, 0.137, 0x50525d);
      }
      box(0, 0.314, 0.223 * s, 0.548, 0.135, 0.027, blue);
      for (let j = 0; j < 8; j++)
        ball(0.294 * s, 0.527 + 0.058 * j, 0.252, 0.037, 0.021, 0.024, 0x8aa2bb, 'white', 'alloy');
    }
    eased(0, 0.711, 0, 0.64, 0.799, 0.513, blue);
    add('hub', 0, 1.036, 0, 0.513, 0.646, 0.513, blue, 'white', 0, 0, pi / 2);
    for (let s of [-1, 1]) {
      ring(0.318 * s, 1.036, 0, 0.244, 0.013, blue, 0, pi / 2);
      box(0.313 * s, 0.701, 0, 0.023, 0.696, 0.519, blue);
    }
    // The curb side is where the carrier empties the box. Set the
    // pressed door inside a folded flange with two dog-leg hinges.
    eased(0, 0.691, -0.257, 0.545, 0.654, 0.017, 0x102d50);
    eased(0, 0.691, -0.267, 0.526, 0.635, 0.019, blue);
    for (const y of [0.485, 0.891]) {
      box(0.226, y, -0.281, 0.097, 0.043, 0.012, 0x224775);
      pole(0.267, y, -0.284, 0.013, 0.086, 0x45648d);
      for (const t of [-1, 1]) {
        pole(0.267, y + t * 0.019, -0.284, 0.014, 0.004, 0x182e48);
        add('pole', 0.204 + t * 0.013, y, -0.288, 0.012, 0.006, 0.012, steel, 'white', pi / 2);
      }
    }
    box(-0.198, 0.68, -0.279, 0.085, 0.113, 0.009, 0x1d385a);
    line(-0.198, 0.68, -0.283, -0.198, 0.68, -0.297, 0.028, steel);
    line(-0.198, 0.68, -0.297, -0.198, 0.68, -0.3, 0.018, 0x7b786b);
    box(-0.198, 0.68, -0.301, 0.005, 0.022, 0.003, dark);
    for (const y of [0.608, 0.752]) {
      line(-0.089, y, -0.272, -0.089, y, -0.318, 0.009, 0x456793);
      line(-0.089, y, -0.276, -0.089, y, -0.283, 0.018, 0x172e4f);
    }
    line(-0.089, 0.601, -0.318, -0.089, 0.759, -0.318, 0.011, 0x365789);
    lettering(
      'collection',
      342,
      354,
      '#d7dbcf',
      '#172b46',
      (c) => {
        c.textAlign = 'center';
        c.font = 'bold 39px Arial';
        c.fillText('COLLECTION', 171, 52);
        c.fillRect(23, 72, 296, 2);
        for (const [k, l] of [
          'HUDSON & CHARLES  0287',
          'MON – FRI',
          '5:30 PM',
          'SAT     1:00 PM',
          'SUN & HOLIDAYS  NONE',
        ].entries()) {
          c.font = k === 2 ? 'bold 74px Arial' : 'bold 29px Arial';
          c.fillText(l, 171, [113, 155, 229, 281, 326][k], 286);
        }
      },
      71322,
    );
    for (let s of [0, 1]) {
      plane(
        -s * 0.328,
        0.642,
        (1 - s) * 0.26,
        0.224,
        0.232,
        0xffffff,
        'collection',
        (-pi / 2) * s,
        0,
        0,
        'label',
      );
    }
    // The chute behind the door: a dark throat with a lip and a baffle.
    box(0, 0.935, 0.278, 0.524, 0.099, 0.054, dark);
    box(0, 0.886, 0.262, 0.5, 0.012, 0.05, 0x3a3d44, 'white', 0, 0.35);
    box(0, 0.829, 0.258, 0.359, 0.028, 0.01, steel);
    // The pull-down door turns on its lower edge, handle and hood with it.
    postDoor([0, 0.874, 0.312], () => {
      box(0, 0.934, 0.312, 0.53, 0.118, 0.012, blue);
      box(0, 0.962, 0.319, 0.546, 0.052, 0.096, blue, 'white', 0, -0.227);
      for (let x of [-0.276, 0.276]) line(x, 0.941, 0.282, x, 0.851, 0.329, 0.013, steel);
      line(-0.28, 0.85, 0.33, 0.28, 0.85, 0.33, 0.016, steel);
    });
    lodged([0, 0.93, 0.29], [0.04, 0.0015, 0.64]);
    plane(
      0,
      1.062,
      0.26,
      0.358,
      0.061,
      0xffffff,
      label('letterSlot', 'U.S. MAIL', '#28477a', '#fff5e2', 'Arial', 5.8),
      0,
      0,
      0,
      'label',
    );
  });
}
function regulations(x, z, side, meter) {
  group(x, 0, z, (side * pi) / 2, () => {
    pole(0, 1.497, 0, 0.041, 2.994, green);
    solid(0, 1.495, 0, 0.092, 2.99, 0.092);
    pole(0, 0.059, 0, 0.104, 0.118, iron);
    for (let k = 0; k < 52; k++)
      add('pole', 0, 0.176 + 0.038 * k, 0.039, 0.012, 0.009, 0.012, 0x171916, 'white', pi / 2);
    // Both signs bolt to the pavement side of the post, just clear of its face.
    box(0, 2.655, 0.05, 0.459, 0.641, 0.017, steel);
    plane(0, 2.655, 0.059, 0.451, 0.631, 0xffffff, 'streetClean', 0, 0, 0, 'sign');
    for (const j of [2.424, 2.956]) add('nut', 0, j, 0.062, 0.015, 0.009, 0.015, iron, 'white', pi / 2);
    if (meter) {
      box(0, 2.098, 0.05, 0.449, 0.441, 0.018, green);
      plane(
        0,
        2.098,
        0.06,
        0.433,
        0.421,
        0xffffff,
        label('parking', '2 HOUR|METERED|8 am – 7 pm|MON – SAT', '#e9e5da', '#1d573f', 'Arial', 1.1),
      );
    }
  });
}
function munimeter() {
  group(1.015, 0, -13.524, -pi / 2, () => {
    const blue = 0x194576;
    solid(0, 0.867, 0, 0.417, 1.745, 0.294);
    eased(0, 0.721, 0, 0.401, 1.442, 0.276, 0x404749);
    eased(0, 1.249, 0.006, 0.448, 0.745, 0.322, blue);
    eased(0, 1.329, 0.173, 0.357, 0.509, 0.049, dark);
    plane(
      0,
      1.442,
      0.199,
      0.286,
      0.153,
      0xffffff,
      label('platePay', 'Pay by plate|HUDSON  105192|$5.00 / hr', '#b2ca9f', '#27362b', 'Arial', 1.73),
      0,
      0,
      0,
      'display',
    );
    // Print the key legends as one sheet and retain the key travel relief.
    canvas(
      'plateKeys',
      960,
      284,
      (c, w, h) => {
        const keys = '1234567890QWERTYUIOPASDFGHJKLZXCVBNM';
        c.font = 'bold 48px Arial';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#1d2729';
        for (let k = 0; k < 36; k++)
          c.fillText(keys[k], (w * ((k % 12) + 0.5)) / 12, (h * (Math.floor(k / 12) + 0.5)) / 3);
      },
      false,
      153000,
    );
    for (let k = 0; k < 36; k++)
      box(0.028 * ((k % 12) - 5.5), 1.324 - 0.031 * Math.floor(k / 12), 0.205, 0.024, 0.023, 0.014, steel);
    plane(0, 1.293, 0.2127, 0.336, 0.093, 0xffffff, 'plateKeys', 0, 0, 0, 'sign');
    for (const s of [-1, 1]) {
      const col = s < 0 ? 0x397556 : 0xad412b;
      box(s * 0.12, 1.228, 0.205, 0.06, 0.025, 0.014, col);
      plane(
        s * 0.12,
        1.228,
        0.213,
        0.054,
        0.022,
        0xffffff,
        label('payControl' + s, s < 0 ? 'OK' : 'DEL', s < 0 ? '#27693c' : '#a43424', '#f6eed9', 'Arial', 2.24),
        0,
        0,
        0,
        'sign',
      );
    }
    box(0, 1.226, 0.201, 0.134, 0.019, 0.007, 0x0b1114);
    for (let j = 0; j < 4; j++) box(0.047 - j * 0.031, 1.226, 0.205, 0.017, 0.012, 0.002, 0x604935);
    box(-0.031, 1.151, 0.206, 0.19, 0.015, 0.018, iron);
    for (let x of [-0.12, 0.12]) ball(x, 1.197, 0.199, 0.033, 0.033, 0.028, x > 0 ? 0x267d47 : 0xb2391b);
    eased(0, 1.712, 0, 0.438, 0.207, 0.303, blue);
    plane(
      0,
      1.701,
      0.154,
      0.373,
      0.176,
      0xffffff,
      label('payCode', 'P  |  105192', '#224679', '#fffced', 'Arial', 2.33),
    );
    box(0, 1.845, -0.008, 0.498, 0.036, 0.353, iron, 'white', 0, 0.205);
    box(0, 1.867, -0.008, 0.478, 0.01, 0.334, 0x161e33, 'white', 0, 0.205);
    for (let j = -3; j < 4; j++) box(j * 0.06, 1.875, -0.007, 0.004, 0.002, 0.323, steel, 'white', 0, 0.205);
    box(0, 0.664, 0.143, 0.312, 0.259, 0.012, iron);
    plane(
      0,
      0.678,
      0.151,
      0.276,
      0.194,
      0xffffff,
      label('311Service', 'REPORT PROBLEMS|DIAL 311', '#e5dcbd', '#242231', 'Arial', 1.53),
    );
    meterWorks();
  });
}
function stripped() {
  group(10.3, 0, -14.439, -pi / 2, () => {
    const paint = 0x844235;
    pole(0, 0.482, 0, 0.04, 0.91, steel, 'white', 'alloy');
    pole(0, 0.038, 0, 0.091, 0.076, iron);
    ring(0, 0.581, 0, 0.348, 0.028, steel, 0, 0, 'alloy');
    solid(0, 0.489, 0, 0.084, 0.978, 0.099);
    const frame = [
      [-0.386, 0.565],
      [0.174, 0.649],
      [0.333, 0.191],
      [-0.124, 0.091],
      [-0.524, 0.213],
    ];
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [1, 3],
      [0, 3],
    ]) {
      const [x, y] = frame[a],
        [X, Y] = frame[b];
      line(x, y, 0.109, X, Y, 0.109, 0.017, paint);
    }
    for (const side of [-1, 1]) {
      const z = 0.109 + side * 0.059;
      for (const k of [0, 3]) {
        const [x, y] = frame[k];
        line(x, y, 0.109 + side * 0.018, -0.524, 0.213, z, 0.012, paint);
      }
      ring(-0.524, 0.213, z, 0.014, 0.006, iron);
      line(-0.39, 0.592, 0.109 + side * 0.018, -0.386, 0.565, 0.109 + side * 0.018, 0.021, paint);
      line(-0.124, 0.098, 0.109 + side * 0.057, -0.204, 0.105, 0.109 + side * 0.057, 0.009, iron);
    }
    for (let j = 0; j < 5; j++) {
      const a = (j * 2 * pi) / 5;
      line(-0.124, 0.103, 0.177, -0.124 + 0.086 * sin(a), 0.103 + 0.086 * cos(a), 0.177, 0.006, steel);
    }
    line(-0.386, 0.566, 0.109, -0.409, 0.622, 0.109, 0.014, iron);
    ring(-0.409, 0.623, 0.109, 0.016, 0.004, steel, pi / 2 + 0.32);
    line(0.165, 0.662, 0.109, 0.417, 0.038, 0.109, 0.01, iron);
    line(0.253, 0.424, 0.107, 0.456, 0.028, 0.121, 0.011, paint);
    add('pole', -0.124, 0.102, 0.106, 0.061, 0.163, 0.061, iron, 'white', pi / 2);
    ring(-0.124, 0.103, 0.177, 0.091, 0.005, steel, 0, 0, 'metal');
    ring(-0.261, 0.603, 0.043, 0.134, 0.014, dark, pi / 2);
    // The lock answers a hand, and so does the back of the tag.
    touch(-0.261, 0.603, 0.06, 0.09, 1.4, 'Try the lock', (audio, notify) => {
      audio.hand('locked');
      notify('The shackle turns a little in the hoop and stops. The keyway is filled flush with glue.', 3200);
    }).arm = true;
    touch(0.001, 0.688, 0.06, 0.06, 1.3, 'Turn the tag over', (audio, notify) => {
      audio.hand('paper');
      notify(
        'On the back, in marker: DSNY · DERELICT · TAGGED 10/19 · REMOVAL ON OR AFTER 11/2. Initials, and a badge number, 4471.',
        4200,
      );
    }).arm = true;
    box(-0.311, 0.624, 0.137, 0.216, 0.027, 0.043, 0xdba549, 'white', 0.248);
    for (let j = -1; j <= 1; j++) solid(0.228 * j, 0.323, 0.109, 0.223, 0.548, 0.084);
    plane(
      0.001,
      0.688,
      0.049,
      0.115,
      0.044,
      0xffffff,
      label('impound', 'NOTICE|14 DAYS', '#f19533', '#302719', 'Arial', 2.31),
      0,
      0,
      -0.19,
    );
  });
}
function standpipe(x, z) {
  group(x, 0, z, -pi / 2, () => {
    const red = 0x9f3523;
    add('pole', 0, 0.603, 0.367, 0.328, 0.248, 0.328, red, 'white', pi / 2);
    add('pole', 0, 0.603, 0.478, 0.223, 0.174, 0.223, 0x92613c, 'white', pi / 2, 0, 0, 'metal');
    box(0, 0.839, 0.406, 0.318, 0.12, 0.091, red);
    plane(
      0,
      0.839,
      0.453,
      0.31,
      0.114,
      0xffffff,
      label('FDC', 'FIRE DEPT.|STANDPIPE', '#8d241e', '#fff5e1', 'Arial', 2.71),
    );
    for (const s of [-1, 1]) {
      group(s * 0.061, 0.603, 0.474, s * 0.654, () => {
        add('pole', 0, 0, 0.076, 0.175, 0.195, 0.175, 0xb49862, 'white', pi / 2, 0, 0, 'alloy');
        ring(0, 0, 0.151, 0.088, 0.009, brass, 0, 0, 'alloy');
        // One cap of each pair comes off: src/street-answers/fittings.js.
        const cap = (s > 0 ? standpipeCap : (b) => b())(() => {
          add('pole', 0, 0, 0.181, 0.171, 0.026, 0.171, red, 'white', pi / 2);
          box(0, 0, 0.208, 0.047, 0.047, 0.031, brass);
        });
        // Two straight runs and a half-circle. Equal distances along this
        // path keep the links interlocked through the cap's pull and drop.
        const length = 0.568,
          links = 30;
        shapes.fdcLink ??= new T.TorusGeometry(1, 0.19, 5, 14);
        const ease = (t) => t * t * (3 - 2 * t);
        const pose = (m, d, t) => {
          const out = Math.min(1, 3 * t),
            drop = Math.max(0, 1.5 * t - 0.5),
            turn = 1.2 * drop;
          const y0 = -0.083 * cos(turn) - 0.17 * drop;
          const z0 = 0.19 - 0.083 * sin(turn) + 0.06 * out + 0.04 * drop;
          const y1 = -0.083,
            z1 = 0.042;
          const r = (z0 - z1) / 2,
            bottom = (y0 + y1 + pi * r - length) / 2;
          const q = d - (y0 - bottom);
          if (q < 0) m.makeRotationX(0).setPosition(0, y0 - d, z0);
          else if (q > pi * r) m.makeRotationX(pi).setPosition(0, y1 - length + d, z1);
          else m.makeRotationX(q / r).setPosition(0, bottom - r * sin(q / r), z1 + r + r * cos(q / r));
        };
        for (let j = 0; j < links; j++) {
          const d = (length * j) / (links - 1);
          const link = () =>
            add('fdcLink', 0, 0, 0, 0.008, 0.0121, 0.008, 0xa89062, 'white', 0, ((j % 2) * pi) / 2, 0, 'metal');
          if (cap) animateParts(0, 0, 0, (m) => pose(m, d, ease(ease(cap.state.s))), link, 8);
          else {
            const m = new T.Matrix4();
            pose(m, d, 0);
            group(0, m.elements[13], m.elements[14], 0, link, 1, Math.atan2(m.elements[6], m.elements[5]));
          }
        }
      });
    }
    solid(0, 0.592, 0.471, 0.443, 0.31, 0.289);
  });
}
export function publicWorks() {
  lettering('streetClean', 321, 458, '#e9e7d7', '#a72b26', (c) => {
    c.strokeRect(7, 7, 307, 445);
    c.font = 'bold 51px Arial';
    c.textAlign = 'center';
    c.fillText('NO PARKING', 160, 73, 291);
    c.font = 'bold 42px Arial';
    c.fillText('9 – 10:30 AM', 160, 267, 279);
    c.fillText('TUES & FRI', 160, 321, 293);
    c.lineWidth = 9;
    c.beginPath();
    c.arc(159, 157, 69, 0, 2 * pi);
    c.stroke();
    c.beginPath();
    c.moveTo(123, 192);
    c.lineTo(193, 120);
    c.stroke();
    for (let k = 0; k < 8; k++) {
      c.beginPath();
      c.moveTo(132, 179);
      c.lineTo(92 + 6 * k, 171 + k * 5);
      c.stroke();
    }
    c.fillRect(36, 391, 246, 13);
    for (let s of [-1, 1])
      for (let j = 0; j < 4; j++) {
        c.save();
        c.translate(155 + s * 129, 398);
        c.rotate(pi / 4 + (j * pi) / 2);
        c.fillRect(-13, -13, 26, 26);
        c.restore();
      }
  });
  regulations(1.022, 7.987, -1, true);
  regulations(10.274, -1.749, 1, false);
  munimeter();
  mailbox();
  stripped();
  for (let z of [6.72, -13.29]) standpipe(15.35, z);
  benchAndBasket();
  leadAndBowl();
}

export function curbFlag(side, k, c) {
  const z = 1.91 * k,
    x = side ? 9.64 : 1.66,
    d = side ? 1 : -1,
    t = k > 0 ? -1 : 1;
  const u = side ? 1.91 : 1.945;
  const g = (shapes['ramp' + side + k] = new T.BoxGeometry(u, 0.166, 1.901, 16, 1, 26));
  const p = g.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const a = d * p.getX(j) + u * 0.5,
      v = p.getZ(j);
    if (p.getY(j) > 0) p.setY(j, rampHeight(a, z + v));
    else p.setY(j, -0.154);
  }
  g.computeVertexNormals();
  add('ramp' + side + k, x + d * u * 0.5, 0, z, 1, 1, 1, c, 'stone', 0, 0, 0, 'ground');
  const dz = z + 0.21 * t;
  const warning = side ? 0xa05c41 : 0xb37142;
  const angle = d * Math.atan(0.118 / 1.547);
  box(
    x + d * 0.326,
    rampHeight(0.326, z) + 0.0017,
    dz,
    0.55,
    0.006,
    1.136,
    warning,
    'white',
    0,
    0,
    angle,
    'metal',
  );
  shapes.dome ??= new T.CylinderGeometry(0.008, 0.013, 0.0054, 9);
  for (let a = 0; a < 10; a++)
    for (let b = 0; b < 19; b++) {
      const distance = 0.092 + 0.052 * a;
      add(
        'dome',
        x + d * distance,
        rampHeight(distance, z) + 0.007,
        dz + (b - 9) * 0.052,
        1,
        1,
        1,
        (a + b) % 4 ? 0xb67049 : 0xbd8667,
        'white',
        0,
        0,
        angle,
        'metal',
      );
    }
}
// One texture contains all phases. The signal faces across Hudson, where
// the film barricade and the trench have stopped traffic. No per-frame
// canvas uploads, even on the countdown.
function signalArt() {
  canvas(
    'walkDial',
    688,
    1024,
    (c, w, h) => {
      c.fillStyle = '#121513';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 16; j++) {
        c.save();
        c.translate(172 * (j % 4), 256 * Math.floor(j / 4));
        c.lineCap = 'round';
        c.lineWidth = 11;
        if (j === 0) {
          c.strokeStyle = c.fillStyle = '#fdfcf0';
          c.beginPath();
          c.arc(98, 43, 15, 0, 2 * pi);
          c.fill();
          c.beginPath();
          c.moveTo(93, 77);
          c.lineTo(82, 133);
          c.lineWidth = 31;
          c.stroke();
          c.lineWidth = 17;
          for (const a of [
            [86, 85, 52, 107, 46, 134],
            [94, 84, 106, 114, 137, 125],
            [82, 128, 73, 174, 46, 212],
            [82, 128, 114, 174, 118, 215],
          ]) {
            c.beginPath();
            c.moveTo(a[0], a[1]);
            c.lineTo(a[2], a[3]);
            c.lineTo(a[4], a[5]);
            c.stroke();
          }
        } else {
          c.strokeStyle = c.fillStyle = '#ff5516';
          c.translate(0, j === 15 ? 46 : 0);
          c.beginPath();
          c.ellipse(93, 99, 36, 49, 0, 0, 2 * pi);
          c.fill();
          for (let k = 0; k < 4; k++) {
            c.beginPath();
            c.moveTo(63 + 20 * k, 97);
            c.lineTo(63 + 20 * k, 19 + (k === 1 ? 0 : k === 0 ? 22 : 11 * k));
            c.stroke();
          }
          c.lineWidth = 15;
          c.beginPath();
          c.moveTo(40, 72);
          c.lineTo(76, 128);
          c.stroke();
          if (j !== 15) {
            c.font = 'bold 77px Arial';
            c.textAlign = 'center';
            c.fillText(String(j), 86, 232);
          }
        }
        c.restore();
      }
    },
    false,
    212000,
  );
}
export function walkHead(x, z, s) {
  if (x < 2 && z < 0) signalArt();
  group(x, 2.641, z, (-s * pi) / 2, () => {
    // Split mast collars and a bolted yoke carry the lantern.
    const yellow = 0xd59129, ochre = 0xa95e18;
    for (const s of [-1, 1]) {
      box(0, 0.086 * s, 0, 0.177, 0.047, 0.179, 0x736e66);
      box(0, 0.086 * s, 0.131, 0.066, 0.043, 0.099, steel);
      add('pole', 0, 0.086 * s, -0.095, 0.031, 0.016, 0.031, dark, 'white', pi / 2);
    }
    eased(0, 0, 0.17, 0.262, 0.436, 0.056, ochre);
    eased(0, 0, 0.256, 0.417, 0.648, 0.149, yellow);
    for (let i = -3; i <= 3; i++)
      box(0, i * 0.04, 0.139, 0.2, 0.014, 0.019, yellow, 'white', 0, 0.29);
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        add('pole', 0.154 * s, 0.283 * t, 0.342, 0.018, 0.011, 0.018, steel, 'white', pi / 2);
        add('pole', 0.17 * s, 0.259 * t, 0.178, 0.024, 0.019, 0.024, ochre, 'white', pi / 2);
      }
      pole(-0.209, s * 0.183, 0.309, 0.018, 0.098, ochre);
      pole(-0.209, s * 0.183, 0.309, 0.02, 0.009, steel);
      box(0.208, s * 0.183, 0.31, 0.027, 0.051, 0.058, ochre);
    }
    box(0, 0, 0.334, 0.377, 0.607, 0.009, dark);
    plane(0, 0, 0.341, 0.343, 0.544, 0xffffff, 'walkDial', 0, 0, 0, 'crosswalk');
    for (const f of [-1, 1]) box(0.201 * f, 0, 0.397, 0.026, 0.632, 0.163, 0xc87a1e);
    box(0, 0.306, 0.431, 0.418, 0.026, 0.206, 0xd78d31);
    box(0, 0.292, 0.433, 0.377, 0.006, 0.199, 0x463a2c);
    box(0, -0.309, 0.361, 0.383, 0.017, 0.078, ochre);
  });
}

export function waterBoxes() {
  shapes.cityCap = new T.CircleGeometry(0.5, 36);
  for (const [id, [x, z]] of [
    [0.251, 6.319],
    [11.102, -3.239],
    [0.16, -12.882],
    [11.156, 7.057],
    [0.48, -19.518],
  ].entries()) {
    const d = id % 3 ? 0.202 : 0.159,
      ink = [0x534437, 0x45454a, 0x5e5147][id % 3];
    add('hub', x, 0.001, z, d, 0.004, d, ink, 'white', 0, 0, 0, 'metal');
    ring(x, 0.0031, z, d * 0.474, 0.0036, iron, pi / 2, 0, 'metal');
    add(
      'cityCap',
      x,
      0.00312,
      z,
      0.87 * d,
      0.87 * d,
      1,
      0xffffff,
      label('valve' + (id % 2), id % 2 ? 'N Y C|D E P' : 'NYC|WATER', '#433a31', '#baa387', 'Georgia', 1.3),
      -pi / 2,
      id * 0.51,
      0,
      'metal',
    );
    for (let k = 0; k < 4; k++) {
      const a = ((k + id * 0.4) * pi) / 2;
      add('nut', x + d * 0.423 * sin(a), 0.0037, z + d * 0.423 * cos(a), 0.011, 0.003, 0.011, 0x847566);
    }
  }
}
// Sanitation collection is still an hour away. The cans live behind
// the buildings, not across the storefront or in the public garden.
export function binBay(id) {
  const u = [-2.53, 2.97, -2.664, 1.862, 1.112, -2.714, 2.601, -2.449][id];
  const enclosure = [0x314032, 0x734d36, 0x416456, 0x502e22, 0x714627, 0x283339, 0x463436, 0x394546][id];
  group(u, 0, -11.747, pi, () => {
    for (let s of [-1, 1]) {
      for (let z of [-0.346, 0.363]) box(s * 0.598, 0.438, z, 0.052, 0.876, 0.051, enclosure);
      const slats = 5 + ((id * 7) % 5);
      solid(s * 0.598, 0.394, 0, 0.048, 0.788, 0.715);
      for (let k = 0; k < slats; k++) {
        box(
          s * 0.599,
          0.367,
          -0.346 + (0.692 * (k + 0.5)) / slats,
          0.026,
          0.698,
          0.508 / slats,
          enclosure,
          id % 3 ? 'wood' : 'white',
        );
      }
      for (let y of [0.103, 0.665]) box(0.597 * s, y, 0, 0.039, 0.063, 0.731, enclosure);
    }
    for (const j of [0, 1]) {
      const compost = j === 1,
        c = j ? 0x704232 : 0x2b2e31;
      const x = (j ? 0.276 : -0.248) * (id % 2 ? 1 : -1);
      const tall = j ? 0.738 : 0.944,
        width = j ? 0.409 : 0.481,
        depth = j ? 0.468 : 0.549;
      group(x, 0, 0.03 * sin(j + id), 0.127 * cos(id + j), () => {
        solid(0, tall / 2, 0, width, tall, depth);
        add('cap', 0, tall * 0.476, 0, width * 1.116, tall * 0.841, depth * 1.076, c, 'white', pi, pi / 8);
        eased(0, tall - 0.088, 0, width, 0.108, depth, c);
        eased(0, tall - 0.019, 0, width + 0.042, 0.053, depth + 0.026, compost ? 0x774934 : 0x232428);
        for (let k = -2; k <= 2; k++) eased(k * 0.079, tall + 0.006, 0, 0.028, 0.026, depth - 0.071, c);
        for (let s of [-1, 1]) {
          add(
            'pole',
            s * (width * 0.48 - 0.021),
            0.093,
            -depth * 0.305,
            0.179,
            0.057,
            0.179,
            0x242021,
            'white',
            0,
            0,
            pi / 2,
          );
          add(
            'hub',
            s * (width * 0.48 + 0.012),
            0.093,
            -depth * 0.305,
            0.061,
            0.017,
            0.061,
            0x5d5c5d,
            'white',
            0,
            0,
            pi / 2,
          );
        }
        const name = j ? 'scraps' : 'NYCbin';
        plane(
          0,
          tall - 0.094,
          depth * 0.564,
          0.205,
          0.077,
          0xffffff,
          label(name, j ? 'FOOD SCRAPS' : 'NYC Bin', j ? '#60382b' : '#292d2e', '#ede9d8', 'Arial', 2.63),
          0,
          0,
          0,
          'label',
        );
        const num = label('pickup' + id, 44 + id + ' HUDSON', '#e6d4b7', '#262521', 'Courier', 3.57);
        plane(0.013, tall - 0.264, depth * 0.513, 0.133, 0.042, 0xffffff, num, 0, 0.093, 0.086 * sin(id));
        box(0, tall - 0.347, 0, width * 0.691, 0.456, depth * 0.882, c);
        line(-0.198, tall - 0.063, -depth * 0.57, 0.196, tall - 0.063, -depth * 0.57, 0.021, c);
      });
    }
    for (let s of [-1, 1]) box(0.591 * s, 0.516, 0.369, 0.031, 0.069, 0.023, brass);
    const lift = 0.084 * sin(3.51 * id);
    for (const y of [0.218 + lift, 0.704 + lift]) box(0, y, 0.363, 1.167, 0.052, 0.039, enclosure);
    const bars = 3 + ((id * 3) % 5);
    for (let n = -bars; n <= bars; n++)
      box(
        (0.55 * n) / (bars + 0.5),
        0.462 + lift,
        0.362,
        id % 3 === 0 ? 0.019 : 0.413 / bars,
        0.471,
        0.022,
        enclosure,
        id % 3 ? 'wood' : 'white',
      );
    solid(0, 0.374, 0.368, 1.197, 0.748, 0.054);
  });
}
