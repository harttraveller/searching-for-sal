import { bottle } from './assets/household.js';
import { bass } from './assets/double-bass.js';
import { mic } from './assets/microphone.js';
export { traps } from './assets/drum-kit.js';
import * as T from 'three';
import { vessel } from './assets/miniatures.js';
import { add, shapes, box, plane, pole, ball, group, wall, point, solid, pi, ring, line, canvas } from './render.js';
import { brass, cream } from './block.js';
import {
  flat,
  paperOnWall as sign,
  ink,
  ellipse,
  print,
  stains,
  framed,
  editions,
  plate,
} from './printshop.js';
import { variation } from './street-trees.js';
import { eased } from './edges.js';
import { lookingGlass } from './mirrors.js';
import { stemware, liftDrink, brushes } from './owl/answers-49.js';
import { handhold } from './perches.js';
import { hangOn } from './art/hanging.js';
const { sin, cos } = Math;
const rose = 0x983b35,
  amber = 0xd2882c,
  bronze = 0xb77a3a,
  silver = 0xbdc0bd,
  black = 0x1d1a21,
  brandy = 0x6f2f14;
function cocktail(x, y, z, note = false) {
  group(x, y, z, 0, () => {
    pole(0, 0.002, 0, 0.057, 0.004, 0xefe1cb);
    vessel(0, 0.004, 0, 0.042, 0.105, 0xefdbbd, 'mug', 'bottleglass');
    pole(0, 0.027, 0, 0.033, 0.021, 0x893810);
    ring(0, 0.109, 0, 0.041, 0.0016, silver, pi / 2);
    for (let j = 0; j < 2; j++)
      eased(
        0.032 * j - 0.016,
        0.036,
        0.003 * cos(j * 3),
        0.024,
        0.022,
        0.022,
        0xdac9af,
        1.74 * j,
        0,
        0.15,
        'bottleglass',
      );
    if (!note) return;
    for (let j = 0; j < 14; j++) {
      let a = 0.796 + j * 0.058;
      add(
        'ball',
        0.042 * sin(a),
        0.107,
        0.042 * cos(a),
        0.004,
        0.006 + 0.002 * cos(a * 12),
        0.002,
        0xb9232f,
        'white',
        0,
        a,
      );
    }
    group(0.026, 0.002, 0.104, -0.212, () => {
      box(0, 0, 0, 0.117, 0.003, 0.109, 0xc19d6f);
      flat(
        'owlnine',
        '2nd set|Theo sits in on 3|June takes 2nd chorus|on NEXT TRAIN|ask Vic re: Sat. money',
        0,
        0.0016,
        0,
        0.114,
        0.105,
        '#efd2a6',
        '#402027',
        'hand:napkin at the night owl bar',
      );
    });
  });
}
function rack() {
  editions(
    'cellar',
    (c, i, r) => {
      let bg = ['#edd6a1', '#873525', '#e9d7a3', '#24503f', '#3d3052', '#f6e2bc'][i % 6],
        fg = i % 6 === 2 || i % 6 === 0 || i % 6 === 5 ? '#362719' : '#f8cd77';
      c.fillStyle = bg;
      c.fillRect(0, 0, 240, 240);
      c.strokeStyle = fg;
      c.lineWidth = 4;
      c.strokeRect(10, 10, 220, 220);
      ellipse(c, 120, 62, r(20, 43), 31, fg);
      ink(
        c,
        bg,
        'bold italic 33px Georgia',
        String(2014 + ((i * 7 + Math.floor(i / 10) * 3) % 10)),
        120,
        71,
        65,
        'center',
      );
      ink(
        c,
        fg,
        i % 2 ? 'bold 43px Georgia' : 'italic 39px Georgia',
        [
          'BARBERA',
          'Rioja',
          'CÔTES DU RHÔNE',
          'CHIANTI',
          'MALBEC',
          'R O S A T O',
          'RIESLING',
          'Sancerre',
          'NERO D’AVOLA',
          'CABERNET',
        ][i % 10],
        120,
        145,
        207,
        'center',
      );
      ink(
        c,
        fg,
        '24px Arial',
        [
          'PIEMONTE',
          'CRIANZA',
          'RHÔNE',
          'TOSCANA',
          'MENDOZA',
          'ABRUZZO',
          'FINGER LAKES',
          'LOIRE',
          'SICILIA',
          'NORTH FORK',
        ][i % 10],
        120,
        193,
        206,
        'center',
      );
      stains(c, r, 214);
    },
    76,
  );
  group(3.386, 0, -4.38, -pi / 2, () => {
    // 3D reflections in the silvered surface, with a narrow bevel.
    const c = point(0, 2, 0);
    lookingGlass(c, point(0, 2, 1).sub(c), 4.638, 1.92, 8.925);
    plane(0, 2, 0, 4.638, 1.92, 0xffffff, 'white', 0, 0, 0, 'silvered');
    for (let x of [-2.351, -0.826, 0.826, 2.351]) box(x, 2, 0.022, 0.059, 2.132, 0.068, bronze);
    for (let y of [1.025, 3.027]) box(0, y, 0.048, 4.796, 0.145, 0.135, 0x512b16, 'wood');
    for (let x of [-1.73, 0, 1.73]) box(x, 2.946, 0.162, 1.217, 0.031, 0.062, 0xffc270, 'white', 0, 0, 0, 'glow');
    wall(0, 0.49, 0.113, 4.781, 0.98, 0.341, 0x592f21, 'wood');
    let r = variation(387);
    let index = 0;
    for (let j = 0; j < 3; j++) {
      let y = 1.091 + j * 0.453;
      box(0, y - 0.039, 0.17, 4.79, 0.078, 0.383, 0x684020, 'wood');
      box(0, y - 0.012, 0.36, 4.794, 0.018, 0.011, brass);
      for (let k = 0; k < 27; k++) {
        if (r(0, 1) < 0.12 || (j === 2 && k >= 11 && k <= 15)) continue;
        let x = -2.188 + k * 0.169 + r(-0.012, 0.013),
          z = r(0.128, 0.255);
        const tall = (k + j * 3) % 5,
          c = [0x173929, 0x62361b, 0x941e16, 0x3d1c1d, 0x24282b][tall];
        group(x, y, z, r(-0.332, 0.524), () => {
          let h = r(0.157, 0.214),
            neck = r(0.064, 0.139),
            w = r(0.083, 0.119);
          const cap = [bronze, cream, brass, rose, black][k % 5];
          if (tall === 1) {
            // A square decanter with a broad collar and a paper label.
            eased(0, 0.092, 0, 0.124, 0.184, 0.116, c, 0, 0, 0, 'lit', 'white', 0.18);
            eased(0, 0.18, 0, 0.104, 0.029, 0.099, c);
            pole(0, 0.207, 0, 0.023, 0.054, c);
            pole(0, 0.237, 0, 0.025, 0.023, cap);
            plate('cellar', index++, 0, 0.093, 0.0586, 0.085, 0.108);
          } else {
            const height = tall === 2 ? 0.198 : h + neck,
              radius = tall === 2 ? 0.06 : w * 0.5;
            bottle(0, 0, 0, radius, height, c, cap, 'lit');
            pole(0, height * 0.884, 0, radius * 0.36, 0.035, cap);
            shapes.owlBottleLabel ??= new T.CylinderGeometry(1, 1, 1, 16, 1, true, -1.048, 2.096);
            add(
              'owlBottleLabel',
              0,
              height * 0.327,
              0,
              radius + 0.0008,
              height * 0.372,
              radius + 0.0008,
              index++,
              'cellar',
              0,
              0,
              0,
              'edition',
            );
          }
        });
      }
    }
    // Stemware suspended by the feet from brass rails.
    for (let x of [-0.337, -0.171, 0, 0.171, 0.337]) {
      line(x, 2.649, 0.021, x, 2.649, 0.337, 0.009, brass);
      line(x + 0.058, 2.649, 0.021, x + 0.058, 2.649, 0.337, 0.009, brass);
    }
    // They ring and swing under a finger (owl/answers-49.js).
    stemware([-0.309, -0.143, 0.028, 0.199, 0.365], (x) => {
      pole(x, 2.665, 0.251, 0.042, 0.007, silver);
      pole(x, 2.609, 0.251, 0.004, 0.111, silver);
      ball(x, 2.509, 0.251, 0.099, 0.129, 0.099, 0xe3d2b8, 'white', 'bottleglass');
      ring(x, 2.466, 0.251, 0.043, 0.00158, silver, pi / 2);
    });
  });
}

