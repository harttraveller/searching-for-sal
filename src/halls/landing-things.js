// What each household leaves on its landing, and the keys under the mats.
//
// Called from landingOf in landings.js, in the landing's group: x is the
// building's u, z is minus the depth behind the street wall, y is height
// above this floor. The free floor of a landing is the end bay behind the
// foot of the next flight (the yard sash in its rear wall, a poster on its
// side wall above the dado), and on the straight stairs a strip along the
// flats' wall either side of each door. Nothing here stands on a tread, a
// walking line, a doorway or a string; the hall is a 'stairs' section, so
// none of it is a fine contact for the small visitors either.
import { add, box, pole, ball, plane, line, ring as torus, group, pi, animateParts } from '../render.js';
import { mover, swing, worked } from '../works.js';
import { touch } from '../touch.js';
import { plans } from '../geography.js';
import { note, cell, slip } from './sheet.js';
import { write } from '../handwriting.js';
// One thickness for every ring, so they share one shape and one batch.
const ring = (x, y, z, r, t, c, rx = 0, ry = 0) => torus(x, y, z, r, r * 0.15, c, rx, ry);

const iron = 0x2c2a27,
  brass = 0xb08a46,
  paper = 0xd8d0bb;
const R = 10.905; // the rear wall's inner face, a hair proud
// A piece that answers a touch and comes back to rest: a wobble about an
// axis through (x, y, z), 'waves' half swings dying away.
function wobble(x, y, z, axis, amp, waves, title, sound, build, time = 0.9, kind = 'thing') {
  return mover(
    x,
    y,
    z,
    (m, s) => {
      const a = amp * Math.sin(s * pi * waves) * (1 - s * 0.7);
      if (axis === 'x') m.makeRotationX(a);
      else if (axis === 'z') m.makeRotationZ(a);
      else m.makeRotationY(a);
    },
    { title: [title, title], sound, time, kind, reach: 1.6 },
    build,
  );
}
// Where to stand a thing: its back to a wall, facing into the hall (+z
// local). 'side' is the end wall beyond the flights, 'rear' the yard wall,
// 'flat' the flats' wall with the doors.
function place(p, where, at, fn, turn = 0) {
  if (where === 'side') group(-p.dir * 4.845, 0, -at, (p.dir * pi) / 2 + turn, fn);
  else if (where === 'rear') group(p.dir * at, 0, -R, turn, fn);
  else group(at, 0, -8.005, pi + turn, fn);
}

// ---- The kit -------------------------------------------------------------
function newspaper(w = 0.56, d = 0.42, tint = paper, turn = 0.05) {
  plane(0, 0.0011, d / 2, w, d, tint, 'white', turn, -pi / 2);
  for (let k = 0; k < 5; k++) box(-w * 0.3 + k * 0.012, 0.0013, d * 0.25 + (k % 3) * 0.06, 0.18, 0.0004, 0.008, 0x48433d, 'white', turn);
}
function boots(x, z, col, h = 0.32, s = 1, tilt = 0) {
  for (const k of [-1, 1]) {
    const bx = x + k * 0.075 * s;
    group(bx, 0, z + (k > 0 ? 0.03 : 0), tilt * k, () => {
      box(0, 0.015 * s, 0.05 * s, 0.1 * s, 0.03 * s, 0.29 * s, 0x1f1c1a);
      box(0, (h * s) / 2, -0.03 * s, 0.095 * s, h * s, 0.11 * s, col);
      box(0, 0.06 * s, 0.07 * s, 0.096 * s, 0.09 * s, 0.17 * s, col);
      ball(0, 0.09 * s, 0.14 * s, 0.095 * s, 0.08 * s, 0.07 * s, col);
    });
  }
}
// A milk crate, open on top, the dairy's name moulded in the side.
function crate(col = 0x2e5d8a, contents) {
  const w = 0.33,
    h = 0.28,
    d = 0.33;
  box(0, 0.008, d / 2, w, 0.016, d, col);
  for (const [x, z, a, b] of [
    [0, 0.008, w, 0.016],
    [0, d - 0.008, w, 0.016],
    [-w / 2 + 0.008, d / 2, 0.016, d],
    [w / 2 - 0.008, d / 2, 0.016, d],
  ]) {
    for (const y of [0.03, 0.14, h - 0.015]) box(x, y, z, a, 0.03, b, col);
    for (const t of [-0.4, 0, 0.4]) box(x + (b > a ? 0 : t * w), h / 2, z + (b > a ? t * d : 0), a > b ? 0.018 : a, h, b > a ? 0.018 : b, col);
  }
  contents?.(w, h, d);
}
function umbrella(col, h = 0.92) {
  // Furled, the canopy round the shaft, the crook at the top.
  pole(0, h / 2, 0, 0.006, h, 0x6a6a68);
  for (let k = 0; k < 4; k++) {
    const y = 0.12 + k * 0.15;
    pole(0, y + 0.075, 0, 0.034 - k * 0.006, 0.16, col);
  }
  ball(0, 0.73, 0, 0.022, 0.08, 0.022, col);
  ring(0.035, h + 0.03, 0, 0.036, 0.009, 0x3b2418, 0, 0);
}
function stand(col, inner) {
  pole(0, 0.25, 0, 0.11, 0.5, col);
  pole(0, 0.497, 0, 0.1, 0.006, 0x171513);
  inner();
}
function drips(n, r = 0.16) {
  plane(0.02, 0.0009, 0.05, r * 2.2, r * 1.6, 0x3a3530, 'white', 0.4, -pi / 2);
  for (let k = 0; k < n; k++) ball(Math.cos(k * 2.4) * r * 0.8, 0.002, 0.05 + Math.sin(k * 2.4) * r * 0.5, 0.012, 0.004, 0.012, 0xd8dde0);
}
// A wheel turning about local x ('z': it rolls along z) or about z ('x').
function wheel(x, y, z, r, col = 0x1c1b1a, along = 'z') {
  const z_ = along === 'z';
  ring(x, y, z, r, r * 0.12, col, 0, z_ ? pi / 2 : 0);
  for (let k = 0; k < 4; k++) box(x, y, z, 0.004, r * 1.9, 0.004, 0x9a9a96, 'white', z_ ? pi / 2 : 0, z_ ? k * 0.785 : 0, z_ ? 0 : k * 0.785);
  ball(x, y, z, r * 0.22, r * 0.22, r * 0.22, 0x8a8a86);
}
function plant(scale = 1, pot = 0xb5653f, leaf = 0x3e6b34, kind = 'rubber') {
  pole(0, 0.17 * scale, 0, 0.17 * scale, 0.34 * scale, pot, 'white');
  pole(0, 0.335 * scale, 0, 0.18 * scale, 0.03 * scale, pot);
  pole(0, 0.33 * scale, 0, 0.155 * scale, 0.012, 0x3a2a1e);
  const H = 1.75 * scale, base = 0.33 * scale;
  const stems = [];
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + 0.4,
      tip = [Math.cos(a) * 0.12 * scale, H * (0.75 + 0.12 * k), Math.sin(a) * 0.12 * scale];
    stems.push(tip);
    line(0, base, 0, ...tip, 0.012 * scale, 0x5b4630);
  }
  for (let k = 0; k < 27; k++) {
    const t = Math.min(1, k / 24),
      a = k * 2.39,
      [tx, ty, tz] = stems[k % 3],
      joint = 0.52 * scale + t * (ty - 0.52 * scale),
      y = joint + 0.084 * scale,
      r = (0.14 + 0.22 * Math.sin(t * 3.0)) * scale;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      u = (joint - base) / (ty - base);
    line(tx * u, joint, tz * u, x, y, z, 0.004 * scale, 0x546339);
    const rubber = kind === 'rubber';
    add('ball', x, y, z, (rubber ? 0.11 : 0.09) * scale, 0.023 * scale, (rubber ? 0.2 : 0.17) * scale, leaf, 'white', -0.21, pi / 2 - a, 0, 'leaf');
  }
}

