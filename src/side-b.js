import { cutout, vessel } from './assets/miniatures.js';
import { pipe } from './assets/profiles.js';
import { shipping } from './printshop.js';
import * as T from 'three';
import {
  add,
  box,
  ball,
  solid,
  wall,
  pole,
  ring,
  group,
  line,
  plane,
  shapes,
  canvas,
  animateParts,
  capture,
  point,
  pi,
} from './render.js';
import { warmth, dryingRoom } from './sideb/amp.js';
import { listeningDesk } from './sideb/deck.js';
import { cashDesk } from './sideb/counter.js';
import { paperFish } from './sideb/fish.js';
import { reelDeck } from './sideb/reel.js';
import { windows, tearOffs } from './sideb/window.js';
import { slip } from './sideb/sheet.js';
import { sideBDoor } from './sideb/answers.js';
import { drawOut } from './sideb/first-bins.js';
import { cellarDoor, musiciansCards } from './sideb/back.js';
import { handhold } from './perches.js';
import { swing } from './works.js';
import { hangOn } from './art/hanging.js';
import { variation } from './street-trees.js';
import { cream, brass, iron } from './block.js';
import { eased } from './edges.js';
import { pressings } from './sleeves.js';
import { flat, paperOnWall as sign, paper, print, plate, ink, ellipse, stains } from './printshop.js';

const { sin, cos } = Math;
const record = 'LPjackets',
  oak = 0xbd8958,
  dark = 0x221e1f,
  copper = 0xb35d29,
  ebony = 0x202229;
