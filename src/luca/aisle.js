import { saucer } from '../assets/household.js';
import * as T from 'three';
import { eased } from '../edges.js';
import { loft, pipe, spring } from '../assets/profiles.js';
import { perforated } from '../assets/perforated.js';
import { tableRadio } from '../assets/table-radio.js';
// The working side of Luca's: the aisle between the left wall and the
// marble, where Gio works. A soda fountain with four taps at the front of
// it, the wall phone and Mara's book of who owes under it, a radio on the
// bottle shelf, the flour against the wall, the floor mixer by the oven,
// shelves under the counter, the ticket rail over the make line.
// Shop frame: x across the room (the left wall at -4.94), z out to the
// street (0 at the door), floor at 0.
import { add, animateParts, ball, box, capture, group, line, pi, plane, pole, ring, solid, tintPart, wall } from '../render.js';
import { mover, slide } from '../works.js';
import { touch } from '../touch.js';
import { tag, slip, canLabel } from './sheet.js';
import { tickets } from './words.js';
import { variation } from '../street-trees.js';
import { dunes } from './small.js';

const steel = 0xb7b9b4,
  dull = 0x8f918c,
  enamel = 0xe8e1d0,
  porcelain = 0xffedcf,
  bakelite = 0x5a2e1c;
const metal = (x, y, z, w, h, d, c = steel, ry = 0, rx = 0, rz = 0) => box(x, y, z, w, h, d, c, 'white', ry, rx, rz, 'metal');
const round = (x, y, z, r, h, c, mode = 'lit', map = 'white') => add('round', x, y, z, 2 * r, h, 2 * r, c, map, 0, 0, 0, mode);

// After a while a tap shuts itself: the hand lets go of the lever.
function letGo(item, after) {
  clearTimeout(item.timer);
  item.timer = setTimeout(() => {
    item.state.goal = 0;
    item.motion.asleep = false;
    item.done?.();
  }, after);
}

function fountain() {
  // A steel cabinet against the left wall, the ice bin in it, the tower
  // of four taps on top facing the aisle, a drip tray, the cups.
  const X = -4.66,
    Z = -1.1;
  wall(X, 0.45, Z, 0.54, 0.9, 0.62, steel, 'white');
  metal(X + 0.272, 0.45, Z, 0.006, 0.82, 0.58, dull);
  for (const s of [-1, 1]) metal(X + 0.276, 0.62, Z + s * 0.14, 0.01, 0.02, 0.12, 0x6b6d69);
  metal(X, 0.905, Z, 0.56, 0.02, 0.64);
  // The tower.
  metal(X - 0.12, 1.06, Z, 0.16, 0.3, 0.5, 0xcfd1cc);
  metal(X - 0.03, 1.2, Z, 0.04, 0.05, 0.52, 0x9a1f17);
  metal(X + 0.12, 0.93, Z, 0.22, 0.03, 0.52, 0x5d5f5b);
  for (let k = 0; k < 13; k++) metal(X + 0.12, 0.947, Z - 0.24 + k * 0.04, 0.2, 0.004, 0.012, 0x2e302d);
  const colours = [0x3a1a0c, 0xd06a12, 0x9c7a2a, 0xd8e2e6];
  for (let k = 0; k < 4; k++) {
    const z = Z - 0.18 + k * 0.12;
    line(X - 0.04, 1.13, z, X + 0.05, 1.13, z, 0.015, steel, 'round', 'white', 'metal');
    round(X + 0.05, 1.124, z, 0.02, 0.033, steel, 'metal');
    round(X + 0.05, 1.103, z, 0.013, 0.014, 0x27231f);
    ring(X + 0.05, 1.098, z, 0.013, 0.002, steel, pi / 2);
    metal(X - 0.01, 1.18, z, 0.04, 0.038, 0.099, [0xd7b88e, 0xffb34a, 0xf2da78, 0xbbd9df][k]);
    tag('lcTap' + k, X + 0.012, 1.18, z, 0.085, pi / 2);
    // The lever and the stream it lets go.
    const item = mover(
      X + 0.02,
      1.13,
      z,
      (m, s) => m.makeRotationZ(-0.35 * s),
      {
        title: [['Pour a cola', 'Pour an orange', 'Pour a ginger ale', 'Pour a seltzer'][k], 'Let go of the lever'],
        sound: 'none',
        kind: 'tap',
        time: 0.15,
        reach: 1.5,
        hit: [X + 0.05, 1.1, z, 0.08, 0.1, 0.05],
        then: (on, audio) => {
          audio.luca?.('fizz', on, [15.35 + -z, 1.0, 2 + X]);
          if (on) letGo(item, 2600);
        },
      },
      () => {
        line(X + 0.02, 1.13, z + 0.014, X + 0.08, 1.06, z + 0.024, 0.006, 0x1d1d1b, 'pole', 'white', 'metal');
        ball(X + 0.085, 1.055, z + 0.024, 0.018, 0.018, 0.018, 0x1d1d1b, 'white', 'metal');
      },
    );
    item.done = () => null;
    animateParts(
      X + 0.05,
      1.1,
      z,
      (m) => m.makeScale(1, item.state.s > 0.6 ? 1 : 0.001, 1),
      () => pole(X + 0.05, 1.02, z, 0.0035, 0.16, colours[k], 'white', 'bottleglass'),
      6,
    );
  }
  // Paper cups in a sleeve, a lid stack, the scoop on its hook.
  for (let k = 0; k < 2; k++) {
    metal(X - 0.05, 0.913, Z + 0.4 + k * 0.1, 0.2, 0.025, 0.1);
    pole(X - 0.04, 1.05 + 0.002 * k, Z + 0.4 + k * 0.1, 0.04, 0.27, 0xf4f0e6);
    add('cap', X - 0.04, 1.2, Z + 0.4 + k * 0.1, 0.085, 0.03, 0.085, 0xb7281c, 'white', pi);
  }
}