// ---- The landings --------------------------------------------------------
// The households' papers, drawn once on the hall sheet.
const papers = [
  ['n44-2', 'ruth', 'To whoever has the hand truck from the cellar: I need it Friday to take the projector back. Ruth, 2'],
  ['n44-4', 'zoe', 'Music on the mat please, not under the door. Back by 7. Zoe 4A'],
  ['n45-2', 'lou', 'Lou & Robin — the sail is dry. Come down after school. L. Byrne'],
  ['n46-3', 'jules', 'On nights this week. Please knock, don’t ring. Jules 3A'],
  ['n47-2', 'sol', 'Lucy — lock is 2 2 6. Pump in the hall closet. Dad'],
  ['n47-4', 'vera', 'Dolly — gone for the 5:30 boat, back on the 7:00. V.'],
  ['n49-2', 'june', 'Tuner: the A above middle C again, and the soft pedal squeaks. Key with Kay, 3A. J. Lee'],
  ['n50-2', 'artie', 'Mailman: parcels for 2F to the bookshop please. Kindly advise. A. North'],
  ['n50-4', 'dee', 'PRINTING. Knock, don’t open. D.'],
  ['n51-4', 'asha', 'Roof tonight if it’s clear. Bring a sweater and something to sit on. A.'],
  ['n49-4', 'mel', 'Sundays stay. The rest go Tuesday. M.'],
  ['box48', 'celeste', 'Harbor 812|Swan — bodice & skirt|tissue between|NO STEAM|C. Lewis, 48 Hudson'],
];
let papered = false;
function paperwork() {
  if (papered) return;
  papered = true;
  for (const [key, who, text] of papers) note(key, who, text, 0.78, key === 'n50-4' ? 40 : 27);
  cell('parcel47', 1.5, (c, w, h) => {
    write(c, 'OTIS BELL|47 Hudson St. 3rd fl.|New York, N.Y. 10014', w * 0.07, 54, { who: 'dolly', px: 26, width: w * 0.86, color: '#ffffff' });
    c.font = 'bold 15px Courier';
    c.fillText('PARCEL POST  ·  4 lb 6 oz  ·  STATEN IS.', w * 0.07, h - 18);
  });
}
function pinned(key, x, y, z, w = 0.15, tint = 0xf1e7cf, yaw = 0, rz = 0.03) {
  slip(key, x, y, z, w, tint, yaw, 0, rz);
  ball(x, y + (w / 0.78) * 0.48, z + 0.002, 0.008, 0.008, 0.006, 0xa8322a);
}