const archive = [0x43261b, 0xffdf9e, 0x181b21, 0xe6dabb, 0xfcede1, 0x94918b, 0x553336, 0x13242a, 0x99403c];
const r = variation(49147);
function jacket(i, x, y, z, a = 0, size = 0.318) {
  box(x, y, z, size, 0.999 * size, 0.007, archive[i % archive.length], 'white', 0, a);
  plate(record, i, x, y - 0.0039 * sin(a), z + 0.0039 * cos(a), size, size, 0, a);
  // A strip of clear tape catching the light along the polyethylene flap.
  box(x - size * 0.46, y, z + 0.0046, 0.002, 0.998 * size, 0.001, 0xf6edda, 'white', 0, a, 0, 'metal');
}
function bin(x, z, num, width, price, deep = 0.663) {
  const w = 0.347 * width;
  wall(x, 0.436, z, w, 0.872, deep, oak, 'wood');
  box(x, 0.069, z, w + 0.015, 0.104, deep + 0.019, 0x60402d);
  box(x, 1.006, z - deep / 2 + 0.012, w, 0.286, 0.024, oak, 'wood');
  box(x, 0.923, z + deep / 2 - 0.003, w + 0.021, 0.179, 0.035, oak, 'wood');
  for (let j = 0; j <= width; j++) {
    const u = x + (j - width / 2) * 0.347;
    box(u, 0.996, z, 0.014, 0.251, deep, 0x996339, 'wood');
    if (j === width) break;
    const X = u + 0.1735;
    const n = deep > 0.6 ? 38 : 23;
    for (let k = 0; k < n; k++) {
      let v = z + deep / 2 - 0.144 - (k * (deep - 0.192)) / n;
      box(
        X + r(-0.005, 0.005),
        1.035 + r(-0.006, 0.006),
        v,
        0.315,
        0.321,
        0.011,
        archive[Math.floor(r(0, archive.length))],
        'white',
        0,
        -0.12 + r(-0.018, 0.031),
        r(-0.029, 0.031),
      );
    }
    // The front sleeve tips forward on its bottom edge to show the next.
    const zf = z + deep / 2 - 0.114;
    const flip = swing(
      X,
      0.888,
      zf + 0.029,
      0.78,
      {
        axis: 'x',
        title: ['Flip through', 'Let it fall back'],
        sound: 'none',
        kind: 'sleeve',
        time: 0.32,
        reach: 1.4,
        then: (open, audio) => audio.sideB?.('flip', open),
      },
      () => jacket(num + j, X, 1.044, zf, -0.182),
    );
    // Seven rows hold records that can be drawn out (sideb/first-bins.js).
    if (!drawOut(num + j, X, zf - 0.017, flip)) jacket((num + j + 41) % 100, X, 1.044, zf - 0.017, -0.182);
    const h = 1.242 + r(0, 0.029);
    box(X, h - 0.176, z - 0.067, 0.307, 0.35, 0.008, cream);
    box(X - 0.058, h + 0.015, z - 0.067, 0.201, 0.066, 0.008, cream);
    const tags = [
      'LATIN',
      'SOUL • R&B',
      'JAZZ  A–H',
      'JAZZ  I–Z',
      'DUB',
      'BLUEGRASS',
      'BLUES',
      'NEW WAVE',
      '60s / 70s',
      'VOCAL',
      'HOUSE',
      'CLASSICAL',
      'ROCK  A–L',
      'ROCK  M–Z',
      'HIP HOP',
      'FOLK',
      'PUNK',
      'IMPORTS',
      'GOSPEL',
      'FILM',
      'COUNTRY',
      'LOCAL',
    ];
    const k = (num + j) % tags.length;
    sign('crateTag' + k, tags[k], X - 0.058, h + 0.015, z - 0.062, 0.175, 0.043, null, '#211e1d', 'Arial');
  }
  sign(
    'bin-' + num,
    price,
    x,
    0.656,
    z + deep / 2 + 0.002,
    Math.min(w * 0.829, 1.394),
    0.169,
    '#322a26',
    '#f7e7c4',
    'Arial',
  );
}
function racks() {
  pressings();
  // Twelve-inch singles are square. Leave empty slots, dividers and
  // spine-out stock on view between the face-out wall copies.
  for (const s of [-1, 1])
    group(
      s < 0 ? -3.298 : 4.746,
      0,
      -3.94,
      (-s * pi) / 2,
      () => {
        const back = s === 1;
        for (let i = 0; i < 18; i++) {
          let u = -3.35 + i * 0.397;
          box(u, 1.955, -0.067, 0.024, 2.941, 0.051, 0x464347, 'white', 0, 0, 0, 'metal');
        }
        for (let j = 0; j < 3; j++) {
          const h = 1.359 + j * 0.569;
          box(0, h, 0, 7.176, 0.037, 0.194, oak, 'wood');
          box(0, h + 0.022, 0.091, 7.213, 0.045, 0.021, 0xb5905f);
          for (let k = 0; k < 18; k++) {
            const i = k + j * 18 + (back ? 54 : 0),
              x = -3.34 + k * 0.391;
            if (i % 17 === 11 || i % 15 === 6) {
              const y = h + 0.191;
              add('pole', x, y, 0.061, 0.305, 0.014, 0.305, 0x151416, 'white', pi / 2 - 0.114, 0, 0, 'metal');
              add(
                'pole',
                x,
                y,
                0.072,
                0.114,
                0.012,
                0.114,
                i % 2 ? 0xbe402b : 0xecb83a,
                'white',
                pi / 2 - 0.114,
              );
              ball(x, y, 0.084, 0.009, 0.008, 0.012, 0x191716);
            } else if (i % 8 !== 0 && i < 100) jacket((i * 29 + 37) % 100, x, h + 0.19, 0.026, -0.172, 0.329);
            else {
              for (let k = 0; k < 32; k++)
                box(
                  x + (k - 16) * 0.01,
                  h + 0.171,
                  0.01,
                  0.009,
                  r(0.299, 0.328),
                  0.214,
                  archive[k % 9],
                  'white',
                  0,
                  0,
                  0.011,
                );
            }
            if ((i + 4) % 7 === 0)
              sign(
                'preowned',
                'USED  •  VG+',
                x,
                h + 0.011,
                0.106,
                0.121,
                0.03,
                '#f9cf32',
                '#282212',
                'Arial',
                0,
                -0.027,
              );
          }
        }
        if (back) {
          wall(0, 0.586, -0.011, 7.148, 1.172, 0.345, 0x453024, 'wood');
          for (let k = 0; k < 89; k++) {
            const x = -3.48 + 0.079 * k;
            box(x, 0.536, 0.068, 0.068, 0.899, 0.23, k % 7 ? 0xc8a780 : 0x866645, 'wood');
          }
          sign(
            'wallDubs',
            'C A S S E T T E S    /    D A T    /    D U B S',
            0,
            1.016,
            0.188,
            2.377,
            0.112,
            '#a34325',
            '#f7edbe',
            'Arial',
          );
        }
      },
      1,
    );
  group(-2.655, 0, -3.91, pi / 2, () => {
    bin(-1.5, 0, 1, 7, 'NEW ARRIVALS');
    bin(1.256, 0, 8, 8, 'LPs    /    SOUL    /    BLUES');
  });
  // An aisle wide enough to stand and browse on either side.
  for (let s of [-1, 1])
    group(-1.033 + s * 0.257, 0, -3.968, (s * pi) / 2, () => {
      bin(0, 0, s < 0 ? 16 : 23, 7, s < 0 ? '7″   SINGLES' : 'STAFF PICKS     /     $5', 0.507);
      for (let j = 0; j < 3; j++) {
        const id = j + (s < 0 ? 0 : 3),
          x = -0.784 + j * 0.739;
        const words = [
          'Blue Note 4003, mono, ear in wax|$140 firm',
          'MINT MONO|no holds',
          'Signed by June Lee, 2019|$22',
          'Blue Train, 1957. Side 2 ticks|through Lazy Bird.  $85',
          'Bocas, Live at the Gaslight|private press, 1971.  $60',
          'Japanese press, obi intact|play it at the desk first',
        ][id];
        box(x, 1.007, 0.291, 0.291, 0.137, 0.007, 0xefd66a, 'white', 0, 0, 0.034);
        sign('staffLP' + id, words, x, 1.011, 0.295, 0.256, 0.107, null, '#1c2333', 'Georgia', 0, 0.034);
        box(x + 0.013, 1.072, 0.295, 0.065, 0.021, 0.003, 0xffefcf, 'white', 0, 0, -0.097);
      }
    });
  // Suspended sale signs and a collaged beam behind the cash desk.
  group(-1.04, 0, -2.645, 0, () => {
    for (let s of [-1, 1]) line(0.296 * s, 3.8, 0, 0.296 * s, 2.498, 0, 0.0037, iron, 'rod');
    box(0, 2.362, 0, 0.978, 0.297, 0.012, 0xdb5427);
    sign('digs', 'JUST IN   $5', 0, 2.362, 0.008, 0.944, 0.247, '#c94420', '#ffedc5', 'Arial');
  });
  for (let i = 0; i < 22; i++) {
    const x = -2.749 + (i % 11) * 0.312,
      z = -7.773 + Math.floor(i / 11) * 0.012;
    box(x, 2.565 - 0.361 * Math.floor(i / 11), z, 0.303, 0.318, 0.02, cream);
    plate(record, i * 3 + 1, x, 2.565 - 0.361 * Math.floor(i / 11), z + 0.011, 0.301, 0.315);
  }
}
function hiFi() {
  const x = 2.821,
    z = -6.7;
  wall(x, 0.52, z, 0.979, 1.04, 0.632, 0x684f3f, 'wood');
  const face = z + 0.34;
  canvas('dials', 864, 164, (c, w, h) => {
    c.fillStyle = '#191719';
    c.fillRect(0, 0, w, h);
    const gradient = c.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#ae501e');
    gradient.addColorStop(1, '#ffe49a');
    for (let s of [0, 1]) {
      c.fillStyle = gradient;
      c.fillRect(20 + 316 * s, 11, 286, 141);
      ink(c, '#442311', 'bold 24px Georgia', 'VU', 167 + 316 * s, 119, 172, 'center');
      for (let k = 0; k < 25; k++) {
        c.save();
        c.translate(165 + 316 * s, 199);
        c.rotate((k - 12) * 0.061);
        c.fillStyle = k < 18 ? '#361f12' : '#bc2713';
        c.fillRect(0, -168, 2.9, k % 4 ? 10 : 22);
        c.restore();
      }
    }
    ink(c, '#7cdac6', 'bold 29px Arial', 'Hudson', 655, 65, 180);
    ink(c, '#fbc97b', '19px Arial', 'STEREO  830', 654, 95, 175);
  });
  for (let k = 0; k < 4; k++) {
    const h = 0.166 + k * 0.241;
    eased(x, h, face, 0.927, 0.219, 0.048, k % 2 ? 0xb5b0a3 : 0x242323, 0, 0, 0, 'metal');
    for (let i = 0; i < 8; i++) {
      let X = x - 0.379 + i * 0.106;
      add(
        'pole',
        X,
        h - 0.047,
        face + 0.036,
        i === 7 ? 0.09 : 0.043,
        0.049,
        i === 7 ? 0.09 : 0.043,
        i % 2 ? 0x342c26 : brass,
        'white',
        pi / 2,
        0,
        0,
        'metal',
      );
      box(X, h - 0.036, face + 0.061, 0.003, 0.017, 0.002, cream, 'white', 0, 0, 0.267 * i);
    }
    if (k !== 2) {
      box(x - 0.104, h + 0.041, face + 0.025, 0.639, 0.048, 0.007, 0x1e2120);
      if (k === 0)
        canvas('fmBand', 1248, 92, (c) => {
          c.fillStyle = '#141d1f';
          c.fillRect(0, 0, 1248, 92);
          for (let j = 0; j <= 100; j++) {
            const u = 49 + j * 11.45;
            if (j % 10 === 0) ink(c, '#b5eacc', 'bold 26px Arial', String(88 + j / 5), u, 31, 73, 'center');
            c.fillStyle = '#679d90';
            c.fillRect(u, 37, 2, j % 5 === 0 ? 19 : 9);
          }
          for (const [mhz, calls] of [
            [89.9, 'WKCR'],
            [91.5, 'WNYE'],
            [93.9, 'WNYC'],
            [98.7, 'WEPN'],
            [102.7, 'WNEW'],
            [105.9, 'WQXR'],
          ]) {
            ink(c, '#e5c57e', '21px Arial', calls, 49 + 57.25 * (mhz - 88), 83, 75, 'center');
          }
        });
      print(x - 0.104, h + 0.041, face + 0.0295, 0.635, 0.045, 'fmBand');
      box(x - 0.188 + k * 0.103, h + 0.041, face + 0.034, 0.006, 0.038, 0.003, 0xef4d24, 'white', 0, 0, 0, 'glow');
    } else {
      print(x, h + 0.044, face + 0.026, 0.733, 0.13, 'dials', 0, 0, 0, 'display');
      for (let s = 0; s < 2; s++) {
        const X = x - 0.226 + s * 0.268;
        animateParts(
          X,
          h - 0.039,
          face + 0.031,
          (m, t) => m.makeRotationZ(0.277 * sin(8 * t) + 0.13 * cos(t * 17 + s) + 0.141),
          () => box(X, h + 0.02, face + 0.031, 0.004, 0.107, 0.005, 0x442216),
          7,
        );
      }
    }
  }
}
function dollarCrate() {
  // A broken slat in the return crate gives a way in between two lots.
  group(1.317, 0, -4.191, 0.061, () => {
    const wood = 0x885e38;
    for (let s of [-1, 1]) {
      wall(0.351 * s, 0.158, 0, 0.021, 0.317, 0.56, wood, 'wood');
      for (let i = 0; i < 3; i++) {
        const y = 0.044 + i * 0.092;
        solid(s * 0.24, y, 0.278, 0.211, 0.082, 0.018);
        const tooth = 0.015 + 0.01 * Math.sin(i + s);
        const pattern = [
          [0.345, -0.041],
          [0.345, 0.041],
          [0.139, 0.041],
          [0.125 - tooth, 0.022],
          [0.151, 0.013],
          [0.117, 0.007],
          [0.138, -0.002],
          [0.123 - tooth, -0.015],
          [0.151, -0.018],
          [0.136, -0.041],
        ];
        const id = cutout(
          'crateSplit' + s + i,
          pattern.map(([x, y]) => [x * s, y]),
          0.018,
        );
        add(id, 0, y, 0.269, 1, 1, 1, wood, 'wood', pi / 2);
        for (const dy of [-0.024, 0.024]) {
          add('round', s * 0.321, y + dy, 0.287, 0.009, 0.002, 0.009, 0x44332b, 'white', pi / 2, 0, 0, 'metal');
          line(0.135 * s, y + dy, 0.287, 0.199 * s, y + dy + 0.003, 0.287, 0.0011, 0xb28244);
        }
      }
      // The lot on each side tips toward the middle when flipped through.
      swing(
        0.171 * s,
        0.012,
        0,
        0.3 * s,
        {
          axis: 'z',
          title: ['Flip through', 'Let it fall back'],
          sound: 'none',
          kind: 'thing',
          reach: 1.5,
          then: (o, audio) => audio.westAnswers?.('box', o ? 1 : 0),
        },
        () => {
          for (let j = 0; j < 18; j++)
            box(
              (0.171 + j * 0.0093) * s,
              0.171,
              -0.062 + j * 0.004,
              0.008,
              0.321,
              0.313,
              archive[j % 9],
              'white',
              0,
              s * 0.024,
              -s * 0.042,
            );
        },
      );
      group(0.145 * s, 0.177, -0.078, (-s * pi) / 2, () => jacket(s === 1 ? 0 : 27, 0, 0, 0, -0.056));
    }
    wall(0, 0.154, -0.279, 0.711, 0.308, 0.018, wood, 'wood');
    wall(0, 0.283, 0.279, 0.683, 0.067, 0.022, wood, 'wood');
    sign('dollars45', '$1    ALL SALES FINAL', 0, 0.279, 0.292, 0.494, 0.054, '#ebc533', '#262523', 'Arial', 0, -0.01);
    group(0.134, 0, -0.156, -pi / 2, () => {
      for (let i = 0; i < 4; i++) {
        const z = 0.009 + i * 0.00029;
        sign(
          'lpStix' + i,
          ['$28', '$12', '$4', '$1.99'][i],
          0.015 * i,
          0.159 - i * 0.011,
          z,
          0.079,
          0.041,
          ['#ebe0c8', '#ef9a79', '#b0b9b2', '#edbf39'][i],
          '#172433',
          'Courier',
          0,
          -0.11 + i * 0.144,
        );
      }
    });
    for (let j = 0; j < 3; j++) {
      const a = 2.094 * j;
      group(-0.062, 0, 0.19, a, () => {
        box(0, 0.0018, 0.013, 0.008, 0.0036, 0.012, 0xffbd12, 'white', 0.19);
        box(0.005, 0.0018, 0.017, 0.007, 0.0036, 0.005, 0xffbd12);
      });
    }
    ring(-0.062, 0.002, 0.19, 0.008, 0.002, 0xffbd12, pi / 2);
    flat(
      'fillmore68',
      'FILLMORE EAST|APR  5   1968   •   $3.50',
      -0.041,
      0.00034,
      -0.13,
      0.102,
      0.047,
      '#dd9761',
      '#2d2021',
      'Courier',
      -0.127,
    );
    pole(0.064, 0.001, 0.057, 0.013, 0.002, brass, 'white', 'metal');
    ring(0.064, 0.002, 0.057, 0.011, 0.00042, 0x7a5028, pi / 2);
    for (let a of [-1, 1]) box(0.064 + 0.002 * a, 0.0021, 0.055, 0.0016, 0.00034, 0.008, dark, 'white', 0.55 * a);
    box(0.064, 0.0021, 0.061, 0.0018, 0.00044, 0.007, dark);
  });
}
function amplifier() {
  group(1.028, 0, -6.168, -0.093, () => {
    const top = 0.362;
    handhold('repair stool', point(0, 0, 0), point(1, 0, 0), 0.764, 0.572, top, false, -0.131);
    wall(0, 0.343, 0, 0.764, 0.038, 0.572, 0x955433, 'wood');
    for (let s of [-1, 1]) for (let t of [-1, 1]) wall(s * 0.297, 0.156, t * 0.222, 0.044, 0.342, 0.044, 0x383023);
    // Servicing label and the perforated back, slotted in behind.
    group(
      0,
      0.533,
      -0.254,
      0,
      () => {
        // Slot all the way through the metal. The end bays hold the
        // toggle, the pilot lamp and the two upper screws.
        box(0, -0.069, 0, 0.691, 0.195, 0.014, dark);
        box(0, 0.139, 0, 0.691, 0.055, 0.014, dark);
        for (let j = -10; j <= 10; j++) box(j * 0.026, 0.07, 0, 0.014, 0.083, 0.014, dark);
        for (const s of [-1, 1]) {
          box(0.31225 * s, 0.07, 0, 0.0665, 0.083, 0.014, dark);
          for (const a of [-1, 1])
            add('round', 0.318 * s, 0.143 * a, 0.008, 0.009, 0.002, 0.009, brass, 'white', pi / 2);
        }
      },
      1,
      -0.09,
    );
    sign('unplug', 'LEFT CHANNEL   /   TEST 2', 0, 0.472, -0.238, 0.332, 0.047, '#dfba66', '#2d1c26', 'Arial');
    box(0, 0.365, -0.015, 0.696, 0.006, 0.413, 0x777771, 'white', 0, 0, 0, 'metal');
    const heaters = [],
      envelopes = [];
    for (let j = 0; j < 4; j++) {
      const X = j * 0.103 - 0.16,
        z = -0.096;
      pole(X, 0.384, z, 0.039, 0.031, 0x292627);
      envelopes.push(
        ...capture(() => {
          add('pole', X, 0.467, z, 0.069, 0.152, 0.069, 0xba7b41, 'white', 0, 0, 0, 'bottleglass');
          ball(X, 0.547, z, 0.065, 0.035, 0.064, 0xdca75e, 'white', 'bottleglass');
        }),
      );
      for (let x of [-0.012, 0.012]) {
        line(X + x, 0.393, z, X + x, 0.516, z, 0.0032, brass);
        heaters.push(
          ...capture(() =>
            line(X + x, 0.411, z + 0.012, X, 0.493, z + 0.012, 0.00134, 0xea7414, 'pole', 'white', 'glow'),
          ),
        );
      }
      for (let y of [0.437, 0.502]) ring(X, y, z, 0.023, 0.0016, brass, pi / 2);
      solid(X, 0.466, z, 0.057, 0.174, 0.055);
    }
    dryingRoom(warmth(heaters, envelopes));
    for (let x of [-0.266, 0.256]) {
      box(x, 0.438, -0.109, 0.122, 0.134, 0.118, dark);
      for (let i = 0; i < 23; i++) ring(x, 0.39 + i * 0.0034, -0.056, 0.047, 0.0022, copper, pi / 2, 0, 'metal');
      for (let k = 0; k < 3; k++) {
        let a = x - 0.029 + 0.029 * k;
        line(a, 0.375, 0.099, a, 0.395, 0.124, 0.00116, brass);
        line(a, 0.395, 0.124, a, 0.395, 0.177, 0.0071, 0xc69962);
        for (let j = 0; j < 4; j++)
          line(
            a,
            0.395,
            0.129 + j * 0.011,
            a,
            0.395,
            0.132 + j * 0.011,
            0.00732,
            [0xa82413, 0x352319, 0x3568a8, brass][(j + k) % 4],
          );
        line(a, 0.395, 0.177, a, 0.375, 0.181, 0.00114, brass);
      }
    }
    const g = new T.Shape();
    g.moveTo(0, -0.018);
    g.bezierCurveTo(-0.018, -0.005, -0.025, 0.017, 0, 0.017);
    g.bezierCurveTo(0.025, 0.017, 0.018, -0.005, 0, -0.018);
    shapes.plectrum = new T.ExtrudeGeometry(g, { depth: 0.0013, bevelEnabled: false });
    add('plectrum', 0.026, 0.369, 0.12, 1, 1, 1, 0x86451b, 'white', -pi / 2, 0, -0.37, 'dew');
    flat('pickSl', 'B-SIDE|’79', 0.026, 0.3706, 0.118, 0.019, 0.014, null, '#f6c489', 'Arial', 0.37);
  });
}
function tickets() {
  // A wall of overprinted notices. The newest covers a date on the last.
  box(2.89, 2.25, -7.753, 2.47, 1.562, 0.071, 0x94663c, 'wood');
  for (let j = 0; j < 21; j++) {
    const x = 2.89 + ((j % 7) - 3) * 0.313 + r(-0.059, 0.061),
      y = 2.282 + (Math.floor(j / 7) - 1) * 0.461 + r(-0.038, 0.097);
    plate(record, j * 31, x, y, -7.701 + j * 0.001, 0.397, 0.543, 0, 0, r(-0.12, 0.135));
  }
  hangOn('sideb:board0', 1.97, 2.36, -7.717 + 0.017 + 0.034, 0, 0.42, 0.6);
  hangOn('sideb:board1', 3.86, 2.58, -7.717 + 0.017 + 0.034, 0, 0.38, 0.56);
  sign(
    'jazzToLP',
    'JUNE LEE   /   TRIO|Night Owl  •  THURSDAYS  9 & 11',
    2.74,
    2.268,
    -7.655,
    0.695,
    0.42,
    '#f3b82d',
    '#19171a',
    'Georgia',
    0,
    0.065,
  );
  sign(
    'lesson',
    'WANTED|Bass player|for nights|212 555 0124',
    3.548,
    1.949,
    -7.66,
    0.37,
    0.471,
    '#ecdfc8',
    '#ac3920',
    'Arial',
    0,
    -0.043,
  );
  tearOffs();
  musiciansCards();
}
function rainCheck() {
  // Celeste's striped umbrella. The brass tag and the ginkgo at
  // Lenox Books disagree about who should have brought this back.
  group(0.951, 0, -0.446, 0.021, () => {
    const navy = 0x142449;
    vessel(0, 0, 0, 0.132, 0.2, 0x73513b, 'tin', 'metal');
    solid(0, 0.43, 0, 0.19, 0.855, 0.191);
    for (let j = 0; j < 2; j++) ring(0, 0.172 - j * 0.118, 0, 0.127, 0.008, brass, pi / 2);
    group(
      0,
      0.204,
      0,
      0.06,
      () => {
        // Sixteen stitched gores fan out from the binding. Each one
        // turns inward at the top to close against the ferrule.
        if (!shapes.rainGore) {
          const vertices = [],
            indices = [],
            uv = [];
          const rows = [
            [-0.185, 0.008],
            [-0.123, 0.02],
            [0.034, 0.039],
            [0.31, 0.075],
            [0.407, 0.063],
            [0.43, 0.063],
            [0.559, 0.087],
            [0.59, 0.023],
          ];
          for (const [i, [h, r]] of rows.entries())
            for (let j = 0; j <= 6; j++) {
              const t = j / 6,
                a = (t * pi) / 8 + h * 0.37,
                radius = r * (1 + 0.106 * sin(t * 2 * pi));
              vertices.push(radius * sin(a), h - (i === 6 ? 0.029 * sin(pi * t) : 0), radius * cos(a));
              uv.push(t, i / 7);
              const p = i * 7 + j;
              if (i && j) indices.push(p - 8, p - 7, p, p - 8, p, p - 1);
            }
          const geo = new T.BufferGeometry();
          geo.setIndex(indices);
          geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
          geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
          geo.computeVertexNormals();
          shapes.rainGore = geo;
        }
        for (let j = 0; j < 16; j++) add('rainGore', 0, 0, 0, 1, 1, 1, j % 2 ? cream : navy, 'white', 0, (j * pi) / 8);
        pole(0, 0.417, 0, 0.071, 0.032, navy);
        add('round', 0, 0.417, 0.071, 0.013, 0.007, 0.013, brass, 'white', pi / 2);
        pole(0, 0.703, 0, 0.016, 0.227, oak, 'wood');
        const crook = pipe(
          'rainCrook',
          [
            [0, 0.815, 0],
            [0, 0.839, 0],
            [-0.027, 0.871, 0],
            [-0.069, 0.883, 0],
            [-0.112, 0.865, 0],
            [-0.13, 0.825, 0],
            [-0.123, 0.801, 0],
          ],
          0.016,
          20,
        );
        add(crook, 0, 0, 0, 1, 1, 1, oak, 'wood');
        ball(-0.123, 0.801, 0, 0.032, 0.032, 0.032, oak);
        line(-0.127, 0.827, 0, -0.111, 0.681, 0.032, 0.0037, 0x633720);
        box(-0.11, 0.653, 0.033, 0.098, 0.063, 0.007, brass, 'white', 0, 0, 0.076, 'metal');
        sign(
          'forgottenBrolly',
          'C. L.   •   48|HUDSON    4F',
          -0.11,
          0.653,
          0.037,
          0.092,
          0.051,
          null,
          '#2b1f16',
          'Arial',
          0,
          0.076,
        );
      },
      1,
      0,
      -0.117,
    );
  });
}
export function sideB() {
  racks();
  group(-1.504, 0, -6.479, -0.028, () => {
    wall(0, 0.47, 0, 1.852, 0.94, 0.621, dark, 'wood');
    box(0, 0.958, 0, 1.978, 0.05, 0.711, oak, 'wood');
    for (let j = 0; j < 6; j++) {
      box((j - 2.5) * 0.283, 0.528, 0.319, 0.239, 0.733, 0.018, oak, 'wood');
      for (let k = 0; k < 2; k++)
        plate(record, 11 + j * 5 + k, (j - 2.5) * 0.283, 0.377 + k * 0.263, 0.331, 0.236, 0.238);
    }
    sign(
      'tradeIn',
      'WE BUY RECORDS   •   ASK FOR THEO',
      0,
      0.841,
      0.34,
      1.722,
      0.133,
      '#98271f',
      '#f9f5da',
      'Arial',
    );
    cashDesk();
    for (let j = 0; j < 16; j++)
      box(-0.238, 0.99 + j * 0.007, 0.035, 0.311, 0.007, 0.312, archive[j % 9], 'white', j * 0.016);
    plate(record, 0, -0.238, 1.102, 0.035, 0.311, 0.311, 0.24, -pi / 2);
    for (let j = -1; j <= 1; j++) {
      pole(-0.679 + j * 0.082, 1.064, 0.154, 0.037, 0.164, 0xbb883f, 'white', 'metal');
      for (let k = -2; k < 3; k++)
        line(
          -0.679 + j * 0.082,
          1.076,
          0.154,
          -0.679 + j * 0.082 + 0.017 * k,
          1.194 + 0.014 * sin(j * 18 + k),
          0.156 + 0.014 * cos(k),
          0.0046,
          k % 2 ? 0xb52726 : 0x19191c,
        );
    }
    for (let k of [-1, 1])
      line(-0.723 + k * 0.231, 1, -0.201, -0.723 + k * 0.231, 1.62, -0.216, 0.012, brass);
    box(-0.723, 1.51, -0.208, 0.553, 0.247, 0.013, dark);
    sign(
      'counterTerms',
      'TRADE  /  CASH|No returns on cutouts',
      -0.723,
      1.51,
      -0.199,
      0.518,
      0.221,
      '#e2ac53',
      '#252827',
      'Arial',
    );
  });
  shipping(-0.245, -6.402, -0.142, 0.461, 0.357, 0.344, 0xb88958, true);
  group(-2.66, 0, -6.552, -0.083, () => {
    shipping(0, 0, 0);
    for (let i = 0; i < 26; i++)
      box(0.017, 0.263, -0.167 + i * 0.013, 0.312, 0.315, 0.008, archive[i % 9], 'white', 0, -0.137);
    jacket(0, 0.019, 0.267, 0.168, -0.165);
  });
  sign('justInBack', '45s  •  B SIDES', -1.04, 2.362, -2.653, 0.923, 0.171, null, '#fae5ba', 'Arial', pi);
  // The floor lamps and the antenna of the deck have their own clearance.
  group(2.66, 0, -2.38, 0, () =>
    handhold('turntable desk', point(0, 0, 0), point(1, 0, 0), 2.39, 1.11, 0.99, false, 0.099),
  );
  sign(
    'listeningRoom',
    'PLEASE   /   ONE SIDE AT A TIME',
    2.633,
    0.976,
    -1.817,
    0.795,
    0.06,
    '#29262a',
    '#ffe4b1',
    'Arial',
  );
  for (let i = 0; i < 35; i++) {
    const a = 1.582 * i;
    const p = (t) => [1.734 + 0.011 * cos(t * 1.582), 1.019 + 0.011 * sin(t * 1.582), -1.866 - 0.0047 * t];
    line(...p(i), ...p(i + 1), 0.0022, dark, 'rod');
  }
  hiFi();
  listeningDesk();
  group(1.72, 0.99, -1.98, 0.25, () => slip('sbNowPlaying', 0, 0.06, 0, 0.17, 0xfbf3de), 1, -0.25);
  paperFish();
  reelDeck();
  windows();
  cellarDoor();
  dollarCrate();
  amplifier();
  tickets();
  rainCheck();
  sideBDoor();
}