function phone() {
  // A beige wall set forward of the menu, receiver on its hook; under it
  // a shelf with Mara's book open at October, a pencil, the card of
  // numbers taped to the plaster.
  const X = -4.93,
    Z = -0.43,
    Y = 1.5;
  group(X, Y, Z, pi / 2, () => {
    eased(0, 0, 0.04, 0.12, 0.22, 0.08, 0xd9cdb4, 0, 0, 0, 'lit', 'white', 0.2);
    eased(-0.058, 0.036, 0.073, 0.055, 0.013, 0.039, 0xa09078);
    eased(-0.078, 0.046, 0.092, 0.012, 0.023, 0.012, 0xa09078);
    ring(0, 0.03, 0.082, 0.035, 0.006, 0xbcae94, 0, 0);
    add('round', 0, 0.03, 0.083, 0.063, 0.007, 0.063, 0xf4ece0, 'white', pi / 2);
    add('round', 0, 0.03, 0.088, 0.028, 0.003, 0.028, 0xbcae94, 'white', pi / 2);
    for (let k = 0; k < 10; k++) {
      const a = 0.5 + k * 0.5;
      ball(0.022 * Math.cos(a), 0.03 + 0.022 * Math.sin(a), 0.087, 0.008, 0.008, 0.004, 0x2e2a26);
    }
    const lead = pipe(
      'coilLead',
      [
        [0, -0.1, 0.04],
        [0, -0.23, 0.04],
        [-0.016, -0.274, 0.05],
        [-0.055, -0.25, 0.084],
      ],
      0.0025,
    );
    add(lead, 0, 0, 0, 1, 1, 1, 0xc4b9a1);
  });
  let lifted = false;
  const handset = mover(
    X,
    Y,
    Z,
    (m, s) => m.makeTranslation(0.26 * s, -0.24 * s, 0.05 * s),
    {
      title: ['Lift the receiver', 'Hang up'],
      sound: 'none',
      kind: 'phone',
      time: 0.3,
      reach: 1.6,
      hit: [X + 0.1, Y, Z + 0.075, 0.08, 0.26, 0.08],
      then: (on, audio, notify) => {
        lifted = on;
        audio.luca?.('phone', on);
        audio.luca?.('tone', on, [15.35 - Z, Y, 2 + X]);
        if (on)
          setTimeout(() => {
            if (!lifted) return;
            audio.luca?.('tone', false, [15.35 - Z, Y, 2 + X]);
            audio.luca?.('crossed', true, [15.35 - Z, Y, 2 + X]);
            notify(
              '“…two large, one plain, and the knots… no, Fifty-one, the second floor, he’s on nights, leave it with the—” The line clicks and the tone comes back.',
              6200,
            );
            setTimeout(() => lifted && audio.luca?.('tone', true, [15.35 - Z, Y, 2 + X]), 3200);
          }, 2400);
      },
    },
    () =>
      group(X, Y, Z, pi / 2, () => {
        const grip = loft('receiver', [
          [-0.126, 0],
          [-0.118, 0.022, 0.017, 0.001],
          [-0.091, 0.032, 0.031],
          [-0.068, 0.029, 0.022, 0.009],
          [-0.062, 0.02, 0.017, 0.014],
          [0, 0.016, 0.014, 0.023],
          [0.062, 0.02, 0.017, 0.014],
          [0.07, 0.028, 0.021, 0.009],
          [0.093, 0.031, 0.029],
          [0.117, 0.022, 0.019],
          [0.126, 0],
        ]);
        add(grip, -0.075, 0, 0.098, 1, 1, 1, 0xd9cdb4);
        const pinholes = [
          [0, 0, 0.003],
          ...Array.from({ length: 9 }, (_, j) => [
            0.016 * Math.sin((j * 2 * pi) / 9),
            0.016 * Math.cos((j * 2 * pi) / 9),
            0.0023,
          ]),
        ];
        for (const y of [-0.094, 0.094]) {
          add('round', -0.075, y, 0.085, 0.067, 0.023, 0.067, 0xd2c5aa, 'white', pi / 2);
          ring(-0.075, y, 0.074, 0.032, 0.003, 0xbcae94);
          add('round', -0.075, y, 0.073, 0.053, 0.001, 0.053, 0x422f23, 'white', pi / 2);
          add(
            perforated('handsetPlate', 0.06, 0, 0.003, pinholes),
            -0.075,
            y,
            0.073,
            1,
            1,
            1,
            0xd9cdb4,
            'white',
            -pi / 2,
          );
        }
      }),
  );
  // The end of the lead stays fixed, the coil stretches with the receiver.
  const vertical = new T.Vector3(0, 1, 0),
    axis = new T.Vector3(),
    rotation = new T.Quaternion();
  animateParts(
    X + 0.084,
    Y - 0.25,
    Z + 0.055,
    (m) => {
      const t = handset.state.s,
        f = t * t * (3 - 2 * t);
      axis.set(0.014 + 0.26 * f, 0.13 - 0.24 * f, 0.02 + 0.05 * f);
      const length = axis.length();
      m.makeRotationFromQuaternion(rotation.setFromUnitVectors(vertical, axis.normalize())).scale(
        axis.set(1, length, 1),
      );
    },
    () => add(spring('handsetFlex', 17, 0.007, 0.0019, 1), X + 0.084, Y - 0.25, Z + 0.055, 1, 1, 1, 0xc4b9a1),
    4,
  );
  // The shelf, the book, the pencil, the card.
  group(X, 1.12, Z, pi / 2, () => {
    box(0, 0, 0.11, 0.34, 0.02, 0.22, 0x8a5a33, 'wood');
    for (const s of [-1, 1]) box(s * 0.15, -0.06, 0.03, 0.02, 0.1, 0.06, 0x6a4123, 'wood');
    box(0, 0.016, 0.12, 0.32, 0.012, 0.2, 0x1b1a19);
    slip('lcLedgerL', -0.077, 0.024, 0.12, 0.15, 0xf3ead2, 0, -pi / 2);
    slip('lcLedgerR', 0.077, 0.024, 0.12, 0.15, 0xf3ead2, 0, -pi / 2);
    line(0.02, 0.03, 0.06, 0.15, 0.032, 0.14, 0.004, 0xd9a521, 'pole');
  });
  slip('lcPhone', X + 0.004, 1.42, Z - 0.17, 0.1, 0xf6efdc, pi / 2, 0, 0.04);
}

