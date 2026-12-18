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
import { tag, slip } from './sheet.js';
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
    metal(X - 0.02, 1.13, z, 0.06, 0.03, 0.03, 0xdcdcd6);
    tag('lcTap' + k, X + 0.012, 1.18, z, 0.085, pi / 2);
    // The lever and the stream it lets go.
    const item = mover(
      X + 0.02,
      1.13,
      z,
      (m, s) => m.makeRotationZ(-0.35 * s),
      {
        title: ['Pour a ' + ['cola', 'orange', 'ginger ale', 'seltzer'][k], 'Let go of the lever'],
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
        line(X + 0.02, 1.13, z, X + 0.08, 1.06, z, 0.006, 0x1d1d1b, 'pole', 'white', 'metal');
        ball(X + 0.085, 1.055, z, 0.018, 0.018, 0.018, 0x1d1d1b, 'white', 'metal');
      },
    );
    item.done = () => null;
    const stream = animateParts(
      0,
      0,
      0,
      (m) => m.makeTranslation(0, item.state.s > 0.6 ? 0 : -40, 0),
      () => pole(X + 0.05, 1.02, z, 0.0035, 0.16, colours[k], 'white', 'bottleglass'),
      6,
    );
  }
  // Paper cups in a sleeve, a lid stack, the scoop on its hook.
  for (let k = 0; k < 2; k++) {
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
    box(0, 0, 0.04, 0.12, 0.22, 0.08, 0xd9cdb4);
    ring(0, 0.03, 0.082, 0.035, 0.006, 0xbcae94, 0, 0);
    round(0, 0.03, 0.083, 0.03, 0.004, 0xf4ece0, 'lit');
    for (let k = 0; k < 10; k++) {
      const a = 0.5 + k * 0.5;
      ball(0.022 * Math.cos(a), 0.03 + 0.022 * Math.sin(a), 0.087, 0.008, 0.008, 0.004, 0x2e2a26);
    }
    // The coiled cord hangs from the receiver to the box.
    for (let k = 0; k < 16; k++) ring(-0.075, -0.09 - k * 0.018, 0.06, 0.012, 0.003, 0xd2c5aa, pi / 2, 0);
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
            notify('“…two large, one plain, and the knots… no, Fifty-one, the second floor, he’s on nights, leave it with the—” The line clicks and the tone comes back.', 6200);
            setTimeout(() => lifted && audio.luca?.('tone', true, [15.35 - Z, Y, 2 + X]), 3200);
          }, 2400);
      },
    },
    () =>
      group(X, Y, Z, pi / 2, () => {
        box(-0.075, 0, 0.09, 0.05, 0.24, 0.05, 0xd9cdb4);
        box(-0.075, 0.1, 0.105, 0.065, 0.06, 0.05, 0xd2c5aa);
        box(-0.075, -0.1, 0.105, 0.065, 0.06, 0.05, 0xd2c5aa);
      }),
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
  box(X, Y + 0.085, Z, 0.15, 0.17, 0.27, bakelite);
  box(X + 0.077, Y + 0.12, Z - 0.03, 0.004, 0.06, 0.17, 0x2a1a12);
  const dial = capture(() => box(X + 0.078, Y + 0.12, Z - 0.03, 0.003, 0.045, 0.15, 0xffd48a, 'white', 0, 0, 0, 'glow'));
  for (const dz of [0.07, 0.11]) round(X + 0.08, Y + 0.05, Z + dz, 0.014, 0.012, 0xe8dcc4);
  for (let k = 0; k < 6; k++) box(X + 0.077, Y + 0.035, Z - 0.1 + k * 0.022, 0.004, 0.05, 0.006, 0xc6a86a);
  let station = 0;
  const at = [15.35 - Z, Y + 0.1, 2 + X];
  const show = () => dial.forEach((p) => tintPart(p, station ? 1 : 0.15));
  setTimeout(show, 0);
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
    box(-4.68, y, z, 0.42, h, 0.55, 0xeee4cf, 'white', lean, 0, 0);
    tag('lcSack', -4.468, y + 0.01, z, 0.34, pi / 2, 0, lean);
  }
  box(-4.68, 0.42, -3.36, 0.38, 0.05, 0.5, 0xe2d6bc);
  ball(-4.68, 0.43, -3.36, 0.3, 0.12, 0.4, 0xfbf6ea);
  line(-4.64, 0.47, -3.3, -4.55, 0.62, -3.22, 0.012, steel, 'pole', 'white', 'metal');
  ball(-4.66, 0.47, -3.33, 0.09, 0.05, 0.11, steel, 'white', 'metal');
  // Spilt flour on the floor at the foot of the sacks.
  for (let k = 0; k < 40; k++) ball(-4.4 + r(-0.05, 0.25), 0.002, -3.1 + r(-0.5, 0.4), r(0.01, 0.05), 0.003, r(0.01, 0.05), 0xf6efe0, 'white', 'petal');
}

