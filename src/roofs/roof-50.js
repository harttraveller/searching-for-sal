// The roof of 50 Hudson, the Perry. Whose it is besides the two chairs at
// the front: Dee on the fourth floor hangs her fibre prints out to dry on
// a line along the Perry Street parapet (a dozen pegged, curling as they
// go); Gia and Gita have the card table behind the chimney, a game with
// Manny Ortiz by post set up on the board, his last card under a stone;
// the super's rain gauge stands on the Perry coping, and the hose bib on
// the bulkhead is how the planters at 46 get water in a dry week.
//
// Roof frame of 50: x across the lot (+x toward Perry Street), z = minus
// the distance back from the street wall, y up from the membrane.
import { animateParts, ball, box, group, line, plane, pole, ring, solid, pi } from '../render.js';
import { mover, slide, swing } from '../works.js';
import { write } from '../handwriting.js';
import { cell, slip, tag, deck, bulbs, bulbSwitch, grit } from './kit.js';

const pine = 0x9c7a52,
  iron = 0x2f2d2a;

cell('w50card', 1.5, (c, w) =>
  write(c, 'Gia & Gita —|31. … Kg7 32. Rd1 Qe5|You left me the d-file.|Your move. Thurs at the|tables if it holds dry.|Manny', 10, 28, { who: 'manny', px: 19, leading: 24, width: w - 12 }),
);
cell('w50rain', 1.3, (c, w) =>
  write(c, 'Gauge, 50 roof|Mon 26  0.00|Tue 27  0.41 in.|Wed 28  0.08|Thu 29  — 5 p.m.|W. Brannigan', 10, 28, { who: 'w brannigan super', px: 19, leading: 24, width: w - 12 }),
);
cell('w50back', 1.25, (c, w) =>
  write(c, 'Pop, Canal St.|Apr 2019 roll 6|f/8 · 14 s · gr. 3|dodge the coat 4 s|D. Ruiz', 10, 30, { who: 'dee', px: 20, leading: 25, tool: 'pencil', width: w - 12 }),
);