function radio() {
  // A brown table set on the bottle shelf, its dial lit when it plays.
  const X = -4.7,
    Z = -1.62,
    Y = 1.056;
  const dial = tableRadio(X, Y, Z);
  let station = 0;
  const at = [15.35 - Z, Y + 0.1, 2 + X];
  const show = () => dial.forEach((p) => tintPart(p, station ? 4.2 : 1));
  touch(
    X + 0.08,
    Y + 0.09,
    Z,
    0.14,
    1.5,
    () => ['Turn the radio on', 'Turn the dial', 'Turn the radio off'][station],
    (audio) => {
      station = (station + 1) % 3;
      audio.luca?.('radio');
      audio.fixture?.('talk', station === 1, at);
      audio.fixture?.('radio', station === 2, at, 0.97);
      show();
    },
  ).arm = true;
}

function flour() {
  // Two sacks from the mill, one opened and rolled down with the scoop in.
  const r = variation(4711);
  for (const [z, y, h, lean] of [
    [-2.75, 0.17, 0.34, 0.02],
    [-2.78, 0.48, 0.28, -0.03],
    [-3.36, 0.2, 0.4, 0.04],
  ]) {
    group(-4.68, y, z, pi / 2 + lean, () => {
      eased(0, 0, 0, 0.55, h, 0.42, 0xeee4cf, 0, 0, 0, 'lit', 'white', 0.175);
      tag('lcSack', 0, 0, 0.211, h * 0.585);
      // Indented side folds continue up to the doubled selvage.
      for (const s of [-1, 1]) {
        eased(s * 0.262, 0, 0, 0.029, h * 0.77, 0.025, 0xcfc2a5, 0, 0.06);
        for (const e of [-1, 1]) {
          add(
            'ball',
            s * 0.242,
            h * 0.18 * e,
            0.15,
            0.029,
            h * 0.35,
            0.093,
            0xe3d8bf,
            'white',
            e * 0.49,
            0,
            s * e * 0.41,
          );
        }
      }
      if (h < 0.4) {
        eased(0, h * 0.478, 0.045, 0.47, 0.024, 0.18, 0xe9ddc2, 0, -0.06);
        line(-0.23, h * 0.5, 0.13, 0.23, h * 0.5, 0.13, 0.005, 0xbcae92);
      }
    });
  }
  const fold = loft('flourRoll', [
    [0.32, 0.2, 0.264],
    [0.388, 0.196, 0.26],
    [0.395, 0.202, 0.268],
    [0.417, 0.2, 0.265],
    [0.425, 0.182, 0.242],
    [0.39, 0.179, 0.24],
  ]);
  add(fold, -4.68, 0, -3.36, 1, 1, 1, 0xe2d6bc, 'white', 0, 0.04);
  ball(-4.68, 0.43, -3.36, 0.3, 0.12, 0.4, 0xfbf6ea);
  line(-4.64, 0.47, -3.3, -4.55, 0.62, -3.22, 0.012, steel, 'pole', 'white', 'metal');
  ball(-4.66, 0.47, -3.33, 0.09, 0.05, 0.11, steel, 'white', 'metal');
  // Spilt flour on the floor at the foot of the sacks.
  for (let k = 0; k < 40; k++)
    ball(
      -4.4 + r(-0.05, 0.25),
      0.002,
      -3.1 + r(-0.5, 0.4),
      r(0.01, 0.05),
      0.003,
      r(0.01, 0.05),
      0xf6efe0,
      'white',
      'petal',
    );
}

