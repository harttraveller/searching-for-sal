// Theo's side of the cash desk at Side B. The till's drawer runs out on no
// sale (the float, June's IOU under the twenties). Behind the desk: a crate
// of records held for customers, each with a slip; the stool; a mug gone
// cold; the cleaning machine with Mrs. Auerbach's third record half done
// and the note about the splicing block. A green lamp. A jar of the
// yellow adaptors that let a 45 sit on a 33 spindle.
// Built in the frame of the cash desk's group in side-b.js (x along the
// desk, +z toward the street, top at 0.983).
import { add, box, group, line, pi, pole, ring, solid, wall } from '../render.js';
import { slide } from '../works.js';
import { till } from '../printshop.js';
import { brass } from '../block.js';
import { slip } from './sheet.js';
import { holds } from './words.js';

const top = 0.983,
  oak = 0xbd8958,
  sleeves = [0x43261b, 0xffdf9e, 0x181b21, 0xe6dabb, 0xfcede1, 0x94918b, 0x553336, 0x13242a, 0x99403c];

function register() {
  // The till turned to face Theo, its drawer running out on his side.
  group(0.4, top + 0.003, -0.011, pi, () => {
    till(0, 0, 0, 1, 0x343432, '22.00');
    slide(
      0,
      0.04,
      0.2,
      [0, 0, 0.23],
      {
        title: ['Ring no sale', 'Shut the drawer'],
        sound: 'none',
        kind: 'till',
        time: 0.28,
        reach: 1.5,
        hit: [0, 0.045, 0.214, 0.44, 0.07, 0.02],
        then: (open, audio) => audio.sideB?.('till', open),
      },
      () => {
        box(0, 0.04, 0.214, 0.44, 0.068, 0.012, 0x2b2b29);
        box(0, 0.045, 0.218, 0.08, 0.012, 0.006, brass, 'white', 0, 0, 0, 'metal');
        // The tray: five bill wells at the back, eight coin cups in front.
        box(0, 0.012, 0.02, 0.42, 0.008, 0.38, 0x1c1c1b);
        for (const s of [-1, 1]) box(s * 0.205, 0.035, 0.02, 0.008, 0.05, 0.38, 0x1c1c1b);
        for (let k = 0; k < 5; k++) {
          const x = -0.168 + k * 0.084;
          box(x + 0.042, 0.035, -0.07, 0.004, 0.046, 0.2, 0x262625);
          // Bills under a sprung clip, a few each.
          const n = [4, 6, 9, 2, 31][k];
          for (let j = 0; j < Math.min(n, 8); j++)
            box(x, 0.018 + j * 0.0012, -0.07 + 0.002 * (j % 3), 0.07, 0.001, 0.16, k === 4 ? 0xcbd2bd : 0xb5c2a6, 'white', 0.02 * (j % 2), 0, 0, 'petal');
          box(x, 0.03, -0.12, 0.05, 0.004, 0.06, 0x8b8f8a, 'white', 0, 0.3, 0, 'metal');
        }
        for (let k = 0; k < 8; k++) {
          const x = -0.18 + k * 0.051;
          box(x + 0.025, 0.03, 0.12, 0.004, 0.036, 0.1, 0x262625);
          const n = [9, 14, 6, 11, 3, 18, 5, 2][k],
            r = [0.0121, 0.0106, 0.0089, 0.0095, 0.0121, 0.0106, 0.0089, 0.013][k];
          for (let j = 0; j < n; j++)
            add('round', x, 0.017 + j * 0.0018, 0.13 - 0.01 * (j % 2), r * 2, 0.0017, r * 2, k % 4 === 2 ? 0xb27a4a : 0xc9c7bf, 'white', 0.4, 0, 0, 'metal');
        }
        // Under the twenties: June's IOU and the morning's float, counted.
        group(-0.168, 0.0285, -0.02, 0, () => slip('sbIOU', 0, 0, 0, 0.075, 0xfaf3df, 0, -pi / 2, 0.06));
        group(0.13, 0.03, -0.09, 0, () => slip('sbCount', 0, 0, 0, 0.05, 0xf3ead2, 0, -pi / 2, -0.1));
      },
    );
  });
}

function cleaning() {
  // A vacuum record-cleaning machine: a turntable in a box, a slotted arm
  // that draws the fluid off. One record on it, wet; the stack beside.
  group(-0.72, top, -0.04, 0.05, () => {
    box(0, 0.055, 0, 0.3, 0.11, 0.27, 0x2a2b2e);
    box(0, 0.111, 0, 0.29, 0.003, 0.26, 0x77787a, 'white', 0, 0, 0, 'metal');
    pole(-0.02, 0.117, 0, 0.152, 0.004, 0x0e0d0f, 'white', 'metal');
    pole(-0.02, 0.1195, 0, 0.05, 0.0008, 0x9e2f2a);
    // The wet half of the face, shining.
    box(-0.02, 0.1192, 0.07, 0.24, 0.0003, 0.12, 0x2c3a46, 'white', 0, 0, 0, 'bottleglass');
    line(0.12, 0.128, -0.11, -0.03, 0.124, 0.01, 0.006, 0x3b3c3f, 'pole', 'white', 'metal');
    box(0.13, 0.13, -0.115, 0.03, 0.03, 0.03, 0x3b3c3f);
    for (let k = 0; k < 2; k++) box(-0.12 + k * 0.04, 0.112, 0.125, 0.018, 0.004, 0.012, k ? 0x2e9a4c : 0xb52f25, 'white', 0, 0, 0, 'glow');
  });
  // Fluid in a pump bottle, a goat-hair brush, the ticket on the stack.
  pole(-0.5, top + 0.075, 0.12, 0.028, 0.15, 0xd8dde0, 'white', 'bottleglass');
  pole(-0.5, top + 0.16, 0.12, 0.009, 0.02, 0xf1f1ea);
  group(-0.48, top + 0.006, -0.17, 0.4, () => {
    box(0, 0, 0, 0.12, 0.012, 0.03, 0x8a5a33, 'wood');
    for (let k = 0; k < 10; k++) box(-0.054 + k * 0.012, 0.004, 0.024, 0.008, 0.008, 0.02, 0xd9cdb2);
  });
  slip('sbClean', -0.21, top + 0.122, 0.06, 0.105, 0xf6f0de, 0.12, -pi / 2);
}