// Six prints in one ink on the shared sheet: a tank, a cornice, the
// newsstand, a man's back, a tank at dusk, the river.
// Each is a contact of light and dark in one ink: alpha for the greys.
const tone = (c, a, x, y, w, h) => ((c.globalAlpha = a), c.fillRect(x, y, w, h), (c.globalAlpha = 1));
const sky = (c, top, bottom, h) => {
  for (let y = 0; y < h; y += 4) tone(c, top + ((bottom - top) * y) / h, 0, y, 240, 4);
};
const skyline = (c, base, seed, dark) => {
  let x = 0,
    s = seed;
  while (x < 240) {
    s = (s * 9301 + 49297) % 233280;
    const w = 18 + (s % 30),
      h = 30 + ((s >> 3) % 60);
    tone(c, dark, x, base - h, w, h + 240);
    for (let j = base - h + 6; j < base - 6; j += 9) for (let i = x + 3; i < x + w - 4; i += 7) if ((i + j + s) % 3) tone(c, dark * 0.45, i, j, 3, 4);
    x += w + 2;
  }
};
const tank = (c, x, y, a) => {
  tone(c, a, x - 22, y - 40, 44, 40);
  c.globalAlpha = a;
  c.beginPath();
  c.moveTo(x - 25, y - 40);
  c.lineTo(x, y - 56);
  c.lineTo(x + 25, y - 40);
  c.fill();
  c.globalAlpha = 1;
  for (const u of [-18, -6, 6, 18]) tone(c, a, x + u - 1, y, 3, 24);
  tone(c, a * 0.7, x - 20, y + 10, 40, 2);
};
const photo = [
  // The tank on 51 against the evening, the cornice line below.
  (c) => (sky(c, 0.05, 0.35, 150), skyline(c, 205, 7, 0.8), tank(c, 150, 120, 0.92), tone(c, 0.95, 0, 205, 240, 35)),
  // A cornice from below: brackets in a row, the sky white.
  (c) => {
    sky(c, 0.0, 0.15, 90);
    tone(c, 0.85, 0, 90, 240, 30);
    for (let k = 0; k < 9; k++) tone(c, 0.95, 6 + k * 27, 120, 12, 26);
    tone(c, 0.6, 0, 146, 240, 94);
    for (let k = 0; k < 4; k++) tone(c, 0.9, 20 + k * 58, 170, 30, 50);
  },
  // The newsstand at Canal Street, its awning, the racks.
  (c) => {
    tone(c, 0.3, 0, 0, 240, 240);
    tone(c, 0.9, 20, 40, 200, 26);
    tone(c, 0.15, 28, 70, 184, 120);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) tone(c, 0.35 + ((i * 7 + j * 3) % 5) * 0.1, 34 + i * 30, 78 + j * 27, 24, 21);
    tone(c, 0.95, 92, 120, 40, 120);
    tone(c, 0.7, 0, 200, 240, 40);
  },
  // A man from behind, his good raincoat, a paper under his arm.
  (c) => {
    sky(c, 0.1, 0.4, 240);
    c.globalAlpha = 0.95;
    c.beginPath();
    c.ellipse(120, 70, 30, 36, 0, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo(60, 240);
    c.lineTo(78, 120);
    c.lineTo(162, 120);
    c.lineTo(182, 240);
    c.fill();
    c.globalAlpha = 1;
    tone(c, 0.2, 150, 140, 40, 14);
  },
  // Tanks on the roofs to the north at dusk, three of them.
  (c) => (sky(c, 0.35, 0.6, 160), skyline(c, 200, 31, 0.85), tank(c, 50, 110, 0.95), tank(c, 130, 125, 0.9), tank(c, 200, 100, 0.95), tone(c, 0.95, 0, 200, 240, 40)),
  // The river from the pier: the Jersey shore a line, light on the water.
  (c) => {
    sky(c, 0.0, 0.25, 110);
    tone(c, 0.75, 0, 104, 240, 10);
    for (let y = 114; y < 240; y += 5) tone(c, 0.45 + 0.4 * ((y - 114) / 126), 0, y, 240, 5);
    for (let k = 0; k < 30; k++) c.clearRect(90 + ((k * 37) % 60), 118 + ((k * 53) % 90), 10 + (k % 4) * 4, 2);
  },
];
// A print is grey from edge to edge, with grain: on white paper a dark shape
// alone read as a pictogram, not a photograph.
photo.forEach((paint, k) =>
  cell('w50p' + k, 1, (c) => {
    tone(c, 0.3, 0, 0, 240, 240);
    for (let g = 0; g < 520; g++) tone(c, 0.05 + 0.04 * (g % 3), (g * 53 + k * 17) % 238, (g * 97 + k * 31) % 238, 2, 2);
    paint(c);
  }),
);
function prints() {
  // The line, bulkhead corner to a pole on the Perry side.
  const a = [2.3, 1.85, -7.9],
    b = [4.45, 1.85, -3.3];
  pole(b[0], b[1] / 2 + 0.05, b[2], 0.02, b[1] + 0.1, iron, 'white', 'metal');
  solid(b[0], b[1] / 2, b[2], 0.05, b[1], 0.05);
  box(b[0], 0.09, b[2], 0.39, 0.18, 0.19, 0x8f8a82, 'stone');
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.18 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  for (let k = 0; k < 8; k++) line(...at(k / 8), ...at((k + 1) / 8), 0.003, 0xd9d2bf);
  const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) - pi / 2;
  for (let k = 0; k < 6; k++) {
    const [x, y, z] = at(0.12 + k * 0.15);
    const print = () => {
      group(x, y, z, yaw, () => {
        // Fibre paper curls toward its face as it dries.
        plane(0, -0.13, 0.004, 0.2, 0.25, 0xf4f1e8, 'white', 0, 0.06, 0, 'label');
        group(0, -0.12, 0.0055, 0, () => tag('w50p' + k, 0, 0, 0, 0.16), 1, 0.06);
        plane(0, -0.13, 0.0025, 0.2, 0.25, 0xece8dc, 'white', pi, -0.06, 0, 'label');
        if (k === 2) slip('w50back', 0, -0.13, 0.0012, 0.15, 0xece8dc, pi, 0.06);
        for (const s of [-1, 1]) box(s * 0.07, 0.0, 0.006, 0.012, 0.06, 0.008, 0xc9a77a, 'wood');
      });
    };
    if (k !== 2) print();
    else
      mover(
        x,
        y,
        z,
        (m, s) => m.makeRotationY(pi * s),
        { title: ['Turn the print over', 'Turn the print back'], sound: 'paper', kind: 'thing', time: 0.6, reach: 1.7 },
        print,
      );
  }
}