function mixer() {
  // A floor mixer by the oven, the dough for tomorrow turning in it.
  const X = -4.6,
    Z = -4.38;
  const cast = 0x6c7c72,
    base = 0x455a52;
  solid(X, 0.25, Z, 0.42, 0.5, 0.42);
  eased(X, 0.05, Z, 0.42, 0.1, 0.42, base);
  eased(X - 0.1, 0.63, Z, 0.192, 1.09, 0.241, cast);
  eased(X - 0.01, 1.25, Z, 0.49, 0.232, 0.261, cast, 0, 0, 0, 'lit', 'white', 0.34);
  round(X + 0.158, 1.155, Z, 0.081, 0.09, base, 'metal');
  round(X + 0.158, 1.1, Z, 0.054, 0.036, steel, 'metal');
  for (const s of [-1, 1]) {
    const f = Z + s * 0.17;
    eased(X + 0.044, 0.72, f, 0.38, 0.041, 0.036, base);
    eased(X - 0.09, 0.72, Z + s * 0.123, 0.14, 0.083, 0.104, cast);
    eased(X + 0.16, 0.742, Z + s * 0.157, 0.095, 0.022, 0.063, steel, 0, 0, 0, 'metal');
    round(X + 0.16, 0.76, f, 0.009, 0.023, dull, 'metal');
    for (let j = 0; j < 6; j++) metal(X - 0.15 + j * 0.025, 1.268, Z + s * 0.131, 0.009, 0.058, 0.003, 0x2b3632);
    for (const a of [-1, 1]) round(X + 0.148 * a, 0.015, Z + 0.15 * s, 0.032, 0.03, 0x332d28);
  }
  const bowl = loft(
    'hobartBowl',
    [
      [0.546, 0],
      [0.546, 0.062],
      [0.556, 0.097],
      [0.59, 0.134],
      [0.635, 0.153],
      [0.722, 0.161],
      [0.87, 0.163],
      [0.874, 0.17],
      [0.88, 0.171],
      [0.883, 0.165],
      [0.88, 0.157],
      [0.7, 0.155],
      [0.619, 0.143],
      [0.575, 0.107],
      [0.557, 0.046],
      [0.557, 0],
    ],
    36,
  );
  add(bowl, X + 0.16, 0, Z, 1, 1, 1, steel, 'white', 0, 0, 0, 'metal');
  ball(X + 0.16, 0.661, Z, 0.285, 0.192, 0.29, 0xefe1bc);
  let running = false;
  animateParts(
    X + 0.16,
    0.95,
    Z,
    (m, t) => {
      m.makeRotationY(running ? (performance.now() / 1000) * 5 : 0.4);
    },
    () => {
      const hook = pipe(
        'spiralHook',
        [
          [0, 1.093, 0],
          [0, 0.96, 0],
          [0.03, 0.91, 0.012],
          [0.072, 0.864, 0.037],
          [0.082, 0.819, -0.032],
          [0.031, 0.747, -0.083],
          [-0.072, 0.683, -0.038],
          [-0.076, 0.664, 0.054],
        ],
        0.0115,
        33,
      );
      add(hook, X + 0.16, 0, Z, 1, 1, 1, steel, 'white', 0, 0, 0, 'metal');
      round(X + 0.16, 1.027, Z, 0.023, 0.065, dull, 'metal');
      ball(X + 0.196, 0.722, Z - 0.034, 0.201, 0.114, 0.19, 0xf2e4c4);
    },
    6,
  );
  const at = [15.35 - Z, 0.9, 2 + X];
  touch(
    X - 0.04,
    1.2,
    Z + 0.14,
    0.1,
    1.5,
    () => (running ? 'Stop the mixer' : 'Run the mixer'),
    (audio) => {
      running = !running;
      audio.luca?.('radio');
      audio.luca?.('mixer', running, at);
    },
  ).arm = true;
  box(X - 0.04, 1.2, Z + 0.135, 0.05, 0.03, 0.01, 0x9a1f17);
}

