// The room at Luca's, beyond the counter: the booth seat that lifts on the
// shop's lost and found, the fridge at the back, the high shelf of straw
// bottles and old tins over the booths and the frames under it, the
// frame on the back wall that hangs turned round, the card from Our Lady
// of Pompeii tucked in the big photograph, Gio's plate at the last table,
// the delivery bag and the chain by the door, and under the middle table,
// at a cat's height, the iron plate where the barber's chair was bolted.
// Shop frame: x across (booth wall at +4.94), z out to the street.
import { add, ball, box, group, line, pi, plane, pole, ring, solid, wall } from '../render.js';
import { mover, swing } from '../works.js';
import { tag, slip } from './sheet.js';
import { photograph, framed } from '../printshop.js';
import { label } from '../block.js';
import { steam } from '../yards/yard-ground.js';
import { worked } from '../works.js';
import { variation } from '../street-trees.js';
import { lift, sway } from './answers-47.js';

const porcelain = 0xffedcf,
  steel = 0xb7b9b4,
  straw = 0xc9a457,
  wine = 0x3a0d12;
const round = (x, y, z, r, h, c, mode = 'lit', map = 'white') => add('round', x, y, z, 2 * r, h, 2 * r, c, map, 0, 0, 0, mode);
let found = new Set();
const egg = (id, name, line) => {
  if (found.has(id)) return;
  found.add(id);
  worked.listen?.('egg', { id, name, line });
};

// ---- The booth seat over the lost and found ------------------------------
export function boothSeat(walnut) {
  return {
    seat: 2,
    build(x, y, z, w, h, d, cushion) {
      const a = z + d / 2,
        b = z - d / 2;
      // The base of the booth, in three: before the well, the well, after.
      for (const [z0, z1] of [
        [-0.4675, a],
        [b, -7.3505],
      ])
        wall(4.219, 0.173, (z0 + z1) / 2, 0.915, 0.346, Math.abs(z1 - z0), walnut, 'wood');
      for (const [bx, bw] of [
        [3.776, 0.03],
        [4.662, 0.03],
      ])
        box(bx, 0.173, z, bw, 0.346, d, walnut, 'wood');
      box(4.219, 0.012, z, 0.86, 0.024, d, 0x3a2418, 'wood');
      solid(4.219, 0.173, z, 0.915, 0.346, d);
      // What has been left at the tables and put in here to wait.
      group(4.2, 0.026, z, 0, () => {
        // A lady's black glove with Mara's slip on it.
        box(-0.15, 0.01, 0.2, 0.09, 0.016, 0.2, 0x151214, 'white', 0.3);
        for (let k = 0; k < 4; k++) box(-0.13 + k * 0.022, 0.01, 0.33 + 0.01 * k, 0.018, 0.014, 0.08, 0x151214, 'white', 0.3);
        slip('lcGlove', -0.05, 0.022, 0.12, 0.1, 0xf6efdc, 0.4, -pi / 2);
        // A blue cap, a folding umbrella, a rosary, a paperback, an earring.
        add('cap', 0.15, 0.04, 0.25, 0.2, 0.08, 0.2, 0x1d3a6c, 'white', 0, 0.5);
        box(0.25, 0.012, 0.25, 0.08, 0.01, 0.14, 0x1d3a6c, 'white', 0.5);
        line(0.05, 0.02, -0.4, 0.32, 0.02, -0.1, 0.022, 0x2a2a2e);
        line(0.32, 0.02, -0.1, 0.36, 0.03, -0.06, 0.01, 0x9a6a3a);
        for (let k = 0; k < 24; k++) {
          const t = (k / 24) * 2 * pi;
          ball(-0.2 + 0.07 * Math.cos(t), 0.006, -0.25 + 0.05 * Math.sin(t), 0.008, 0.008, 0.008, 0x8a5a3a);
        }
        box(-0.2, 0.004, -0.36, 0.012, 0.003, 0.03, 0xc8c0a8, 'white', 0, 0, 0, 'metal');
        box(-0.02, 0.012, -0.05, 0.11, 0.022, 0.17, 0xb0302a, 'white', -0.2);
        ball(0.08, 0.006, 0.02, 0.012, 0.012, 0.012, 0xd9b55a, 'white', 'metal');
      });
      // The seat itself, hinged along the back, with the board under it.
      swing(
        4.47,
        y + h / 2,
        z,
        -1.2,
        {
          axis: 'z',
          title: ['Lift the seat', 'Let the seat down'],
          sound: 'none',
          kind: 'seat',
          time: 0.6,
          reach: 1.6,
          then: (open, audio) => {
            audio.luca?.('seat', open);
            if (open) egg('luca-seat', 'Under the seat', 'You lifted a booth seat at Luca’s and found what customers had left behind.');
          },
        },
        () => {
          cushion(x, y, z, w, h, d);
          box(x, y - h / 2 - 0.01, z, w - 0.02, 0.02, d - 0.02, 0x7a5236, 'wood');
        },
      );
    },
  };
}