// Things that answer a hand.
function umbrellaStand(standCol, col, wet = true) {
  stand(standCol, () => {
    wobble(0, 0.05, 0, 'z', 0.18, 3, 'Shake the umbrella', 'cloth', () =>
      group(0.03, 0.05, 0, 0, () => umbrella(col), 1, 0, -0.08),
    );
    group(-0.03, 0.05, 0.02, 0, () => pole(0, 0.45, 0, 0.012, 0.9, 0x3b2418), 1, 0.05, 0.1);
  });
  if (wet) group(0.05, 0, 0.12, 0, () => drips(7));
}
function filmCans() {
  crate(0x8a2f24, (w, h, d) => {
    for (let k = 0; k < 4; k++) pole(0, 0.035 + k * 0.032, d / 2, 0.145, 0.03, k % 2 ? 0x8d9096 : 0x6f7377);
    swing(0, 0.17, d / 2 - 0.145, -0.9, { axis: 'x', title: ['Lift the lid', 'Put the lid back'], sound: 'metal', kind: 'lid', reach: 1.6 }, () =>
      pole(0, 0.17, d / 2, 0.148, 0.012, 0x9a9da3),
    );
    for (const s of [-1, 1]) box(s * 0.04, h + 0.002, d / 2, 0.004, 0.004, 0.34, 0xcab48a);
  });
}
function tripod(col = 0x5a3d26, head = 0x2f3d33) {
  // A surveyor's tripod leaning shut in the corner, the level on top.
  for (const [a, b] of [
    [-0.05, 0.08],
    [0.05, 0.08],
    [0, 0.18],
  ])
    line(a * 2, 0.01, b, a * 0.3, 1.46, 0.07, 0.016, col, 'box', 'wood');
  box(0, 1.5, 0.07, 0.12, 0.05, 0.12, 0x3e3a33);
  swing(0, 1.53, 0.07, pi * 0.5, { title: ['Turn the level', 'Turn it back'], sound: 'metal', kind: 'thing', reach: 1.7 }, () => {
    box(0, 1.585, 0.07, 0.22, 0.07, 0.07, head);
    pole(0.13, 1.59, 0.07, 0.028, 0.1, 0x161616, 'white');
  });
}
function dogLead() {
  // The bowl by the door is dry and the lead still hangs on its nail.
  pole(0, 0.025, 0.12, 0.09, 0.05, 0x8a8f94);
  pole(0, 0.048, 0.12, 0.07, 0.006, 0x2e2b27);
  box(0, 1.42, 0.005, 0.008, 0.008, 0.03, iron);
  wobble(0, 1.42, 0.02, 'z', 0.22, 4, 'Lift the lead', 'metal', () => {
    line(0, 1.42, 0.02, -0.05, 0.92, 0.03, 0.009, 0x6b2a1f, 'box');
    line(0, 1.42, 0.02, 0.06, 0.95, 0.03, 0.009, 0x6b2a1f, 'box');
    ring(0.005, 0.9, 0.03, 0.025, 0.004, 0x9a9da3, 0, pi / 2);
  });
}
function oranges() {
  wobble(0, 0, 0.12, 'x', 0.12, 2, 'Feel the bag', 'cloth', () => {
    for (let k = 0; k < 7; k++) {
      const a = k * 2.3;
      ball(Math.cos(a) * 0.06, 0.04 + (k > 3 ? 0.06 : 0), 0.12 + Math.sin(a) * 0.05, 0.075, 0.072, 0.075, k === 5 ? 0xd88a2a : 0xe8902b);
    }
    for (let k = 0; k < 6; k++) line(Math.cos(k) * 0.09, 0.0, 0.12 + Math.sin(k) * 0.07, 0, 0.2, 0.12, 0.002, 0xd2c8b0);
  });
}
function basket() {
  const w = 0.56,
    d = 0.4;
  box(0, 0.12, d / 2, w, 0.24, d, 0xb8925c, 'white');
  box(0, 0.245, d / 2, w + 0.02, 0.025, d + 0.02, 0x9a7444);
  swing(0, 0.26, 0.04, -1.1, { axis: 'x', title: ['Lift the sheet', 'Fold it back'], sound: 'cloth', kind: 'thing', reach: 1.6 }, () => {
    box(0, 0.27, d / 2, w - 0.06, 0.04, d - 0.06, 0xeeeae0);
  });
  box(0, 0.255, d / 2, w - 0.08, 0.02, d - 0.08, 0xd9cfbf);
  // The peg bag on the rim.
  box(w / 2 - 0.08, 0.31, d / 2, 0.12, 0.14, 0.05, 0x7a8a62);
  for (let k = 0; k < 4; k++) box(w / 2 - 0.12 + k * 0.025, 0.39, d / 2, 0.008, 0.05, 0.012, 0xc8b08a);
}
function scooter(col, spin = false) {
  box(0, 0.07, 0.4, 0.1, 0.02, 0.5, col);
  line(0, 0.07, 0.15, 0, 0.78, 0.06, 0.012, 0x9a9da3, 'pole');
  box(0, 0.78, 0.06, 0.34, 0.025, 0.025, 0x232323);
  wheel(0, 0.05, 0.66, 0.05);
  if (spin)
    mover(0, 0.05, 0.14, (m, s) => m.makeRotationX(s * pi * 6), { title: ['Spin the wheel', 'Spin the wheel'], sound: 'drawer', time: 1.4, kind: 'thing', reach: 1.3 }, () =>
      wheel(0, 0.05, 0.14, 0.05),
    );
  else wheel(0, 0.05, 0.14, 0.05);
}
function pumpkin() {
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 2 * pi;
    ball(Math.cos(a) * 0.06, 0.1, Math.sin(a) * 0.06, 0.12, 0.19, 0.12, 0xd06a1c);
  }
  pole(0, 0.21, 0, 0.012, 0.05, 0x5a5a2a);
  // A face cut by a child with a bread knife.
  for (const s of [-1, 1]) box(s * 0.045, 0.13, 0.115, 0.03, 0.03, 0.01, 0x1c120a, 'white', 0, 0, pi / 4);
  box(0, 0.07, 0.112, 0.08, 0.02, 0.01, 0x1c120a);
}
function chalk(p) {
  // A child's chalk along the dado: a cab, a house with two red roofs, the
  // number of the house. Thin strokes of white and two colours.
  const s = (x0, y0, x1, y1, c = 0xf4efe6) => line(x0, y0, 0.014, x1, y1, 0.014, 0.004, c, 'box');
  s(0, 0.3, 0.32, 0.3);
  s(0, 0.3, 0, 0.55);
  s(0.32, 0.3, 0.32, 0.55);
  s(0, 0.55, 0.16, 0.7, 0xc84a3a);
  s(0.16, 0.7, 0.32, 0.55, 0xc84a3a);
  s(0.36, 0.55, 0.52, 0.7, 0xc84a3a);
  s(0.52, 0.7, 0.66, 0.55, 0xc84a3a);
  s(0.36, 0.3, 0.36, 0.55);
  s(0.66, 0.3, 0.66, 0.55);
  s(0.36, 0.3, 0.66, 0.3);
  s(0.12, 0.3, 0.12, 0.42);
  s(0.2, 0.3, 0.2, 0.42);
  s(0.12, 0.42, 0.2, 0.42);
  // The cab, yellow, two wheels.
  s(0.8, 0.22, 1.1, 0.22, 0xe8c02a);
  s(0.8, 0.22, 0.8, 0.3, 0xe8c02a);
  s(1.1, 0.22, 1.1, 0.3, 0xe8c02a);
  s(0.8, 0.3, 0.88, 0.36, 0xe8c02a);
  s(0.88, 0.36, 1.02, 0.36, 0xe8c02a);
  s(1.02, 0.36, 1.1, 0.3, 0xe8c02a);
  ring(0.86, 0.2, 0.014, 0.025, 0.004, 0xf4efe6, 0);
  ring(1.04, 0.2, 0.014, 0.025, 0.004, 0xf4efe6, 0);
  // Marks for who is taller, at a child's reach.
  for (const [y, c] of [
    [0.98, 0x3a5ec8],
    [1.01, 0xc84a3a],
  ])
    s(1.3, y, 1.42, y, c);
}
function cart() {
  // A folding shopping cart: a bolt of muslin and a paper bag of
  // persimmons. It tips back on its wheels.
  mover(0, 0.1, 0.2, (m, s) => m.makeRotationX(-0.28 * Math.sin(s * pi)), { title: ['Tip the cart', 'Tip the cart'], sound: 'metal', time: 1.0, kind: 'thing', reach: 1.6 }, () => {
    for (const s of [-1, 1]) {
      line(s * 0.17, 0.1, 0.12, s * 0.17, 0.98, 0.05, 0.008, 0x9a9da3, 'pole');
      wheel(s * 0.2, 0.1, 0.16, 0.1);
    }
    line(-0.17, 0.98, 0.05, 0.17, 0.98, 0.05, 0.012, 0x1e1e1e);
    box(0, 0.45, 0.25, 0.34, 0.62, 0.28, 0x3b4a5c, 'white');
    pole(0, 0.87, 0.25, 0.05, 0.5, 0xe9e2cf);
    box(0.06, 0.8, 0.29, 0.14, 0.12, 0.1, 0xb59a6a);
    for (let k = 0; k < 3; k++) ball(0.04 + k * 0.03, 0.87, 0.29, 0.05, 0.04, 0.05, 0xe07a26);
  });
}
function mums() {
  pole(0, 0.1, 0, 0.1, 0.2, 0x6e4a33);
  for (let k = 0; k < 18; k++) {
    const a = k * 2.39,
      r = 0.04 + (k % 5) * 0.025;
    ball(Math.cos(a) * r, 0.26 + (k % 3) * 0.03, Math.sin(a) * r, 0.05, 0.035, 0.05, k % 4 ? 0xd9a02a : 0x3e5a2a);
  }
}
function canvases() {
  // Stretched canvases leaning face to the wall; the front one turns.
  for (let k = 0; k < 3; k++) {
    const w = 0.7 - k * 0.12,
      h = 0.9 - k * 0.14;
    group(0, 0, 0.05 + k * 0.03, 0, () => {
      box(0, h / 2, 0, w, h, 0.02, 0xe8dfcd);
      for (const s of [-1, 1]) box(s * (w / 2 - 0.02), h / 2, 0.018, 0.04, h, 0.02, 0xc9a774, 'wood');
      for (const y of [0.02, h - 0.02]) box(0, y, 0.018, w, 0.04, 0.02, 0xc9a774, 'wood');
    }, 1, -0.12);
  }
  const w = 0.5,
    h = 0.62;
  mover(-0.32, 0, 0.25, (m, s) => m.makeRotationY(pi * s), { title: ['Turn the canvas round', 'Turn it back'], sound: 'cloth', time: 0.8, kind: 'thing', reach: 1.6 }, () =>
    group(-0.32, 0, 0.25, 0, () => {
      box(0, h / 2, 0, w, h, 0.02, 0xc9a774, 'wood');
      // The other side: a brownstone at night, one window lit.
      box(0, h / 2, -0.012, w - 0.03, h - 0.03, 0.004, 0x2a221e);
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          const lit = r === 1 && c === 2;
          box(-0.15 + c * 0.15, 0.16 + r * 0.17, -0.0145, 0.07, 0.1, 0.002, lit ? 0xf1c25a : 0x18161a, 'white', 0, 0, 0, 'lit');
        }
      box(-0.05, 0.33, -0.0148, 0.022, 0.05, 0.001, 0x3a2a20);
    }, 1, -0.15),
  );
}
function brushJar() {
  newspaper(0.36, 0.3, 0xd6cdb6, 0.2);
  pole(0, 0.07, 0.13, 0.045, 0.14, 0xb6c8c2);
  for (let k = 0; k < 6; k++) line(Math.cos(k) * 0.02, 0.05, 0.13 + Math.sin(k) * 0.02, Math.cos(k) * 0.06, 0.32 + (k % 3) * 0.03, 0.13 + Math.sin(k) * 0.05, 0.004, k % 2 ? 0x8a2f24 : 0x2a2a2a);
}
function cakeBoxes() {
  for (let k = 0; k < 4; k++) box(0, 0.4, 0.02 + k * 0.012, 0.42, 0.8, 0.01, k % 2 ? 0xf1ece2 : 0xe9e2d4, 'white', 0, -0.06);
  line(0, 0.05, 0.08, 0, 0.8, 0.06, 0.002, 0xb02a2a);
  swing(0.21, 0, 0.09, -0.5, { title: ['Lift the top box', 'Put it back'], sound: 'paper', kind: 'thing', reach: 1.6 }, () =>
    box(0, 0.4, 0.09, 0.42, 0.8, 0.01, 0xf6f2ea, 'white', 0, -0.06),
  );
}
function clogs(col = 0x2f5a7a) {
  newspaper(0.4, 0.34, paper, -0.1);
  for (const s of [-1, 1]) {
    group(s * 0.07, 0, 0.17, s * 0.08, () => {
      box(0, 0.025, 0, 0.09, 0.05, 0.26, 0x2a2420);
      ball(0, 0.07, 0.04, 0.095, 0.09, 0.18, col);
    });
  }
}
function bicycle(p) {
  // A heavy black roadster on its side stand, chained to the riser pipe.
  const y = 0.34;
  wheel(-0.55, y, 0.12, y, 0x1c1b1a, 'x');
  wheel(0.5, y, 0.12, y, 0x1c1b1a, 'x');
  const f = (a, b, c, d) => line(a, b, 0.12, c, d, 0.12, 0.014, 0x1a1a1a);
  f(-0.55, y, -0.1, y);
  f(-0.1, y, -0.22, 0.86);
  f(-0.22, 0.86, 0.4, 0.82);
  f(-0.1, y, 0.42, 0.78);
  f(-0.55, y, -0.22, 0.86);
  f(0.5, y, 0.42, 0.8);
  line(0.42, 0.8, 0.12, 0.36, 1.0, 0.12, 0.012, 0x1a1a1a);
  line(0.36, 1.0, -0.1, 0.36, 1.0, 0.34, 0.01, 0x9a9da3, 'pole');
  box(-0.22, 0.91, 0.12, 0.22, 0.05, 0.1, 0x3a2418);
  ring(-0.1, y, 0.12, 0.08, 0.008, 0x9a9da3, 0, 0);
  // The chain round the riser and the down tube; a padlock hangs off it.
  pole(-0.85, 1.4, 0.06, 0.025, 2.8, 0x8a7a6a);
  for (let k = 0; k < 9; k++) ring(-0.85 + k * 0.08, 0.5 - k * 0.01, 0.09, 0.012, 0.003, 0x7a7a78, pi / 2, 0);
  box(-0.17, 0.45, 0.12, 0.04, 0.05, 0.02, 0x8f7a3a);
  // The bell on the bar.
  ball(0.36, 1.03, 0.25, 0.05, 0.03, 0.05, 0xc0c2c4);
  touch(0.36, 1.03, 0.25, 0.07, 1.4, 'Ring the bell', (audio) => {
    audio.bicycle?.();
    worked.listen('thing', { what: 'bell' });
  });
}
function sailcloth() {
  line(0, 0.02, 0.12, 0.02, 1.1, 0.05, 0.07, 0xe6dfcd, 'pole');
  for (let k = 0; k < 3; k++) ring(0.005 + k * 0.006, 0.3 + k * 0.32, 0.1 - k * 0.022, 0.075, 0.004, 0x9a8a6a, pi / 2, 0);
}
function parcels() {
  crate(0x2a5a3a, (w, h, d) => {
    box(0, 0.07, d / 2, 0.24, 0.1, 0.22, 0x8a6a48);
  });
  wobble(0, 0.28, 0.17, 'z', 0.08, 4, 'Shake the parcel', 'thud', () => {
    box(0, 0.36, 0.17, 0.34, 0.16, 0.26, 0xa58055);
    for (const s of [-0.06, 0.06]) box(s, 0.442, 0.17, 0.006, 0.003, 0.262, 0xe6dccb);
    box(0, 0.442, 0.17, 0.342, 0.003, 0.006, 0xe6dccb);
    group(0, 0.4425, 0.18, 0, () => slip('parcel47', 0, 0, 0, 0.2, 0xefe4c8, 0, -pi / 2), 1);
  });
}
function coat() {
  box(0, 1.62, 0.006, 0.02, 0.02, 0.012, brass);
  wobble(0, 1.62, 0.02, 'z', 0.14, 3, 'Straighten the coat', 'cloth', () => {
    line(-0.17, 1.5, 0.04, 0, 1.58, 0.04, 0.008, 0x7a5a3a, 'box');
    line(0.17, 1.5, 0.04, 0, 1.58, 0.04, 0.008, 0x7a5a3a, 'box');
    // A child's coat, green wool, the name tape showing inside the front.
    box(0, 1.24, 0.05, 0.36, 0.56, 0.06, 0x2f5a3a, 'white');
    for (const s of [-1, 1]) box(s * 0.19, 1.3, 0.05, 0.08, 0.44, 0.06, 0x2a5234, 'white', 0, 0, s * 0.12);
    for (let k = 0; k < 3; k++) ball(0.03, 1.38 - k * 0.11, 0.084, 0.022, 0.022, 0.01, 0x1e1a14);
    box(-0.05, 1.42, 0.081, 0.05, 0.012, 0.002, 0xf2efe6);
  });
}
function rags() {
  // A burlap sack with its lip rolled down and the rags up out of it:
  // shirt tails and a towel end, what the house wipes its hands on.
  group(0, 0, 0.21, 0.4, () => {
    add('sack', 0, 0, 0, 0.66, 0.67, 0.69, 0xb09f7c, 'burlap');
    ball(0, 0.365, 0, 0.25, 0.07, 0.25, 0x77705f);
    const cloths = [0x8a3a3a, 0x3a5a8a, 0xd0b070, 0x2f5a3a, 0x6a4a6a];
    for (let k = 0; k < 5; k++)
      ball(Math.cos(k * 1.3) * 0.062, 0.392 + (k % 2) * 0.016, Math.sin(k * 1.3) * 0.056, 0.115 - 0.012 * k, 0.045, 0.09 + 0.008 * k, cloths[k]);
    // Two ends hang over the lip, down the outside.
    box(0.128, 0.31, 0.02, 0.01, 0.17, 0.075, cloths[0], 'white', 0, 0, 0.1);
    box(-0.04, 0.325, 0.126, 0.066, 0.14, 0.009, cloths[2], 'white', -0.08);
  });
}
function celloCase() {
  wobble(0, 0, 0.18, 'x', 0.025, 2, 'Knock on the case', 'thud', () => {
    ball(0, 0.4, 0.18, 0.46, 0.7, 0.28, 0x1d2430);
    ball(0, 0.88, 0.18, 0.36, 0.5, 0.24, 0x1d2430);
    pole(0, 1.18, 0.18, 0.08, 0.36, 0x1d2430);
    box(0.2, 0.6, 0.2, 0.03, 0.2, 0.03, 0x3a3a3a);
  });
}
function musicStand() {
  line(0, 0.02, 0.1, 0.02, 1.1, 0.04, 0.008, 0x1e1e1e);
  line(0.05, 0.02, 0.15, 0.02, 1.1, 0.04, 0.006, 0x1e1e1e);
  box(0.02, 1.0, 0.045, 0.36, 0.22, 0.01, 0x222222, 'white', 0, -0.05);
}
function dressForm() {
  // On its tripod, under a dust sheet, waiting for the benefit.
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + 0.3;
    line(0, 0.25, 0.3, Math.cos(a) * 0.25, 0.01, 0.3 + Math.sin(a) * 0.25, 0.012, 0x3a2a1e);
  }
  pole(0, 0.55, 0.3, 0.015, 0.6, 0x9a9da3);
  mover(0, 0, 0.3, (m, s) => m.makeRotationY(s * pi * 0.75), { title: ['Turn the form', 'Turn it back'], sound: 'cloth', time: 0.9, kind: 'thing', reach: 1.6 }, () => {
    ball(0, 1.12, 0.3, 0.34, 0.5, 0.24, 0x2a2622, 'white');
    ball(0, 0.88, 0.3, 0.28, 0.2, 0.2, 0x2a2622, 'white');
    pole(0, 1.42, 0.3, 0.035, 0.08, 0x2a2622);
    ball(0, 1.47, 0.3, 0.05, 0.03, 0.05, 0x9a7a3a);
    // A striped sash pinned on, half off.
    for (let k = 0; k < 4; k++) box(-0.02 + k * 0.025, 1.0, 0.425, 0.024, 0.4, 0.004, k % 2 ? 0xe8e2d4 : 0x7a1f2a, 'white', 0, 0, 0.5);
  });
}
function dressBox() {
  // The swan goes down to the theatre in this: a costumier's long box, the
  // lid tied both ways with cotton tape, her ticket under the knot.
  box(0, 0.08, 0.25, 0.6, 0.16, 0.42, 0xd9d0bf);
  box(0, 0.163, 0.25, 0.616, 0.075, 0.436, 0xe9e2d6);
  box(0, 0.2012, 0.25, 0.024, 0.0015, 0.438, 0x7a1f2a);
  box(0, 0.2012, 0.25, 0.618, 0.0015, 0.024, 0x7a1f2a);
  for (const k of [-1, 1]) {
    box(k * 0.309, 0.163, 0.25, 0.0015, 0.076, 0.024, 0x7a1f2a);
    box(0, 0.163, 0.25 + k * 0.219, 0.024, 0.076, 0.0015, 0x7a1f2a);
    // The bow's two loops, and its ends lying on the lid.
    ball(k * 0.03, 0.208, 0.25, 0.052, 0.014, 0.026, 0x7a1f2a);
    box(k * 0.05, 0.2025, 0.285, 0.016, 0.0012, 0.07, 0x7a1f2a, 'white', k * 0.5);
  }
  group(0.17, 0.2014, 0.36, 0.1, () => slip('box48', 0, 0, 0, 0.15, 0xf1e7cf, 0, -pi / 2), 1);
}
function records() {
  crate(0x8a6a2a, (w, h, d) => {
    for (let k = 0; k < 9; k++) box(0, 0.165, 0.04 + k * 0.028, 0.31, 0.31, 0.006, [0xd8cdb4, 0x3a3a46, 0xb04a2a, 0xe2d6a0][k % 4], 'white', 0, -0.05);
  });
  swing(0, 0.02, 0.29, -0.45, { axis: 'x', title: ['Flip through the records', 'Let them fall back'], sound: 'paper', kind: 'thing', reach: 1.5 }, () =>
    box(0, 0.165, 0.29, 0.31, 0.31, 0.006, 0x2a5a6a, 'white', 0, -0.05),
  );
}
function chairs(n = 4) {
  for (let k = 0; k < n - 1; k++)
    group(0, 0, 0.03 + k * 0.03, 0, () => {
      box(0, 0.45, 0, 0.42, 0.9, 0.02, k % 2 ? 0x6a5a4a : 0x5a4a3a);
      box(0, 0.6, 0.012, 0.38, 0.3, 0.01, 0x4a3a2a);
    }, 1, -0.16);
  mover(0, 0, 0.16, (m, s) => m.makeTranslation(0, 0, 0.35 * s), { title: ['Pull out a chair', 'Put it back'], sound: 'metal', kind: 'thing', time: 0.5, reach: 1.6 }, () =>
    group(0, 0, 0.16, 0, () => {
      box(0, 0.45, 0, 0.42, 0.9, 0.022, 0x7a2a22);
      box(0, 0.62, 0.014, 0.36, 0.28, 0.01, 0x5a1a16);
    }, 1, -0.16),
  );
}
function boards() {
  // Picket boards, the lettering to the wall, the lath stapled on.
  for (let k = 0; k < 3; k++)
    group(0.06 * k, 0, 0.03 + k * 0.025, 0, () => {
      box(0, 0.9, 0, 0.56, 0.4, 0.008, 0xc9b48a);
      box(0, 0.5, 0.008, 0.03, 1.0, 0.016, 0xb99a6a, 'wood');
    }, 1, -0.1);
}
function papersBundle() {
  for (let k = 0; k < 6; k++) box(0, 0.02 + k * 0.035, 0.18, 0.36, 0.034, 0.28, k % 2 ? 0xd4ccb6 : 0xcdc4ae, 'white', 0.03 * (k - 3));
  for (const s of [-0.08, 0.08]) box(s, 0.12, 0.18, 0.004, 0.23, 0.29, 0xa88a5a);
  wobble(0, 0.24, 0.18, 'y', 0.12, 2, 'Lift the bundle', 'paper', () => box(0, 0.245, 0.18, 0.36, 0.03, 0.28, 0xdcd4bf, 'white', 0.1));
}
function smallBoots() {
  newspaper(0.36, 0.3, paper, 0.12);
  boots(0, 0.12, 0xc02a26, 0.18, 0.62, 0.2);
}
function typewriterCase() {
  box(0, 0.06, 0.2, 0.44, 0.12, 0.36, 0x3a3027);
  swing(0, 0.12, 0.02, -1.4, { axis: 'x', title: ['Open the case', 'Close the case'], sound: 'lid', kind: 'lid', reach: 1.5 }, () => {
    box(0, 0.16, 0.2, 0.44, 0.08, 0.36, 0x3f342a);
    box(0, 0.205, 0.2, 0.1, 0.012, 0.03, 0xb08a46);
  });
  // Inside, spools and a tin of ribbon.
  for (const s of [-1, 1]) pole(s * 0.1, 0.125, 0.2, 0.03, 0.012, 0x1e1e1e);
  pole(0, 0.125, 0.12, 0.035, 0.015, 0xa8322a);
}
function chessStools() {
  for (const s of [-1, 1]) {
    group(s * 0.25, 0, 0.25, s * 0.3, () => {
      for (const t of [-1, 1]) line(t * 0.15, 0.01, 0, -t * 0.15, 0.42, 0, 0.01, 0x8a8a86);
      box(0, 0.43, 0, 0.32, 0.01, 0.18, 0x3b5a3a, 'white');
    });
  }
  box(0, 0.47, 0.25, 0.28, 0.05, 0.16, 0x6a3a22, 'wood');
  swing(0, 0.495, 0.17, -1.6, { axis: 'x', title: ['Open the box', 'Close the box'], sound: 'lid', kind: 'lid', reach: 1.5 }, () =>
    box(0, 0.5, 0.25, 0.28, 0.01, 0.16, 0x7a4a2a, 'wood'),
  );
  for (let k = 0; k < 15; k++) ball(-0.11 + (k % 8) * 0.03, 0.48, 0.21 + Math.floor(k / 8) * 0.06, 0.018, 0.03, 0.018, k < 8 ? 0xe6dcc4 : 0x1e1a16);
}
function jugs() {
  crate(0x3a3a3a, (w, h, d) => {
    for (let k = 0; k < 4; k++)
      pole(-0.075 + (k % 2) * 0.15, 0.14, 0.09 + Math.floor(k / 2) * 0.15, 0.06, 0.26, 0x5a3418);
  });
  wobble(0.075, 0.02, 0.24, 'x', 0.06, 2, 'Lift a jug', 'glass', () => {
    pole(0.075, 0.33, 0.24, 0.06, 0.26, 0x6a4020);
    pole(0.075, 0.47, 0.24, 0.02, 0.03, 0x1e1e1e);
  });
}
function lantern() {
  newspaper(0.44, 0.34, paper, -0.2);
  boots(-0.07, 0.15, 0x2a221c, 0.24, 0.9, -0.1);
  wobble(0.18, 0, 0.15, 'z', 0.12, 3, 'Lift the lantern', 'metal', () => {
    pole(0.18, 0.12, 0.15, 0.07, 0.2, 0x2a2a28);
    pole(0.18, 0.1, 0.15, 0.06, 0.1, 0xa8221a);
    ring(0.18, 0.28, 0.15, 0.06, 0.006, 0x2a2a28, 0, pi / 2);
  });
}
function lightStand() {
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094;
    line(0, 0.4, 0.25, Math.cos(a) * 0.12, 0.01, 0.25 + Math.sin(a) * 0.12, 0.008, 0x1e1e1e);
  }
  pole(0, 0.95, 0.25, 0.012, 1.1, 0x1e1e1e);
  swing(0, 1.5, 0.25, -0.6, { axis: 'x', title: ['Tilt the lamp', 'Tilt it back'], sound: 'metal', kind: 'thing', reach: 1.8 }, () => {
    pole(0, 1.55, 0.25, 0.1, 0.18, 0x2a2a2a);
    box(0, 1.55, 0.36, 0.16, 0.16, 0.004, 0x3a5ac8, 'white', 0, pi / 2);
  });
}
function danceShoes() {
  newspaper(0.36, 0.28, paper, 0.3);
  for (const s of [-1, 1]) {
    group(s * 0.05, 0, 0.14, s * 0.3 + 0.2, () => {
      box(0, 0.02, 0, 0.065, 0.04, 0.22, 0x1a1a1a);
      box(0, 0.035, -0.08, 0.05, 0.05, 0.04, 0x1a1a1a);
    });
  }
  pole(0.12, 0.015, 0.2, 0.025, 0.03, 0xc8a24a);
}
function lawnChairs() {
  for (let k = 0; k < 2; k++)
    group(k * 0.05, 0, 0.04 + k * 0.05, 0, () => {
      for (const s of [-1, 1]) box(s * 0.24, 0.45, 0, 0.022, 0.9, 0.022, 0xb6b9bc);
      for (let r = 0; r < 6; r++) box(0, 0.2 + r * 0.11, 0.012, 0.46, 0.06, 0.004, r % 2 ? 0x2a6a4a : 0xe8dcb4);
    }, 1, -0.14);
  wobble(0.05, 0, 0.12, 'x', 0.1, 2, 'Lift a chair', 'metal', () => box(0.05, 0.9, 0.0, 0.48, 0.02, 0.02, 0xb6b9bc));
}
function carSeat() {
  wobble(0, 0, 0.2, 'x', 0.06, 2, 'Rock the seat', 'cloth', () => {
    box(0, 0.12, 0.22, 0.42, 0.24, 0.38, 0x3a3a46, 'white');
    box(0, 0.42, 0.06, 0.42, 0.5, 0.1, 0x3a3a46, 'white', 0, -0.12);
  });
}
function lunchPail() {
  box(0, 0.1, 0.12, 0.26, 0.16, 0.16, 0x3a5a7a);
}