function underCounter() {
  // The working face of the counter is open shelving, in the counter's
  // own frame (makeLine in luca.js): x along it, the working side at -z.
  group(-2.735, 0, -2.753, pi / 2, () => {
    const z = -0.31;
    for (const y of [0.07, 0.48]) box(0, y, z, 4.2, 0.025, 0.42, 0x8a8c88, 'white', 0, 0, 0, 'metal');
    // Sheet pans in a stack, dough boxes, tins, a wheel of pecorino.
    for (let k = 0; k < 9; k++) {
      const y = 0.086 + k * 0.021;
      metal(-1.6, y, z, 0.46, 0.005, 0.33);
      for (const s of [-1, 1]) {
        metal(-1.6, y + 0.011, z + s * 0.164, 0.462, 0.021, 0.004, dull);
        metal(-1.6 + s * 0.229, y + 0.011, z, 0.004, 0.021, 0.325, dull);
      }
    }
    for (let k = 0; k < 4; k++) {
      const y = 0.12 + k * 0.08;
      eased(-0.95, y, z, 0.6, 0.075, 0.38, 0xf1efe8);
      eased(-0.95, y + 0.035, z, 0.613, 0.01, 0.394, 0xd8d4c8);
      eased(-0.95, y + 0.014, z - 0.19, 0.1, 0.021, 0.011, 0xb7b3a9);
      eased(-0.95, y + 0.009, z - 0.197, 0.095, 0.008, 0.012, porcelain);
    }
    for (let k = 0; k < 7; k++) {
      const x = -0.35 + (k % 4) * 0.19,
        y = 0.083 + Math.floor(k / 4) * 0.2;
      const zz = z + 0.03 * (k % 2);
      round(x, y + 0.1, zz, 0.084, 0.195, steel, 'metal');
      round(x, y + 0.1, zz, 0.085, 0.141, k % 3 ? 0xe8c880 : 0xc07845);
      for (const h of [0.004, 0.195]) ring(x, y + h, zz, 0.084, 0.004, dull, pi / 2);
      canLabel('lcTin', x, y + 0.1, zz, 0.086, pi);
    }
    pole(0.65, 0.17, z, 0.15, 0.17, 0xe6c98a);
    ring(0.65, 0.17, z, 0.15, 0.02, 0x2b1a12, pi / 2, 0);
    // A box of paper plates, a gallon of peppers, a bucket of olive oil.
    box(1.15, 0.2, z, 0.34, 0.24, 0.3, 0xb98a55);
    pole(1.6, 0.2, z, 0.1, 0.26, 0xd3e0b8, 'white', 'bottleglass');
    for (let k = 0; k < 12; k++)
      ball(1.6 + 0.05 * Math.sin(k * 2), 0.11 + k * 0.017, z + 0.05 * Math.cos(k * 2), 0.04, 0.05, 0.04, 0xb2301a);
    round(1.6, 0.337, z, 0.103, 0.019, 0x8d351e, 'metal');
    eased(1.95, 0.24, z, 0.25, 0.32, 0.18, 0x5e6e2b, 0, 0, 0, 'metal');
    for (const y of [0.087, 0.396]) eased(1.95, y, z, 0.255, 0.009, 0.185, steel, 0, 0, 0, 'metal');
    round(2.023, 0.411, z, 0.027, 0.023, 0x993d29);
    tag('lcOil', 1.95, 0.25, z - 0.093, 0.2, pi);
    // Upper shelf: stacked paper plates, folded aprons, the bench brush.
    const flutes = [
      [0, 0],
      [0, 0.085],
    ];
    for (let j = 0; j < 12; j++) flutes.push([j * 0.01 + 0.01, 0.12], [j * 0.01 + 0.01, 0.11]);
    flutes.push([0.116, 0.08], [0.116, 0]);
    for (let k = 0; k < 3; k++) add(loft('pizzeriaPlates', flutes), -1.5 + k * 0.3, 0.493, z, 1, 1, 1, 0xf7f3ea);
    for (let j = 0; j < 3; j++) eased(-0.6, 0.506 + j * 0.028, z, 0.38, 0.03, 0.3, 0xece6d8, j * 0.018);
    box(0.2, 0.52, z, 0.35, 0.05, 0.08, 0xc58b4a, 'wood');
    for (let k = 0; k < 16; k++) box(0.05 + k * 0.02, 0.5, z + 0.03, 0.01, 0.035, 0.03, 0x3d2a1a);
  });
}