function cardTable() {
  // A folding card table behind the chimney, the board set up mid-game.
  const x = -2.2,
    z = -4.4;
  group(x, 0, z, 0.15, () => {
    for (const u of [-1, 1]) for (const v of [-1, 1]) line(u * 0.36, 0, v * 0.36, u * 0.34, 0.7, v * 0.34, 0.012, 0x2b2a28, 'pole', 'white', 'metal');
    box(0, 0.715, 0, 0.8, 0.025, 0.8, 0x3c5a48, 'wood');
    solid(0, 0.36, 0, 0.8, 0.72, 0.8);
    // The board and the men, set from the cards.
    plane(0, 0.729, 0, 0.36, 0.36, 0xffffff, 'checker', 0, -pi / 2, 0, 'label');
    const men = [
      [-3, 3, 0], [2, 3, 0], [-1, 2, 1], [1, 1, 1], [3, -2, 1], [0, -1, 0], [-2, -3, 1], [2, -3, 0], [-3, 0, 1], [1, 2, 0],
    ];
    for (const [u, v, black] of men) {
      const cx = (u + 0.5) * 0.045 - 0.0,
        cz = (v - 0.5) * 0.045;
      pole(cx, 0.745, cz, 0.012, 0.03, black ? 0x1f1c1a : 0xe6dcc4, 'wood');
      ball(cx, 0.766, cz, 0.016, 0.016, 0.016, black ? 0x1f1c1a : 0xe6dcc4, 'wood');
    }
    // A ginger ale cap for the white knight.
    pole(-0.25 * 0.18, 0.734, 0.3 * 0.18, 0.013, 0.006, 0x2e7d3c, 'white', 'metal');
    // Manny's card under a stone.
    slip('w50card', 0.26, 0.729, 0.2, 0.15, 0xf0e6cc, -0.4, -pi / 2);
    ball(0.28, 0.745, 0.22, 0.05, 0.035, 0.04, 0x8a837a, 'stone');
    // Two folding chairs pushed in.
    for (const s of [-1, 1])
      group(0, 0, s * 0.62, s > 0 ? pi : 0, () => {
        for (const u of [-1, 1]) {
          line(u * 0.18, 0, -0.18, u * 0.18, 0.86, 0.2, 0.01, 0x2b2a28, 'pole', 'white', 'metal');
          line(u * 0.18, 0, 0.2, u * 0.18, 0.44, -0.05, 0.01, 0x2b2a28, 'pole', 'white', 'metal');
        }
        box(0, 0.45, 0.0, 0.38, 0.02, 0.36, 0x7a3b2c, 'wood');
        box(0, 0.78, 0.17, 0.38, 0.14, 0.02, 0x7a3b2c, 'wood', 0, -0.2);
        solid(0, 0.4, 0, 0.4, 0.8, 0.4);
      });
  });
}

function rainGauge() {
  // A copper gauge in a bracket on the Perry coping; the measuring tube
  // lifts out of it, an inch and a bit of water in it.
  const x = 4.78,
    y = 0.48,
    z = -5.0;
  box(x - 0.05, y + 0.05, z, 0.03, 0.12, 0.2, iron, 'white', 0, 0, 0, 'metal');
  pole(x, y + 0.16, z, 0.065, 0.32, 0xb07a4a, 'white', 'metal');
  pole(x, y + 0.34, z, 0.075, 0.03, 0xb07a4a, 'white', 'metal');
  slide(
    x,
    y,
    z,
    [0, 0.3, 0],
    { title: ['Lift out the measuring tube', 'Put the tube back'], sound: 'glass', kind: 'thing', time: 0.5, reach: 1.6, hit: [x, y + 0.3, z, 0.18, 0.1, 0.18] },
    () => {
      pole(x, y + 0.24, z, 0.022, 0.25, 0xdbe6e6, 'white', 'glass');
      pole(x, y + 0.15, z, 0.019, 0.07, 0x9ab0b4, 'white', 'glass');
    },
  );
  // The super's card in a jam jar lid, wired to the bracket.
  slip('w50rain', x - 0.07, y + 0.08, z + 0.16, 0.1, 0xefe6d0, -pi / 2);
}