// ---- Who leaves what ------------------------------------------------------
// [where, at, build, turn]: 'side' at a depth, 'rear' at v (v = u × dir),
// 'flat' at u. Keyed by `id-j`.
const landings = {
  '0-1': (p) => [
    ['rear', -3.55, filmCans],
    ['flat', -1.45, () => pinned('n44-2', 0, 1.45, 0.002)],
  ],
  '0-2': (p) => [
    ['side', 10.62, tripod],
    ['flat', 2.52, () => (newspaper(), boots(0, 0.2, 0x2a2e26), box(0.08, 0.0016, 0.14, 0.3, 0.0008, 0.16, 0xcab88e, 'white', 0.3))],
  ],
  '0-3': (p) => [
    ['rear', -3.6, papersBundle],
    ['side', 10.5, () => (box(0, 0.12, 0.2, 0.44, 0.24, 0.3, 0x8a8478), box(0, 0.26, 0.2, 0.42, 0.04, 0.28, 0xece6d8), box(0.02, 0.3, 0.2, 0.42, 0.04, 0.28, 0xe6dfd0, 'white', 0.06))],
    ['flat', 2.25, dogLead],
    ['flat', -2.45, oranges],
    ['flat', -2.45, () => pinned('n44-4', 0, 1.5, 0.002, 0.15, 0xf6efe0)],
  ],
  '1-1': (p) => [
    ['side', 8.28, basket],
    ['flat', 3.55, () => pinned('n45-2', 0, 1.42, 0.002, 0.15, 0xe9e0c6, 0, -0.05)],
  ],
  '1-2': (p) => [
    ['rear', -3.3, () => scooter(0x2a7ac8, true)],
    ['rear', -3.45, () => scooter(0xc82a6a), -0.25],
    ['side', 10.3, pumpkin],
    ['side', 10.55, () => chalk(p)],
  ],
  '1-3': (p) => [
    ['side', 10.35, cart],
    ['rear', -4.55, mums],
  ],
  '2-1': (p) => [
    ['side', 9.85, canvases],
    ['rear', -3.25, brushJar],
  ],
  '2-2': (p) => [
    ['rear', -3.4, () => crate(0x7a2a2a, (w, h, d) => { for (let k = 0; k < 3; k++) box(0, 0.06 + k * 0.1, d / 2, 0.3, 0.09, 0.3, 0xf3efe6, 'white', 0.05 * k); })],
    ['flat', -1.65, clogs],
    ['flat', -1.65, () => pinned('n46-3', 0, 1.5, 0.002)],
    ['flat', 2.75, cakeBoxes],
  ],
  '2-3': (p) => [
    ['rear', -4.32, () => group(0, 0, 0.49, 0, () => plant(1.05))],
    ['rear', -3.2, () => (pole(0, 0.09, 0.14, 0.11, 0.18, 0xb5653f), pole(0, 0.24, 0.14, 0.1, 0.14, 0xb86a44), pole(0.22, 0.07, 0.12, 0.09, 0.14, 0xa85a38))],
    ['side', 9.25, () => group(0, 0, 0.24, 0, () => plant(0.5, 0x8a8f94, 0x4a7a3a, 'spider'))],
  ],
  '3-1': (p) => [
    ['side', 9.85, () => bicycle(p)],
    ['side', 8.4, () => pinned('n47-2', 0, 1.3, 0.002, 0.14)],
  ],
  '3-2': (p) => [
    ['rear', -2.7, parcels],
    ['side', 10.6, sailcloth],
  ],
  '3-3': (p) => [
    ['rear', -4.15, () => umbrellaStand(0x2a2a28, 0x1a1a1e)],
    ['side', 9.2, () => pinned('n47-4', 0, 1.4, 0.002, 0.14, 0xe8e2d0)],
    ['rear', -3.05, () => (ring(0, 0.03, 0.22, 0.18, 0.03, 0xb8a27a, pi / 2, 0), ring(0, 0.07, 0.22, 0.15, 0.03, 0xb8a27a, pi / 2, 0))],
  ],
  '4-1': (p) => [
    ['rear', -3.5, coat],
    ['side', 10.4, rags],
  ],
  '4-2': (p) => [
    ['side', 10.6, celloCase],
    ['side', 9.15, musicStand],
  ],
  '4-3': (p) => [
    ['rear', -3.6, dressForm],
    ['side', 8.4, dressBox],
  ],
  '5-1': (p) => [
    ['rear', -3.5, records],
    ['flat', -0.45, () => pinned('n49-2', 0, 1.45, 0.002, 0.16)],
  ],
  '5-2': (p) => [
    ['side', 10.45, chairs],
    ['flat', -1.25, boards],
  ],
  '5-3': (p) => [
    ['side', 10.5, carSeat],
    ['rear', -3.5, papersBundle],
    ['flat', -1.75, smallBoots],
    ['flat', -1.75, () => pinned('n49-4', 0, 1.4, 0.002, 0.13)],
  ],
  '6-1': (p) => [
    ['side', 8.4, typewriterCase],
    ['flat', -2.95, () => pinned('n50-2', 0, 1.42, 0.002)],
    ['rear', -3.0, () => (newspaper(0.5, 0.36), boots(0, 0.18, 0x1c1c1c, 0.22))],
  ],
  '6-2': (p) => [
    ['side', 10.3, chessStools],
    ['side', 9.3, () => box(0, 0.4, 0.04, 0.7, 0.8, 0.03, 0x2a3a2a, 'wood', 0, -0.05)],
  ],
  '6-3': (p) => [
    ['rear', -2.95, jugs],
    ['flat', -1.8, () => pinned('n50-4', 0, 1.5, 0.002, 0.17, 0xf4f0e6, 0, 0)],
  ],
  '7-1': (p) => [
    ['flat', 1.85, lantern],
    ['flat', 2.45, lunchPail],
  ],
  '7-2': (p) => [
    ['side', 10.55, lightStand],
    ['flat', 2.35, danceShoes],
  ],
  '7-3': (p) => [
    ['side', 10.0, lawnChairs],
    ['flat', -1.15, () => pinned('n51-4', 0, 1.45, 0.002)],
    ['flat', -1.15, () => umbrellaStand(0x5a3a22, 0x23324a, false)],
  ],
};