function makeLine() {
  // On the marble, in the counter's frame: the ticket rail over the
  // working edge, the cutter, the scraper, the semolina, basil in water,
  // grated cheese, the oil tin with its spout.
  group(-2.735, 0, -2.753, pi / 2, () => {
    const top = 1.1965,
      edge = -0.47;
    for (const x of [0.25, 1.45]) pole(x, top + 0.17, edge, 0.008, 0.34, steel, 'white', 'metal');
    metal(0.85, top + 0.34, edge, 1.24, 0.02, 0.025);
    tickets.forEach((_, i) => {
      const x = 0.36 + i * 0.22 + 0.02 * Math.sin(i * 3);
      slip(
        'lcTicket' + i,
        x,
        top + 0.27,
        edge - 0.016,
        0.075,
        0xf4ecd6,
        pi,
        0.06 * Math.sin(i),
        0.05 * Math.cos(i * 2),
      );
    });
    // The cutter wheel and the dough scraper by the floured patch.
    group(1.15, top + 0.004, -0.12, 0.7, () => {
      ring(0, 0.05, 0, 0.05, 0.003, 0xd6d6d0, 0, 0, 'metal');
      round(0, 0.05, 0, 0.048, 0.002, 0xc7c8c3, 'metal');
      line(0, 0.05, 0, 0.17, 0.012, 0, 0.011, 0x1d1b19);
    });
    metal(0.3, top + 0.004, -0.33, 0.12, 0.004, 0.1, steel, 0.4);
    box(0.3, top + 0.02, -0.38, 0.12, 0.03, 0.02, 0x2a1d14, 'white', 0.4);
    // Semolina in a deli quart with a scoop; basil standing in water.
    pole(1.42, top + 0.06, -0.3, 0.06, 0.12, 0xe9eef0, 'white', 'bottleglass');
    pole(1.42, top + 0.045, -0.3, 0.056, 0.085, 0xe7c76b);
    pole(-1.1, top + 0.08, -0.3, 0.06, 0.16, 0xe9eef0, 'white', 'bottleglass');
    for (let k = 0; k < 8; k++)
      group(-1.1, top, -0.3, k * 2.4, () => {
        const x = 0.04 + (k % 3) * 0.013,
          h = 0.218 + 0.037 * (k % 4);
        line(0, 0.025, 0, x, h, 0, 0.0019, 0x597628, 'twig');
        for (let j = 0; j < 3; j++) {
          const t = 0.75 + 0.121 * j,
            c = [0x446d26, 0x638735, 0x86a740][j];
          group(x * t, h * t, 0, k + j * 1.55, () => {
            for (const s of [-1, 1]) {
              add('ball', s * 0.023, 0.01, 0, 0.059 - j * 0.007, 0.008, 0.032, c, 'white', 0, 0, s * 0.42, 'leaf');
              line(0, 0, 0, s * 0.041, 0.019, 0, 0.0006, 0x8db44d, 'twig');
            }
          });
        }
      });
    // Grated pecorino in a steel tub, the grater, the heel of the cheese.
    dunes();
    pole(-1.45, top + 0.04, -0.33, 0.08, 0.08, steel, 'white', 'metal');
    pole(-1.45, top + 0.07, -0.33, 0.075, 0.02, 0xf2e8c8);
    box(-1.62, top + 0.04, -0.4, 0.1, 0.08, 0.07, 0xe9c97e);
  });
}

