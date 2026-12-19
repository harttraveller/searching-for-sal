import { loft, pipe } from '../assets/profiles.js';
import { pencilStub } from '../assets/household.js';
// The customers' side of Village Coffee: two more tables in the middle of
// the floor, one with the Gazette's crossword and a pair of reading
// glasses, one with Mel's knitting and a glass of tea; the chess clock by
// the board on the last table, black with four seconds left; a sugar
// pourer that pours, and what it spilled, where an ant is at work; the
// bags in the window; the dogs' water bowl by the door; a switch plate.
// Built in the shop frame (x across the shop, +z toward the street).
import { eased } from '../edges.js';
import { add, animateParts, ball, box, group, line, pi, point, pole, ring, solid } from '../render.js';
import { lightSwitch } from '../works.js';
import { touch } from '../touch.js';
import { handhold } from '../perches.js';
import { brass } from '../block.js';
import { cup } from '../pavement-cafe.js';
import { egg } from '../eggs/kit.js';
import { slip, flatSlip, tag } from './sheet.js';
import './words.js';
import { bagInHand, coffeeDoor } from './answers.js';
import { bench } from '../assets/coffee/room/bench.js';

const table = 0.778,
  kraft = 0xb88a58,
  walnut = 0x5a3520,
  now = () => performance.now() / 1000;