export function club() {
  for (let z of [-5.377, -3.76]) {
    line(-3.377, 3.814, z, -3.377, 3.221, z, 0.018, bronze);
    pole(-3.377, 3.169, z, 0.147, 0.22, black);
    pole(-3.377, 3.049, z, 0.114, 0.025, 0xffc889, 'white', 'glow');
  }
  bass();
  mic();
  rack();
  group(2.217, 0, -4.243, -pi / 2, () => {
    handhold('The bar', point(0, 0, 0), point(1, 0, 0), 4.42, 0.819, 1.15, false, -1.077);
    for (let z of [0.449, 0.514])
      line(-2.156, 0.213, z, 2.156, 0.213, z, 0.022, brass, 'pole', 'white', 'alloy');
    for (let u of [-2, -1, 0, 1, 2]) line(u, 0.213, 0.353, u, 0.213, 0.564, 0.021, brass);
    for (let j of [-1, 1]) {
      add('cap', j * 0.093, 1.261, -0.217, 0.103, 0.222, 0.103, silver, 'white', 0, 0, 0, 'alloy');
      pole(j * 0.093, 1.391, -0.217, 0.029, 0.039, bronze);
    }
    group(1.636, 1.15, 0.082, 0.31, () => {
      add('round', 0, 0.108, 0, 0.165, 0.216, 0.165, 0xf9e4b6, 'white', 0, 0, 0, 'bottleglass');
      ring(0, 0.216, 0, 0.082, 0.006, brass, pi / 2);
      for (let j = 0; j < 6; j++) {
        box(
          0.032 * sin(6 * j),
          0.091,
          j * 0.021 - 0.05,
          0.074,
          0.143,
          0.001,
          0x779365,
          'white',
          j * 0.485,
          0,
          j * 0.183,
        );
      }
      sign('tips49', 'BAND   FUND', 0, 0.118, 0.087, 0.123, 0.064, '#fbe2a6', '#441e20', 'Courier', 0, 0.12);
    });
    for (let j of [-1, 0, 1]) cocktail(0.872 * j + 0.17, 1.15, 0.181);
  });
  for (let [j, x] of [0.692, 1.779, 2.848].entries())
    if (!hangOn('owl:back' + j, x, 1.98, -7.714, 0, 0.8, 1.12)) framed([1, 3, 2][j], x, 2.027 + 0.178 * cos(j * 3), -7.712, 0.994, 0, brass);
  // Gold line around each picture, with milk-glass sconces above.
  for (let x of [0.901, 2.73]) {
    line(x, 2.866, -7.86, x, 2.866, -7.48, 0.016, brass);
    pole(x, 2.971, -7.473, 0.09, 0.214, 0xffbc71, 'white', 'glow');
    ring(x, 3.078, -7.473, 0.094, 0.009, bronze, pi / 2);
  }
  liftDrink(() => cocktail(-4.03, 1.363, -6.208));
  // Snare brushes.
  brushes(-3.727, 0.616, -2.21 + 0.587, () => {
    for (let dx of [-0.049, 0.058]) {
      let z = -2.21 + 0.587 + dx;
      line(-3.727, 0.616, z, -3.599, 0.616, z - 0.011, 0.009, black);
      for (let t = -4; t <= 4; t++)
        line(-3.599, 0.616, z - 0.011, -3.483, 0.614, z + t * 0.01, 0.001, silver, 'twig');
    }
  });
  // A little standing-room table to the piano player's right.
  group(-1.714, 0, -6.464, 0.09, () => {
    pole(0, 0.48, 0, 0.027, 0.942, black);
    pole(0, 0.016, 0, 0.217, 0.032, bronze);
    pole(0, 0.962, 0, 0.391, 0.056, 0x774324, 'wood');
    solid(0, 0.481, 0, 0.057, 0.962, 0.057);
    solid(0, 0.962, 0, 0.717, 0.056, 0.721);
    liftDrink(() => cocktail(0.055, 0.99, 0.093, true));
    pole(0.128, 1.056, -0.18, 0.048, 0.132, 0xad2926);
    ball(0.126, 1.14, -0.18, 0.024, 0.046, 0.019, 0xffba70, 'white', 'glow');
  });
  // An old Heriz-inspired runner. The pattern is interrupted where feet
  // have worn the wool through to the cotton warp.
  canvas(
    'wineRunner',
    467,
    813,
    (c, w, h) => {
      let r = variation(72835);
      c.fillStyle = '#782026';
      c.fillRect(0, 0, w, h);
      for (let [n, v] of [2, 8, 14, 42, 47, 55, 69].entries()) {
        c.strokeStyle = n === 3 ? '#291e32' : n % 2 ? '#a97b49' : '#d7a968';
        c.lineWidth = n === 3 ? 21 : 3;
        c.strokeRect(v, v, w - 2 * v, h - 2 * v);
      }
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3; j++) {
          let x = 127 + j * 106,
            y = 138 + i * 134;
          for (let k = 0; k < 10; k++) {
            let a = k * 0.628;
            ellipse(c, x + 31 * sin(a), y + 31 * cos(a), 11, 22, k % 2 ? '#bb7741' : '#b59c64', -a);
            ellipse(c, x + 34 * sin(a), y + 34 * cos(a), 4, 13, '#5f2633', -a);
          }
          ellipse(c, x, y, 20, 26, '#222435');
          ellipse(c, x, y, 12, 11, '#a68c53');
        }
      for (let j = 0; j < 2171; j++) ellipse(c, r(48, w - 49), r(121, 745), r(2, 15), r(1, 2.3), '#b388562a');
      stains(c, r, 53181, w, h);
    },
    false,
    213444,
  );
  print(-1.606, 0.00071, -4.018, 1.332, 4.976, 'wineRunner', 0.042, -pi / 2);
  // The outermost pane runs from x 2.218 to 3.48. Keep the entire
  // two-sided sign behind this pane, clear of the mullion and doorpost.
  const pane = 2.849;
  sign('owlGlass', 'LIVE|JAZZ', pane, 2.23, -0.092, 1.03, 0.72, '#34121d', '#ffab62', 'cursive');
  sign('owlGlassIn', 'LATE SET|11 PM', pane, 2.23, -0.098, 1.03, 0.72, '#34121d', '#ffe4b8', 'Georgia', pi);
  box(pane, 2.23, -0.095, 1.046, 0.736, 0.004, black);
  for (const dx of [-0.43, 0.43]) line(pane + dx, 2.59, -0.095, pane + dx, 2.79, -0.095, 0.007, black);
}