// ---- The fridge on the back wall ----------------------------------------
function fridge() {
  const X = 0.675,
    Z = -7.38,
    W = 0.74,
    D = 0.7,
    H = 1.95,
    front = Z + D / 2,
    shell = 0xd9dcd8;
  // The cabinet, hollow, steel outside and white inside.
  for (const s of [-1, 1]) box(X + s * (W / 2 - 0.02), H / 2 + 0.05, Z, 0.04, H, D, shell, 'white', 0, 0, 0, 'metal');
  box(X, H + 0.035, Z, W, 0.07, D, shell, 'white', 0, 0, 0, 'metal');
  box(X, 0.08, Z, W, 0.16, D, 0x2b2c2a);
  box(X, 0.17, Z, W - 0.08, 0.02, D - 0.04, 0xeef0ec);
  box(X, H / 2 + 0.05, Z - D / 2 + 0.02, W - 0.06, H, 0.02, 0xe4ecee);
  solid(X, H / 2 + 0.05, Z, W, H, D);
  // A frosted back and the light at the top.
  box(X, 1.2, Z - D / 2 + 0.035, W - 0.1, 1.4, 0.004, 0xdfeaf2, 'white', 0, 0, 0, 'porcelain');
  box(X, H - 0.04, Z - 0.1, 0.05, 0.02, 0.05, 0xdcefff, 'white', 0, 0, 0, 'glow');
  // Wire shelves and what is on them.
  const shelves = [0.55, 0.98, 1.4];
  for (const y of shelves) {
    box(X, y, Z + 0.02, W - 0.1, 0.01, D - 0.1, 0xc9ccc8, 'white', 0, 0, 0, 'metal');
    for (let k = 0; k < 7; k++) box(X - 0.3 + k * 0.1, y + 0.006, Z + 0.02, 0.004, 0.004, D - 0.1, 0x9da09c);
  }
  // Bottom: dough boxes stacked, the top one with its balls showing.
  for (let k = 0; k < 3; k++) {
    box(X, 0.23 + k * 0.08, Z, 0.6, 0.075, 0.42, 0xf1efe8);
    box(X, 0.268 + k * 0.08, Z, 0.61, 0.004, 0.43, 0xd8d4c8);
  }
  for (let k = 0; k < 6; k++) ball(X - 0.2 + (k % 3) * 0.2, 0.47, Z - 0.1 + Math.floor(k / 3) * 0.2, 0.17, 0.08, 0.16, 0xf4e2bd);
  tag('lcTape3', X, 0.31, Z + 0.212, 0.16);
  // Middle: mozzarella in tubs, the ricotta, the sauce.
  for (let k = 0; k < 3; k++) {
    pole(X - 0.22 + k * 0.15, 0.56 + 0.07, Z + 0.1, 0.06, 0.14, 0xf8f6f0);
    if (!k) tag('lcTape0', X - 0.22, 0.65, Z + 0.161, 0.1);
  }
  pole(X + 0.2, 0.56 + 0.09, Z - 0.05, 0.1, 0.18, 0xf0eee6);
  tag('lcTape2', X + 0.2, 0.66, Z + 0.051, 0.12);
  pole(X + 0.08, 0.6, Z + 0.15, 0.05, 0.08, 0xf8f6f0);
  tag('lcTape1', X + 0.08, 0.61, Z + 0.201, 0.08);
  // Upper: basil in a wet towel, beer, the empty tray waiting for sausage.
  box(X - 0.18, 1.02, Z + 0.05, 0.25, 0.06, 0.12, 0xeef0ea, 'white', 0.2);
  for (let k = 0; k < 7; k++) add('ball', X - 0.25 + k * 0.025, 1.05, Z + 0.1, 0.05, 0.012, 0.03, 0x3f7524, 'white', 0, k, 0, 'leaf');
  tag('lcTape4', X - 0.18, 1.02, Z + 0.112, 0.08);
  box(X + 0.17, 0.995, Z, 0.3, 0.02, 0.4, 0xb8bbb6, 'white', 0, 0, 0, 'metal');
  tag('lcTape5', X + 0.17, 0.996, Z + 0.15, 0.14, 0, -pi / 2);
  for (let k = 0; k < 6; k++) {
    pole(X - 0.25 + k * 0.1, 1.41 + 0.11, Z - 0.15, 0.03, 0.22, 0x3b2410, 'white', 'bottleglass');
    pole(X - 0.25 + k * 0.1, 1.41 + 0.25, Z - 0.15, 0.012, 0.06, 0x3b2410, 'white', 'bottleglass');
  }
  // A white cake box tied with red string: somebody's order for tomorrow.
  box(X + 0.1, 1.48, Z + 0.15, 0.3, 0.14, 0.28, 0xf7f4ee);
  for (const s of [0, pi / 2]) box(X + 0.1, 1.551, Z + 0.15, 0.31, 0.003, 0.004, 0xb2271d, 'white', s);
  // On top, out of the way: flat pizza boxes still tied in their bundle,
  // two cases of soda, the summer's box fan.
  box(X - 0.12, H + 0.1, Z + 0.02, 0.46, 0.06, 0.46, 0xd8c09a);
  box(X - 0.12, H + 0.1, Z + 0.02, 0.47, 0.004, 0.01, 0x8a6a3a);
  for (let k = 0; k < 2; k++) box(X + 0.2, H + 0.13 + k * 0.12, Z - 0.05, 0.28, 0.12, 0.4, k ? 0xb02820 : 0x2a6a3a, 'white', 0.05 * k);
  box(X - 0.12, H + 0.33, Z - 0.1, 0.44, 0.44, 0.14, 0x6e7a7a);
  add('round', X - 0.12, H + 0.33, Z - 0.02, 0.38, 0.01, 0.38, 0x3a3e3e, 'white', pi / 2, 0, 0);
  // The door, hinged on the right.
  swing(
    X + W / 2,
    0,
    front,
    1.9,
    {
      title: ['Open the fridge', 'Shut the fridge'],
      sound: 'fridge',
      kind: 'fridge',
      time: 0.6,
      reach: 1.8,
      shut: [X, H / 2 + 0.05, front + 0.03, W, H, 0.05],
      then: (open, audio) => audio.luca?.('cold', open, [15.35 - front, 1.2, 2 + X]),
    },
    () => {
      box(X, H / 2 + 0.06, front + 0.03, W, H - 0.02, 0.06, 0xcfd3cf, 'white', 0, 0, 0, 'metal');
      box(X, H / 2 + 0.06, front - 0.005, W - 0.08, H - 0.1, 0.02, 0xe8ecea);
      for (const s of [-1, 1]) box(X, H / 2 + 0.06 + s * (H / 2 - 0.06), front + 0.003, W - 0.06, 0.03, 0.03, 0x3b3c3a);
      // The long handle, and the maker's badge.
      box(X - W / 2 + 0.07, 1.15, front + 0.09, 0.03, 0.5, 0.03, 0xdcdcd6, 'white', 0, 0, 0, 'metal');
      for (const y of [0.93, 1.37]) box(X - W / 2 + 0.07, y, front + 0.075, 0.025, 0.025, 0.03, 0xdcdcd6, 'white', 0, 0, 0, 'metal');
      box(X + 0.1, 1.78, front + 0.062, 0.18, 0.04, 0.004, 0xb98d3c, 'white', 0, 0, 0, 'metal');
      // Magnets: the beer distributor's, a plumber's, a souvenir of Bari.
      for (let k = 0; k < 5; k++)
        box(X - 0.18 + k * 0.09, 1.52 + 0.06 * Math.sin(k * 2.1), front + 0.062, 0.045, 0.03 + 0.01 * (k % 2), 0.006, [0xc8302a, 0x2c5a9a, 0xe8c040, 0x3a7a3a, 0xf2f0ea][k]);
      // Inside the door: bottles in the racks.
      for (let k = 0; k < 4; k++) pole(X - 0.2 + k * 0.13, 1.17, front - 0.05, 0.03, 0.2, k % 2 ? 0x2a5a2a : 0x8a1a12, 'white', 'bottleglass');
      box(X, 1.08, front - 0.05, W - 0.12, 0.02, 0.08, 0xd8dcd8);
    },
  );
}