function hose() {
  // A hose bib on the bulkhead's front wall, left of the door; the hose
  // coiled on a hook beside it, a watering can under the spout.
  const x = -0.45,
    y = 0.62,
    z = -7.92;
  box(x, y, z + 0.04, 0.05, 0.05, 0.08, 0x8d7a52, 'white', 0, 0, 0, 'metal');
  line(x, y, z + 0.08, x, y - 0.06, z + 0.14, 0.012, 0x8d7a52, 'pole', 'white', 'metal');
  // The can.
  const cz = z + 0.17;
  pole(x, 0.13, cz, 0.11, 0.26, 0x6c7a6a, 'white', 'metal');
  line(x + 0.08, 0.08, cz, x + 0.27, 0.28, cz + 0.05, 0.012, 0x6c7a6a, 'pole', 'white', 'metal');
  ring(x - 0.02, 0.27, cz, 0.07, 0.008, 0x6c7a6a, 0, pi / 2, 'metal');
  solid(x, 0.13, cz, 0.22, 0.26, 0.22);
  // The coil on its hook.
  for (let k = 0; k < 4; k++) ring(x - 0.6, 1.2 - k * 0.012, z + 0.035 + k * 0.012, 0.2 - k * 0.012, 0.012, 0x2f5a34);
  box(x - 0.6, 1.4, z + 0.02, 0.06, 0.04, 0.04, iron, 'white', 0, 0, 0, 'metal');
  // The water, which runs while the handle is open.
  const flow = { open: false };
  swing(
    x,
    y + 0.04,
    z + 0.04,
    pi / 2,
    { axis: 'z', title: ['Open the tap', 'Shut the tap'], sound: 'metal', kind: 'tap', time: 0.3, reach: 1.5, then: (open) => ((flow.open = open), (stream.asleep = false)) },
    () => box(x, y + 0.045, z + 0.04, 0.1, 0.012, 0.012, 0xb9382a, 'white', 0, 0, 0, 'metal'),
  );
  // Built where it rests, shut: down inside the can and under the tar.
  // Open, it stands from the spout to the can's mouth.
  let drop = 0.32;
  const stream = animateParts(
    x,
    y - 0.1,
    z + 0.14,
    (m) => {
      const goal = flow.open ? 0 : 0.32;
      drop += Math.sign(goal - drop) * Math.min(Math.abs(goal - drop), 0.02);
      m.makeTranslation(0, 0.32 - drop, 0);
      return drop === goal;
    },
    () => pole(x, 0.09, z + 0.14, 0.005, 0.29, 0xd8e6ea, 'white', 'glass'),
    12,
  );
  return flow;
}

export function roof50() {
  deck(6, () => {
    prints();
    cardTable();
    rainGauge();
    hose();
    const parts = bulbs(
      [
        [-2.55, 2.75, -7.9],
        [-4.62, 2.5, -4.3],
        [-4.62, 2.4, -0.6],
      ],
      0.2,
      0.6,
    );
    for (const [px, pz] of [[-4.62, -4.3], [-4.62, -0.6]]) {
      pole(px, 1.3, pz, 0.02, 2.6, iron, 'white', 'metal');
      solid(px, 1.3, pz, 0.05, 2.6, 0.05);
      box(px, 0.09, pz, 0.39, 0.18, 0.19, 0x8f8a82, 'stone');
    }
    box(-1.6, 1.3, -7.905, 0.11, 0.16, 0.07, 0x7d807c, 'white', 0, 0, 0, 'metal');
    line(-1.6, 1.38, -7.9, -1.6, 2.75, -7.9, 0.01, 0x7d807c, 'pole', 'white', 'metal');
    line(-1.6, 2.75, -7.9, -2.55, 2.75, -7.9, 0.01, 0x7d807c, 'pole', 'white', 'metal');
    bulbSwitch(parts, -1.6, 1.3, -7.86);
    grit(
      [
        [0.0, -4.0, 0.7, 22],
        [3.2, -6.0, 0.5, 16],
        [-3.44, -5.08, 0.4, 14],
      ],
      5001,
    );
  });
}