function holdCrate() {
  // Held for customers, on the floor behind the desk.
  group(0.33, 0, -0.62, 0.03, () => {
    const wood = 0x8f6a42;
    for (const s of [-1, 1]) wall(s * 0.25, 0.16, 0, 0.02, 0.32, 0.36, wood, 'wood');
    wall(0, 0.16, -0.17, 0.48, 0.32, 0.02, wood, 'wood');
    box(0, 0.12, 0.17, 0.48, 0.24, 0.02, wood, 'wood');
    box(0, 0.01, 0, 0.5, 0.02, 0.36, wood, 'wood');
    holds.forEach((_, i) => {
      const x = -0.2 + i * 0.056,
        lean = 0.05 * Math.sin(i * 2.3);
      box(x, 0.18, 0, 0.008, 0.315, 0.315, sleeves[(i * 4) % 9], 'white', pi / 2, 0, lean);
      // A slip in each, sticking up above the sleeve.
      slip('sbHold' + i, x + 0.006, 0.36, 0.03 * Math.sin(i), 0.06, 0xf4ecd8, pi / 2, 0, lean);
    });
  });
}

function stool() {
  group(-0.42, 0, -0.78, 0.4, () => {
    for (let k = 0; k < 4; k++) {
      const a = (k * pi) / 2 + pi / 4;
      line(0.14 * Math.cos(a), 0.0, 0.14 * Math.sin(a), 0.1 * Math.cos(a), 0.64, 0.1 * Math.sin(a), 0.012, 0x2b2622, 'pole', 'white', 'metal');
    }
    ring(0, 0.24, 0, 0.125, 0.008, 0x2b2622, pi / 2, 0, 'metal');
    add('round', 0, 0.655, 0, 0.34, 0.04, 0.34, 0x6b2a22, 'white', 0, 0, 0, 'velvet');
    solid(0, 0.33, 0, 0.3, 0.66, 0.3);
  });
}

function desktop() {
  // A mug with a ring under it, gone cold, a spoon left in.
  pole(0.06, top + 0.05, -0.2, 0.042, 0.1, 0xe8e2d6, 'white', 'porcelain');
  pole(0.06, top + 0.092, -0.2, 0.038, 0.002, 0x3a2414);
  ring(0.105, top + 0.05, -0.2, 0.022, 0.006, 0xe8e2d6, 0, 0, 'porcelain');
  line(0.05, top + 0.09, -0.21, 0.035, top + 0.15, -0.235, 0.0025, 0xb9b8b0, 'pole', 'white', 'metal');
  ring(0.06, top + 0.0012, -0.12, 0.04, 0.003, 0x7a5a3a);
  // The note, propped against the till for whoever comes in.
  group(-0.02, top + 0.06, 0.1, 0.1, () => slip('sbNote', 0, 0, 0, 0.17, 0xfbf4df), 1, -0.22);
  // A jar of 45 adaptors, yellow, three for a dollar.
  pole(0.82, top + 0.055, 0.21, 0.046, 0.11, 0xdfe6e4, 'white', 'bottleglass');
  for (let k = 0; k < 26; k++) {
    const a = k * 2.4,
      r = 0.022 * Math.sqrt((k % 7) / 7);
    box(0.82 + r * Math.cos(a), top + 0.004 + k * 0.0034, 0.21 + r * Math.sin(a), 0.032, 0.003, 0.032, 0xf0bd1c, 'white', a, 0.3 * Math.sin(k), 0.2 * Math.cos(k * 1.3));
  }
  // The green lamp, which lights the desk and the till.
  group(0.82, top, -0.18, -0.5, () => {
    pole(0, 0.01, 0, 0.06, 0.02, brass, 'white', 'metal');
    line(0, 0.02, 0, 0, 0.3, 0, 0.007, brass, 'pole', 'white', 'metal');
    group(0, 0.32, 0.04, 0, () => {
      box(0, 0.02, 0, 0.26, 0.05, 0.12, 0x1d5a3a, 'white', 0, 0.35, 0, 'bottleglass');
      box(0, -0.008, 0.004, 0.2, 0.028, 0.06, 0xffd79a, 'white', 0, 0.35, 0, 'glow');
    });
  });
}

export function cashDesk() {
  register();
  cleaning();
  holdCrate();
  stool();
  desktop();
}