// ---- The high shelf over the booths ---------------------------------------
function highShelf() {
  const r = variation(4721),
    X = 4.82,
    Y = 3.12;
  box(X, Y, -3.9, 0.22, 0.03, 6.9, 0x6b3a1e, 'wood');
  for (let k = 0; k < 6; k++) box(4.9, Y - 0.08, -0.7 - k * 1.3, 0.06, 0.14, 0.03, 0x4a2a14, 'wood');
  let z = -0.62;
  for (let k = 0; z > -7.2; k++) {
    const kind = k % 7;
    if (kind === 3) {
      // An old tomato tin, its label gone pale.
      pole(X, Y + 0.075, z, 0.06, 0.15, 0xc8c0a8, 'white', 'metal');
      z -= 0.15;
    } else if (kind === 5) {
      // A painted plate standing on its rim.
      group(X + 0.02, Y + 0.14, z, -pi / 2, () => {
        round(0, 0, 0, 0.12, 0.012, porcelain, 'porcelain');
        ring(0, 0, 0.006, 0.1, 0.008, [0x2a4a8a, 0x9a2a1a, 0x3a6a2a][k % 3], 0, 0, 'porcelain');
      }, 1, pi / 2);
      z -= 0.27;
    } else {
      // A Chianti fiasco in straw, a candle stub in one or two.
      const s = r(0.85, 1.1);
      ball(X, Y + 0.1 * s, z, 0.16 * s, 0.19 * s, 0.16 * s, straw, 'bark');
      pole(X, Y + 0.24 * s, z, 0.022 * s, 0.14 * s, wine, 'white', 'bottleglass');
      if (k % 3 === 0) {
        pole(X, Y + 0.33 * s, z, 0.016, 0.06, 0xf1e6cf);
        for (let j = 0; j < 4; j++) line(X, Y + 0.31 * s, z, X + 0.03 * Math.cos(j * 1.6), Y + 0.2 * s, z + 0.03 * Math.sin(j * 1.6), 0.006, 0xeadcc0, 'twig');
      }
      z -= 0.2 * s;
    }
  }
  // The neighbourhood league's three framed scorecards above the booth.
  for (let k = 0; k < 3; k++) {
    const z = -0.85 - k * 0.48,
      y = 2.0 + 0.36 * (k % 2),
      game = ['PIER 40|1976|LUCA’S 9|LIONS 7', 'FINAL|1981|LUCA’S 4|6th PCT 3', 'PLAYOFF|1984|LUCA’S 8|LADDER 5 6'][k];
    framed(label('luca-score' + k, game, ['#803625', '#345745', '#263449'][k], '#ffe4b8', 'Georgia', 0.75), 4.918, y, z, 0.38, -pi / 2, 0x2a1a12);
  }
}