// The dough on the flour patch can be pressed out.
function dough() {
  group(-2.735, 0, -2.753, pi / 2, () => {
    mover(
      0.538,
      1.197,
      0.096,
      (m, s) => m.makeScale(1 + 0.32 * s, 1 - 0.45 * s, 1 + 0.32 * s),
      {
        title: ['Press the dough out', 'Gather the dough up'],
        sound: 'none',
        kind: 'dough',
        time: 0.5,
        reach: 1.4,
        hit: [0.538, 1.215, 0.096, 0.32, 0.05, 0.32],
        then: (on, audio) => audio.luca?.('dough', on),
      },
      () => {
        const dough = loft(
          'risenDough',
          [
            [0, 0],
            [0, 0.122, 0.123],
            [0.004, 0.147, 0.139, 0, -0.003],
            [0.013, 0.151, 0.144, 0.004, -0.004],
            [0.026, 0.149, 0.143, 0.002, -0.005],
            [0.035, 0.136, 0.123, -0.004, -0.002],
            [0.031, 0.121, 0.104, 0.003, 0.006],
            [0.026, 0.079, 0.082, 0.013, 0.018],
            [0.029, 0.028, 0.033, -0.014, 0.023],
            [0.029, 0],
          ],
          36,
        );
        add(dough, 0.538, 1.197, 0.096, 1, 1, 1, 0xf6e2b8);
        for (let j = 0; j < 16; j++) {
          const a = j * 2.4,
            r = j % 3 === 0 ? 0.076 : 0.128;
          ball(
            0.538 + r * Math.sin(a),
            1.197 + (j % 3 === 0 ? 0.025 : 0.032),
            0.096 + r * 0.941 * Math.cos(a),
            0.012 + 0.004 * (j % 4),
            0.006 + 0.003 * (j % 3),
            0.022,
            0xf6e2b8,
          );
        }
      },
    );
  });
}

export function aisle() {
  fountain();
  phone();
  radio();
  flour();
  mixer();
  underCounter();
  makeLine();
  dough();
}