function mixer() {
  // A floor mixer by the oven, the dough for tomorrow turning in it.
  const X = -4.6,
    Z = -4.38;
  wall(X, 0.25, Z, 0.42, 0.5, 0.42, 0x6c7c72, 'white');
  box(X - 0.12, 0.85, Z, 0.16, 0.7, 0.24, 0x6c7c72);
  box(X + 0.02, 1.25, Z, 0.44, 0.2, 0.26, 0x6c7c72);
  metal(X + 0.17, 1.34, Z, 0.14, 0.02, 0.2, 0xb8b2a2);
  // The bowl on its arms, the dough in it.
  for (const s of [-1, 1]) box(X + 0.08, 0.72, Z + s * 0.17, 0.3, 0.03, 0.03, 0x5b6a61);
  pole(X + 0.16, 0.71, Z, 0.16, 0.3, steel, 'white', 'metal');
  ball(X + 0.16, 0.8, Z, 0.27, 0.12, 0.27, 0xf2e4c4);
  let running = false;
  animateParts(
    X + 0.16,
    0.95,
    Z,
    (m, t) => {
      m.makeRotationY(running ? (performance.now() / 1000) * 5 : 0.4);
    },
    () => {
      line(X + 0.16, 1.15, Z, X + 0.16, 0.85, Z, 0.008, steel, 'pole', 'white', 'metal');
      line(X + 0.16, 0.85, Z, X + 0.22, 0.79, Z + 0.03, 0.008, steel, 'pole', 'white', 'metal');
    },
    6,
  );
  const at = [15.35 - Z, 0.9, 2 + X];
  touch(X - 0.04, 1.2, Z + 0.14, 0.1, 1.5, () => (running ? 'Stop the mixer' : 'Run the mixer'), (audio) => {
    running = !running;
    audio.luca?.('radio');
    audio.luca?.('mixer', running, at);
  }).arm = true;
  box(X - 0.04, 1.2, Z + 0.135, 0.05, 0.03, 0.01, 0x9a1f17);
}

function underCounter() {
  // The working face of the counter is open shelving, in the counter's
  // own frame (makeLine in luca.js): x along it, the working side at -z.
  group(-2.735, 0, -2.753, pi / 2, () => {
    const z = -0.31;
    for (const y of [0.07, 0.48]) box(0, y, z, 4.2, 0.025, 0.42, 0x8a8c88, 'white', 0, 0, 0, 'metal');
    // Sheet pans in a stack, dough boxes, tins, a wheel of pecorino.
    for (let k = 0; k < 9; k++) metal(-1.6, 0.09 + k * 0.022, z, 0.46, 0.012, 0.33, k % 2 ? 0xa5a7a3 : 0x9a9c98);
    for (let k = 0; k < 4; k++) {
      box(-0.95, 0.12 + k * 0.08, z, 0.6, 0.075, 0.38, 0xf1efe8);
      box(-0.95, 0.158 + k * 0.08, z, 0.61, 0.004, 0.39, 0xd8d4c8);
    }
    for (let k = 0; k < 7; k++) {
      const x = -0.35 + (k % 4) * 0.19,
        y = 0.083 + Math.floor(k / 4) * 0.2;
      pole(x, y + 0.1, z + 0.03 * (k % 2), 0.085, 0.2, 0xd8cfc0, 'white', 'metal');
      tag('lcTin', x, y + 0.1, z + 0.03 * (k % 2) - 0.087, 0.17, pi, 0, 0);
    }
    pole(0.65, 0.17, z, 0.15, 0.17, 0xe6c98a);
    ring(0.65, 0.17, z, 0.15, 0.02, 0x2b1a12, pi / 2, 0);
    // A box of paper plates, a gallon of peppers, a bucket of olive oil.
    box(1.15, 0.2, z, 0.34, 0.24, 0.3, 0xb98a55);
    pole(1.6, 0.2, z, 0.1, 0.26, 0xd3e0b8, 'white', 'bottleglass');
    for (let k = 0; k < 12; k++) ball(1.6 + 0.05 * Math.sin(k * 2), 0.11 + k * 0.017, z + 0.05 * Math.cos(k * 2), 0.04, 0.05, 0.04, 0xb2301a);
    box(1.95, 0.24, z, 0.25, 0.32, 0.18, 0x5e6e2b);
    tag('lcOil', 1.95, 0.25, z - 0.093, 0.2, pi);
    // Upper shelf: stacked paper plates, folded aprons, the bench brush.
    for (let k = 0; k < 3; k++) pole(-1.5 + k * 0.3, 0.55, z, 0.12, 0.12, 0xf7f3ea);
    box(-0.6, 0.53, z, 0.38, 0.08, 0.3, 0xece6d8);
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
      slip('lcTicket' + i, x, top + 0.27, edge - 0.016, 0.075, 0xf4ecd6, pi, 0.06 * Math.sin(i), 0.05 * Math.cos(i * 2));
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
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4;
      line(-1.1, top + 0.03, -0.3, -1.1 + 0.05 * Math.cos(a), top + 0.25, -0.3 + 0.05 * Math.sin(a), 0.002, 0x4f6e2a, 'twig');
      add('ball', -1.1 + 0.055 * Math.cos(a), top + 0.25, -0.3 + 0.055 * Math.sin(a), 0.05, 0.012, 0.03, 0x467c26, 'white', 0, a, 0, 'leaf');
    }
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
        round(0.538, 1.197 + 0.016, 0.096, 0.15, 0.03, 0xf6e2b8);
        ring(0.538, 1.197 + 0.03, 0.096, 0.14, 0.014, 0xf8e8c8, pi / 2, 0);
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