// ---- The back wall: the turned frame and the parish card ----------------
function backWall() {
  // Tucked into the corner of the big photograph's frame.
  group(2.17 + 0.62, 2.62, -7.69, 0, () => slip('lcMass', 0, 0, 0, 0.07, 0xfbf8f0), 1, 0, -0.12);
  // A frame hung with its face to the wall, on its nail between the
  // fridge and the sideboard, at a hand's height.
  const X = 1.3,
    Y = 1.72,
    Z = -7.725;
  pole(X, Y + 0.2, Z + 0.004, 0.004, 0.012, 0x7a6a4a);
  mover(
    X,
    Y,
    Z + 0.03,
    (m, s) => m.makeRotationY(pi * s),
    {
      title: ['Turn the frame round', 'Turn it back to the wall'],
      sound: 'none',
      kind: 'frame',
      time: 0.8,
      reach: 1.7,
      then: (open, audio) => {
        audio.luca?.('frame', open);
        if (open) egg('luca-frame', 'The frame turned to the wall', 'You turned round the photograph that hangs face to the wall at Luca’s.');
      },
    },
    () => {
      group(X, Y, Z + 0.03, 0, () => {
        // Its back: brown paper, the framer's label, a wire.
        box(0, 0, 0, 0.36, 0.44, 0.024, 0x4a2c18, 'wood');
        plane(0, 0, 0.0125, 0.33, 0.41, 0xa58a62);
        slip('lcFramer', 0, -0.05, 0.0135, 0.18, 0xeee2c6);
        line(-0.14, 0.15, 0.014, 0, 0.2, 0.014, 0.0012, 0x8a8a80);
        line(0, 0.2, 0.014, 0.14, 0.15, 0.014, 0.0012, 0x8a8a80);
        // Its face, toward the wall: the barber's shop in 1958.
        photograph(9, 0, 0.0, -0.0128, 0.3, pi);
        plane(0, 0, -0.012, 0.33, 0.41, 0xf2ead8, 'white', pi);
      });
    },
  );
}