export function landingThings(id, j) {
  if (j < 1 || j > 3) return;
  const list = landings[id + '-' + j];
  if (!list) return;
  paperwork();
  const p = plans[id];
  for (const [where, at, build, turn = 0] of list(p)) place(p, where, at, build, turn);
}

// ---- Keys under the mats ---------------------------------------------------
// Eight households who keep a key under the mat, and why: Theo for his
// sister, Zoe for whoever brings the music, Mrs Park for the twins, Imani
// for Jules across the landing, Celeste for her dresser, Hal for his
// daughter's mother, Dee because she cannot open the door while printing,
// Asha for whoever comes to see the sky. Their doors are bolted.
const keyed = new Set(['0-2-1', '0-3-0', '1-3-0', '2-2-1', '4-3-0', '5-3-0', '6-3-0', '7-3-0']);
let firstKey = true;
export function doormat(id, j, number, record) {
  const map = 'woven' + ((id + j + number) % 8);
  if (!keyed.has(id + '-' + j + '-' + number)) {
    plane(0, 0.0006, -0.329, 0.937, 0.493, 0xc09c78, map, 0, -pi / 2);
    return;
  }
  const state = { up: false, taken: false };
  // The key, on a loop of string, flat on the boards under the mat.
  const key = { s: 0 };
  const show = (on) => {
    key.goal = on ? 1 : 0;
    key.motion.asleep = false;
  };
  key.motion = mover0(0.12, 0, -0.36, key, () => {
    ring(0.12, 0.0016, -0.36, 0.013, 0.003, brass, pi / 2, 0);
    box(0.12, 0.0016, -0.405, 0.006, 0.003, 0.064, brass);
    box(0.127, 0.0016, -0.43, 0.012, 0.003, 0.012, brass);
    ring(0.12, 0.001, -0.33, 0.03, 0.0015, 0xd8cdb4, pi / 2, 0);
  });
  // The mat lifts by its outer edge and folds back against the door.
  swing(0, 0.0006, -0.083, 1.15, {
    axis: 'x',
    title: ['Lift the mat', 'Put the mat down'],
    sound: 'cloth',
    kind: 'mat',
    time: 0.5,
    reach: 1.9,
    then(up) {
      state.up = up;
      if (!state.taken) show(up);
    },
  }, () => plane(0, 0.0006, -0.329, 0.937, 0.493, 0xc09c78, map, 0, -pi / 2));
  touch(0.12, 0.01, -0.39, 0.06, 1.9, 'Take the key', (audio, notify) => {
    state.taken = true;
    show(false);
    record?.unbolt?.();
    audio.hand('key');
    notify?.('The key to the door. It turns the bolt.', 2600);
    worked.listen('key', { id, j, number });
    if (firstKey) {
      firstKey = false;
      worked.listen?.('egg', { id: 'mat-key', name: 'Under the mat', line: 'Lifted a doormat on a landing and found the key the household leaves there.' });
    }
  }, () => state.up && !state.taken);
}
// A part that rises out of the boards or sinks back: the key is drawn
// under the floor until the mat is up.
function mover0(x, y, z, k, build) {
  k.goal = 0;
  return animateParts(
    x,
    y,
    z,
    (m) => {
      const t = performance.now() / 1000,
        dt = Math.min(0.05, Math.max(0, t - (k.last ?? t)));
      k.last = t;
      k.s = k.goal > k.s ? Math.min(1, k.s + dt / 0.3) : Math.max(0, k.s - dt / 0.3);
      m.makeTranslation(0, -0.02 * (1 - k.s), 0);
      return k.s === k.goal;
    },
    build,
  );
}