// ---- Two tables in the middle of the room -------------------------------
export const middle = [-3.05, -4.85];
function tables() {
  for (const [i, z] of middle.entries())
    group(1.55, 0, z, 0, () => {
      handhold('Marble café table', point(0, 0, 0), point(1, 0, 0), 0.932, 0.932, table, true);
      ring(0, 0.76, 0, 0.466, 0.006, brass, pi / 2);
      if (!i) {
        // The crossword, half done in pen; the glasses open beside it.
        flatSlip('cfCross', 0.05, table + 0.0012, 0.05, 0.2, 0xf1ead8, 0.25);
        pencilStub(0.22, table, 0.12, 0.676, 0x1d2a4a, 0.126);
        group(-0.16, table, 0.18, 0.7, () => {
          const frame = 0x2b2420;
          line(-0.007, 0.031, 0, 0.007, 0.031, 0, 0.0016, frame);
          for (const s of [-1, 1]) {
            ring(0.026 * s, 0.0235, 0, 0.021, 0.0025, frame);
            ball(0.026 * s, 0.0235, 0, 0.041, 0.041, 0.001, 0xcad9db, 'white', 'bottleglass');
            line(0.046 * s, 0.029, 0, 0.049 * s, 0.026, -0.084, 0.0014, frame);
            line(0.049 * s, 0.026, -0.084, 0.044 * s, 0.003, -0.115, 0.0024, frame);
            ball(0.044 * s, 0.003, -0.115, 0.005, 0.006, 0.006, frame);
          }
        });
        cup(-0.12, -0.17, true, table);
      } else {
        // Mel's knitting: a sock on four needles, the ball, the card.
        group(0.02, table + 0.03, 0.08, 0.5, () => {
          line(-0.06, 0, 0, 0.06, 0, 0, 0.028, 0x7c2f3a);
          for (let k = 0; k < 7; k++) ring(-0.05 + 0.017 * k, 0, 0, 0.0285, 0.003, 0x6a2531, 0, pi / 2);
          for (let k = 0; k < 4; k++) {
            const a = (k * pi) / 2;
            line(
              0.03,
              0.022 * Math.sin(a),
              0.022 * Math.cos(a),
              0.13,
              0.03 * Math.sin(a) - 0.01,
              0.03 * Math.cos(a),
              0.0016,
              0xb9b4a8,
              'pole',
              'white',
              'alloy',
            );
          }
        });
        ball(-0.2, table + 0.034, 0.12, 0.07, 0.066, 0.07, 0x7c2f3a);
        for (let k = 0; k < 5; k++) ring(-0.2, table + 0.034, 0.12, 0.035, 0.003, 0x6a2531, 0.6 * k, 0.9 * k);
        line(-0.17, table + 0.01, 0.12, -0.04, table + 0.005, 0.08, 0.0012, 0x7c2f3a);
        flatSlip('cfKnit', 0.18, table + 0.0012, -0.12, 0.13, 0xe9e1cc, -0.3);
        cup(-0.1, -0.2, false, table);
      }
    });
}
// ---- The chess clock on the last table ---------------------------------
// The board is the pier game, Gita against Manny. Black has four seconds.
function chessClock() {
  const st = { run: -1, since: 0, left: [192, 4], fell: -1, audio: null, pressed: -1 };
  const remaining = (k) => Math.max(0, st.left[k] - (st.run === k ? now() - st.since : 0));
  group(3.16, table, -6.183, 0, () => {
    group(-0.02, 0, -0.31, -0.6, () => {
      box(0, 0.035, 0, 0.17, 0.07, 0.055, walnut, 'wood');
      box(0, 0.035, 0.0279, 0.152, 0.064, 0.001, 0xf4efe3, 'white', 0, 0, 0, 'label');
      tag('cfClock', 0, 0.035, 0.0287, 0.15);
      for (const k of [0, 1]) {
        const cx = k ? 0.0375 : -0.0375;
        ring(cx, 0.035, 0.03, 0.028, 0.0021, brass);
        line(cx, 0.035, 0.029, cx, 0.035, 0.032, 0.002, brass);
        pole(cx, 0.071, 0, 0.007, 0.005, brass);
        // A minute hand on each dial, the flag on black's.
        const hand = animateParts(
          cx,
          0.035,
          0.0295,
          (m) => {
            const r = remaining(k);
            if (k === 1 && st.run === 1 && r <= 0) {
              st.left[1] = 0;
              st.run = -1;
              st.fell = now();
              flag.asleep = false;
              st.audio?.coffee?.('flag');
              egg(
                'coffee-flag',
                'The flag',
                'You started black’s clock on the chess table at Village Coffee and the flag fell four seconds later.',
              );
            }
            m.makeRotationZ((-2 * pi * ((3600 - r) % 3600)) / 3600);
            return st.run !== k;
          },
          () => box(cx, 0.035 + 0.011, 0.0297, 0.0016, 0.022, 0.0008, 0x161616),
          4,
        );
        st[k] = hand;
        // The button on top: down on the side whose clock is stopped.
        const button = animateParts(
          cx,
          0.07,
          0,
          (m) => {
            m.makeTranslation(0, st.pressed === k ? -0.006 : 0, 0);
            return true;
          },
          () => {
            pole(cx, 0.078, 0, 0.007, 0.016, walnut);
            pole(cx, 0.087, 0, 0.009, 0.004, 0x1a1a1a);
          },
          4,
        );
        st['b' + k] = button;
      }
      const flag = animateParts(
        0.0375 + 0.002,
        0.035 + 0.026,
        0.03,
        (m) => {
          const t = st.fell < 0 ? 0 : now() - st.fell;
          m.makeRotationZ(-1.4 * Math.min(1, t / 0.15));
          return st.fell < 0 || t > 0.2;
        },
        () => box(0.0375 + 0.002 + 0.004, 0.035 + 0.026, 0.0302, 0.008, 0.003, 0.0008, 0xb02018),
        4,
      );
      flag.asleep = true;
      touch(0, 0.09, 0, 0.1, 1.5, 'Press the clock', (audio) => {
        st.audio = audio;
        // White moved last: the first press starts black's clock.
        const next = st.run === -1 ? 1 : 1 - st.run;
        if (st.run !== -1) st.left[st.run] = remaining(st.run);
        if (st.left[next] > 0 && st.left[1 - next] > 0) {
          st.run = next;
          st.since = now();
        } else st.run = -1;
        st.pressed = 1 - next;
        for (const k of [0, 1]) st[k].asleep = st['b' + k].asleep = false;
        flag.asleep = st.left[1] > 0;
        audio.coffee?.('clock', next);
      });
    });
  });
}
// ---- The sugar pourer on the second banquette table, and the commons ---
function sugar() {
  group(3.16, 0, -3.902, 0, () => {
    const pour = { since: -9 };
    const px = -0.25,
      pz = -0.1;
    const tilt = animateParts(
      px,
      table,
      pz - 0.035,
      (m) => {
        const t = now() - pour.since;
        m.makeRotationX(-1.6 * Math.sin(pi * Math.min(1, Math.max(0, t) / 1.8)));
        return t > 1.9;
      },
      () => {
        add('round', px, table + 0.06, pz, 0.066, 0.12, 0.066, 0xe4efec, 'white', 0, 0, 0, 'bottleglass');
        add('round', px, table + 0.036, pz, 0.059, 0.065, 0.059, 0xfbfaf6);
        ball(px + 0.003, table + 0.067, pz, 0.05, 0.021, 0.056, 0xfbfaf6);
        add(
          loft('dinerSugar', [
            [0, 0.033],
            [0.003, 0.035],
            [0.014, 0.035],
            [0.022, 0.027],
            [0.027, 0.017],
            [0.03, 0.004],
          ]),
          px,
          table + 0.12,
          pz,
          1,
          1,
          1,
          0xc9c6bf,
          'white',
          0,
          0,
          0,
          'alloy',
        );
        add(
          loft(
            'canePourer',
            [
              [0, 0.006],
              [0.046, 0.005],
              [0.046, 0.0035],
              [0, 0.004],
            ],
            16,
          ),
          px,
          table + 0.145,
          pz,
          1,
          1,
          1,
          0xc9c6bf,
          'white',
          -0.609,
          0,
          0,
          'alloy',
        );
      },
    );
    tilt.asleep = true;
    touch(px, table + 0.08, pz, 0.07, 1.5, 'Pour some sugar', (audio) => {
      if (now() - pour.since < 2) return;
      pour.since = now();
      tilt.asleep = false;
      audio.coffee?.('pour');
    });
    // The spill: cane sugar, each grain a clear prism, a few broken.
    const cx = -0.2,
      cz = -0.25;
    for (let k = 0; k < 150; k++) {
      const a = k * 2.39996,
        r = 0.038 * Math.sqrt(k / 150) * (1 + 0.25 * Math.sin(k * 7.1)),
        s = 0.0005 + (0.0004 * ((k * 37) % 11)) / 11;
      box(
        cx + r * Math.cos(a),
        table + s * 0.4,
        cz + r * Math.sin(a),
        s * 1.3,
        s * 0.8,
        s,
        k % 7 ? 0xffffff : 0xf6f3ea,
        'white',
        a,
        0.3 * Math.sin(k),
        0.2 * Math.cos(k * 3),
        'label',
      );
    }
    // The packet it came from, torn along the top.
    group(-0.31, table + 0.0006, -0.17, 0.4, () => {
      add('plane', 0, 0, 0, 0.05, 0.03, 1, 0xf6f1e4, 'white', -pi / 2);
      tag('cfSugar', 0, 0.0004, 0, 0.046, 0, -pi / 2);
      add('plane', 0.032, 0.0008, -0.016, 0.03, 0.006, 1, 0xf6f1e4, 'white', -pi / 2, 0.3);
    });
    // A worker ant carrying one grain home, round and round the spill.
    group(cx, table, cz, 0, () => {
      const r = 0.045;
      animateParts(
        0,
        0,
        0,
        (m, time) => {
          m.makeRotationY(time * 0.22);
          return false;
        },
        () => {
          const y = 0.0011,
            dark = 0x1d130e;
          ball(r, y + 0.0002, 0.0019, 0.0013, 0.0012, 0.0018, dark, 'white', 'porcelain');
          ball(r, y, 0.0007, 0.0004, 0.0004, 0.0005, dark);
          ball(r, y + 0.0001, -0.0002, 0.0007, 0.0007, 0.0013, dark);
          ball(r, y + 0.0003, -0.0014, 0.0011, 0.0009, 0.001, dark);
          for (const s of [-1, 1]) {
            line(r + 0.0003 * s, y + 0.0006, -0.0018, r + 0.0011 * s, y + 0.0011, -0.0026, 0.00012, dark);
            line(r + 0.0011 * s, y + 0.0011, -0.0026, r + 0.0013 * s, y + 0.0004, -0.0032, 0.0001, dark);
            for (const [dz, fz] of [
              [-0.0005, -0.0016],
              [-0.0001, 0.0001],
              [0.0003, 0.0016],
            ]) {
              line(r, y, dz, r + 0.0014 * s, y + 0.0006, dz + (fz - dz) * 0.4, 0.00012, dark);
              line(r + 0.0014 * s, y + 0.0006, dz + (fz - dz) * 0.4, r + 0.0022 * s, 0.00005, fz, 0.0001, dark);
            }
          }
          box(r, y + 0.0004, -0.0024, 0.0009, 0.0006, 0.0007, 0xfdfcf8, 'white', 0.4, 0.3, 0, 'porcelain');
        },
        2,
      );
    });
  });
}
// ---- The bags in the left window, for sale ------------------------------
function windowDisplay() {
  group(-1.4, 0, -0.45, 0, () => {
    box(0, 0.25, 0, 0.9, 0.5, 0.36, 0x6b4a2e, 'wood');
    solid(0, 0.25, 0, 0.9, 0.5, 0.36);
    box(0, 0.66, -0.12, 0.9, 0.32, 0.12, 0x6b4a2e, 'wood');
    solid(0, 0.67, -0.12, 0.9, 0.3, 0.12);
    for (let k = 0; k < 5; k++) {
      const x = -0.34 + 0.17 * k,
        y = k % 2 ? 0.82 : 0.5,
        z = k % 2 ? -0.12 : 0.06;
      const bag = () => {
        eased(x, y + 0.079, z, 0.12, 0.158, 0.075, kraft);
        for (const s of [-1, 1]) box(x, y + 0.174, z + s * 0.019, 0.117, 0.003, 0.056, kraft, 'white', 0, s * 0.81);
        eased(x, y + 0.2, z, 0.119, 0.021, 0.012, 0xa67a4a);
        box(x, y + 0.194, z + 0.008, 0.1, 0.005, 0.004, 0xd5bd88);
        slip('cfRetail', x, y + 0.09, z + 0.0385, 0.09, 0xe9dcc0, 0, 0, 0, 1.0);
      };
      if (k === 2) bagInHand(x, y + 0.1, z, bag);
      else bag();
    }
    group(0.1, 0.5, 0.12, 0, () => {
      box(0, 0.09, 0, 0.22, 0.15, 0.01, 0x1f2a26, 'white', 0, -0.15);
      slip('cfPrice', 0, 0.09, 0.008, 0.19, 0x1f2a26, 0, -0.15, 0, 1.0);
      line(0, 0.01, -0.06, 0, 0.13, 0.0, 0.004, walnut);
    });
    for (let k = 0; k < 30; k++)
      ball(
        -0.38 + 0.025 * (k % 11),
        0.505,
        0.14 + 0.012 * Math.floor(k / 11),
        0.011,
        0.007,
        0.008,
        k % 3 ? 0x4a2412 : 0x3a1a0c,
      );
  });
}
// ---- The dogs' water bowl by the door ------------------------------------
function bowl() {
  const c = 0xbab7ae;
  add(
    loft(
      'cafeDogBowl',
      [
        [0, 0],
        [0, 0.106],
        [0.004, 0.109],
        [0.04, 0.099],
        [0.044, 0.101],
        [0.046, 0.098],
        [0.044, 0.093],
        [0.012, 0.086],
        [0.009, 0.07],
        [0.009, 0],
      ],
      40,
    ),
    -0.5,
    0,
    -0.55,
    1,
    1,
    1,
    c,
    'white',
    0,
    0,
    0,
    'metal',
  );
  add(
    loft(
      'lappingWater',
      [
        [0.012, 0],
        [0.012, 0.084],
        [0.036, 0.09],
        [0.033, 0.087],
        [0.032, 0],
      ],
      40,
    ),
    -0.5,
    0,
    -0.55,
    1,
    1,
    1,
    0xaecbd1,
    'white',
    0,
    0,
    0,
    'bottleglass',
  );
}
export function coffeeRoom() {
  bench();
  tables();
  chessClock();
  sugar();
  windowDisplay();
  bowl();
  lightSwitch(0.98, 1.405, -7.86, 0);
  coffeeDoor();
}