// ---- Gio's plate at the last table, a quarter past four ----------------
function staffMeal() {
  const X = 3.153,
    Z = -5.731,
    top = 0.782;
  group(X - 0.1, top, Z + 0.06, 0.3, () => {
    round(0, 0.006, 0, 0.13, 0.012, porcelain, 'porcelain');
    // Half a sausage and peppers hero, the other half eaten.
    group(0.01, 0.03, 0, 0.4, () => {
      add('ball', 0, 0, 0, 0.17, 0.05, 0.07, 0xd8a058);
      box(0.04, 0.012, 0, 0.1, 0.02, 0.05, 0x7a3a22);
      for (let k = 0; k < 5; k++) box(-0.04 + k * 0.02, 0.022, 0.02 * Math.sin(k), 0.03, 0.006, 0.012, k % 2 ? 0x3a7a2a : 0xb2281a, 'white', k);
      ball(0.085, 0, 0, 0.012, 0.05, 0.07, 0xf2e4c4);
    });
    for (let k = 0; k < 8; k++) ball(0.06 * Math.cos(k * 2.4), 0.014, 0.06 * Math.sin(k * 2.4), 0.008, 0.004, 0.006, 0xc89050);
    line(0.1, 0.014, -0.08, 0.2, 0.012, 0.02, 0.004, 0xcfcfc8, 'pole', 'white', 'metal');
  });
  // The house red, a glass half down, and the ring of the one before.
  lift(['Lift the glass of red', 'Set the glass down'], 'glass', () => {
    pole(X + 0.15, top + 0.05, Z - 0.12, 0.032, 0.1, 0xeae8f0, 'white', 'bottleglass');
    pole(X + 0.15, top + 0.025, Z - 0.12, 0.029, 0.05, wine);
  });
  ring(X + 0.25, top + 0.002, Z - 0.02, 0.03, 0.002, 0x6a1a1a, pi / 2, 0);
  // The espresso, still warm.
  lift(['Lift the espresso', 'Set the cup down'], 'cup', () => {
    pole(X - 0.05, top + 0.03, Z - 0.22, 0.03, 0.055, porcelain, 'white', 'porcelain');
    round(X - 0.05, top + 0.004, Z - 0.22, 0.055, 0.006, porcelain, 'porcelain');
    round(X - 0.05, top + 0.056, Z - 0.22, 0.027, 0.002, 0x3a1a0c);
  }, [0, 0.06, 0.03]);
  steam(X - 0.05, top + 0.06, Z - 0.22, 0.18);
  // The Courier folded open to the racing page, the note on top.
  box(X + 0.25, top + 0.006, Z + 0.18, 0.3, 0.012, 0.21, 0xe8e2d2, 'white', 0.25);
  // The note can be picked up off the paper and read close.
  lift(['Pick up the note', 'Put the note back'], 'note', () =>
    group(X + 0.2, top + 0.014, Z + 0.15, 0.1, () => slip('lcGone', 0, 0, 0, 0.13, 0xf8f2de, 0, -pi / 2)),
    [-0.12, 0.32, 0.12], 'paper');
  // His apron over the chair back.
  group(X - 0.689, 0, Z, -pi / 2, () => {
    box(0, 0.78, 0.22, 0.4, 0.3, 0.012, 0xf2efe6, 'white', 0, 0.1);
    box(0, 0.6, 0.24, 0.36, 0.22, 0.01, 0xf0ece2, 'white', 0, -0.25);
    box(0.05, 0.62, 0.252, 0.12, 0.08, 0.003, 0xd9a07a, 'white', 0, -0.25);
  });
}

// ---- By the door: the delivery bag and the bicycle chain -------------
function hooks() {
  const X = 4.9,
    Z = -0.28;
  box(X, 1.62, Z, 0.03, 0.06, 0.4, 0x6b3a1e, 'wood');
  for (const dz of [-0.12, 0.12]) line(X - 0.015, 1.62, Z + dz, X - 0.07, 1.66, Z + dz, 0.006, 0x8a7a5a, 'pole', 'white', 'metal');
  // An insulated bag, red, the shop's name long worn off its flap.
  sway(X - 0.07, 1.66, Z - 0.12, [X - 0.25, 1.35, Z - 0.12], 0.2, ['Swing the bag', 'Swing the bag again'], 0.12, () => {
    box(X - 0.25, 1.35, Z - 0.12, 0.36, 0.3, 0.12, 0xa3221a, 'white', 0, 0, 0.04);
    box(X - 0.25, 1.5, Z - 0.12, 0.37, 0.02, 0.13, 0x6a1610);
    line(X - 0.07, 1.66, Z - 0.12, X - 0.25, 1.5, Z - 0.12, 0.01, 0x1d1d1d);
  }, 'paper');
  // The chain lock in a hank, the key on its ring.
  sway(X - 0.07, 1.62, Z + 0.12, [X - 0.08, 1.36, Z + 0.12], 0.2, ['Rattle the chain', 'Rattle the chain again'], 0.2, () => {
    for (let k = 0; k < 18; k++) ring(X - 0.08, 1.58 - k * 0.022, Z + 0.12 + 0.01 * Math.sin(k), 0.012, 0.004, 0x5a5c58, pi / 2 * (k % 2), 0, 'metal');
    box(X - 0.08, 1.17, Z + 0.12, 0.05, 0.07, 0.03, 0x2a2a2a, 'white', 0, 0, 0, 'metal');
  }, 'clink');
}

// ---- Under the middle table at a cat's height -----------------------------
function barber() {
  // Where F. Ferrara's chair stood until 1966: its foot plate, cut off
  // flush and left in the floor, four bolt heads, the maker's casting, and
  // a ring of the barbershop's white hexagon tile round it.
  const X = 3.153 + 0.18,
    Z = -3.726 - 0.2;
  const r = variation(4731);
  for (let k = 0; k < 38; k++) {
    const a = k * 2.4,
      d = 0.17 + 0.07 * Math.sqrt((k % 9) / 9);
    if (r(0, 1) < 0.15) continue;
    add('round', X + d * Math.cos(a), 0.0016, Z + d * Math.sin(a), 0.03, 0.0032, 0.03, k % 11 ? 0xf2efe6 : 0x2a2a2a, 'white', 0, a, 0, 'porcelain');
  }
  round(X, 0.003, Z, 0.15, 0.006, 0x2e2a26, 'metal');
  ring(X, 0.006, Z, 0.145, 0.004, 0x3e3a34, pi / 2, 0, 'metal');
  for (let k = 0; k < 4; k++) {
    const a = pi / 4 + (k * pi) / 2;
    round(X + 0.1 * Math.cos(a), 0.007, Z + 0.1 * Math.sin(a), 0.012, 0.006, 0x4a443c, 'metal');
  }
  tag('lcParagon', X, 0.0062, Z, 0.16, 0.3, -pi / 2);
}

// ---- The sideboard on the back wall, in its own frame (luca.js) -----
export function sideboard() {
  const wood = 0x782e1b,
    door = 0x8e4c23;
  solid(0, 0.463, 0, 1.967, 0.926, 0.566);
  box(0, 0.463, -0.27, 1.967, 0.926, 0.026, wood, 'wood');
  for (const x of [-0.97, -0.315, 0.315, 0.97]) box(x, 0.463, 0, 0.026, 0.926, 0.566, wood, 'wood');
  box(0, 0.05, 0, 1.967, 0.1, 0.566, wood, 'wood');
  box(0, 0.912, 0, 1.967, 0.028, 0.566, wood, 'wood');
  for (let j = 0; j < 3; j++) box((j - 1) * 0.626, 0.48, 0, 0.6, 0.02, 0.53, 0x6a2a18, 'wood');
  // Left: the tablecloths, folded, and the napkins in a stack.
  for (let k = 0; k < 6; k++) box(-0.67, 0.115 + k * 0.03, 0, 0.36, 0.028, 0.34, 0xffffff, 'gingham', 0.02 * Math.sin(k));
  for (let k = 0; k < 9; k++) box(-0.58, 0.5 + k * 0.014, -0.05, 0.22, 0.012, 0.22, 0xf6f2e8, 'white', 0.05 * Math.sin(k * 3));
  // Middle: a box of table candles, two spare bottles in straw, matchbooks.
  box(0, 0.16, -0.05, 0.3, 0.1, 0.18, 0xd8c8a0);
  for (let k = 0; k < 8; k++) pole(-0.1 + k * 0.028, 0.22, -0.05, 0.011, 0.19, 0xf4ead2, 'white', 'lit');
  for (const x of [-0.15, 0.15]) {
    ball(x, 0.6, 0, 0.16, 0.19, 0.16, straw, 'bark');
    pole(x, 0.74, 0, 0.022, 0.14, wine, 'white', 'bottleglass');
  }
  for (let k = 0; k < 5; k++) box(0.05 + k * 0.01, 0.112 + k * 0.006, 0.15, 0.045, 0.006, 0.03, [0xb22a1a, 0x1a3a6a, 0xe8d8a8][k % 3], 'white', k * 0.4);
  // Right: aprons, the bank bag, a cigar box of the week's receipts.
  for (let k = 0; k < 4; k++) box(0.6, 0.12 + k * 0.035, 0, 0.36, 0.033, 0.3, 0xf2efe6, 'white', 0.03 * k);
  box(0.62, 0.53, -0.02, 0.3, 0.06, 0.2, 0x8a7a5a);
  box(0.62, 0.562, -0.02, 0.28, 0.006, 0.01, 0xbababa, 'white', 0, 0, 0, 'metal');
  box(0.66, 0.65, 0.05, 0.24, 0.06, 0.15, 0x7a3a1a, 'wood');
  // The three doors, hinged on the left.
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.626;
    swing(
      x - 0.291,
      0,
      0.292,
      -1.75,
      {
        title: ['Open the cupboard', 'Close the cupboard'],
        sound: 'cupboard',
        kind: 'cupboard',
        time: 0.5,
        reach: 1.6,
      },
      () => {
        box(x, 0.485, 0.292, 0.582, 0.753, 0.036, door, 'wood');
        ball(x + 0.189, 0.773, 0.324, 0.052, 0.052, 0.052, 0xd3a14a);
      },
    );
  }
}

export function room() {
  fridge();
  highShelf();
  backWall();
  staffMeal();
  hooks();
  barber();
}
