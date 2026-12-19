import { loft } from '../assets/profiles.js';
// The counter at Tiny Town: a brass till that rings and throws its drawer,
// a bell, a lamp, and a music box whose cylinder carries the tune it plays
// in real pins against a real comb (an 8 mm visitor can stand and watch).
import { add, box, ball, pole, line, ring, group, pi } from '../render.js';
import { swing } from '../works.js';
import { paperOnWall as sign } from '../printshop.js';
import { paint, running, handle, now } from './kit.js';
import { jackInTheBox } from './floor.js';
import { till } from '../assets/toys/counter/till.js';
import { lamp } from '../assets/toys/counter/lamp.js';

const { sin, cos } = Math;

// Brahms's cradle song, as the box plays it: [midi, beats]; a 0 is a chord
// tone struck with the next note.
const B = 0.42;
export const lullaby = [
  [48, 0],
  [64, 0.5],
  [64, 0.5],
  [55, 0],
  [67, 2],
  [64, 0.5],
  [64, 0.5],
  [55, 0],
  [67, 2],
  [64, 0.5],
  [67, 0.5],
  [48, 0],
  [72, 1],
  [71, 1.5],
  [69, 0.5],
  [53, 0],
  [69, 1],
  [67, 1],
  [62, 0.5],
  [64, 0.5],
  [55, 0],
  [65, 1],
  [62, 1],
  [62, 0.5],
  [64, 0.5],
  [55, 0],
  [65, 2],
  [62, 0.5],
  [65, 0.5],
  [71, 0.5],
  [69, 0.5],
  [55, 0],
  [67, 1],
  [71, 1],
  [48, 0],
  [72, 3],
];

function musicBox() {
  const W = 0.17,
    H = 0.072,
    D = 0.115,
    wood = paint.walnut;
  // The case, open at the top under its lid.
  box(0, 0.004, 0, W, 0.008, D, wood, 'wood');
  for (const s of [-1, 1]) {
    box(s * (W / 2 - 0.004), H / 2, 0, 0.008, H, D, wood, 'wood');
    box(0, H / 2, s * (D / 2 - 0.004), W - 0.016, H, 0.008, wood, 'wood');
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) ball(s * 0.072, 0.003, t * 0.045, 0.012, 0.008, 0.012, paint.brass, 'white', 'metal');
  box(0, 0.011, 0, W - 0.018, 0.003, D - 0.018, 0x8f6a32, 'white', 0, 0, 0, 'metal');
  // The tune laid out as pins: one tooth for each pitch.
  const pitches = [...new Set(lullaby.map(([m]) => m))].sort((a, b) => a - b);
  const teeth = pitches.length,
    len = 0.078,
    r = 0.011,
    cx = -0.012,
    cy = 0.036,
    cz = -0.004;
  const pitch = (m) => cx - len / 2 + ((pitches.indexOf(m) + 0.5) * len) / teeth;
  let total = 0;
  const at = [];
  for (const [m, b] of lullaby) {
    at.push([m, total]);
    total += b;
  }
  const T = total * B;
  const cylinder = running(
    cx,
    cy,
    cz,
    (m, e) => {
      m.makeRotationX(e < T ? (-2 * pi * e) / T : 0);
      return e >= T;
    },
    () =>
      group(cx, cy, cz, 0, () => {
        add('pole', 0, 0, 0, 2 * r, len, 2 * r, paint.brass, 'white', 0, 0, pi / 2, 'metal');
        for (const s of [-1, 1]) ring(s * (len / 2 + 0.001), 0, 0, r * 0.98, 0.0014, 0x9a7a3c, 0, pi / 2, 'metal');
        for (const [m, t] of at) {
          const a = -(2 * pi * t) / total;
          const u = pitch(m) - cx;
          line(
            u,
            r * cos(a),
            r * sin(a),
            u,
            (r + 0.00155) * cos(a),
            (r + 0.00155) * sin(a),
            0.00064,
            0xeee9c9,
            'twig',
            'white',
            'metal',
          );
        }
      }),
    3,
  );
  // Arbor and bearings, then the comb lying across the top of the cylinder.
  for (const s of [-1, 1])
    box(cx + s * (len / 2 + 0.005), cy - 0.012, cz, 0.004, 0.026, 0.01, 0x8f6a32, 'white', 0, 0, 0, 'metal');
  line(cx - len / 2 - 0.007, cy, cz, cx + len / 2 + 0.012, cy, cz, 0.0018, paint.steel, 'pole', 'white', 'metal');
  box(cx, cy + r + 0.003, cz + 0.043, len + 0.006, 0.006, 0.012, paint.steel, 'white', 0, 0, 0, 'metal');
  for (const s of [-1, 1])
    pole(cx + s * 0.03, cy + r + 0.0065, cz + 0.043, 0.0024, 0.0012, paint.brass, 'white', 'metal');
  for (let k = 0; k < teeth; k++) {
    const x = cx - len / 2 + ((k + 0.5) * len) / teeth,
      long = 0.037;
    box(
      x,
      cy + r + 0.0012,
      cz + 0.037 - long / 2,
      (len / teeth) * 0.72,
      0.0011,
      long,
      0xc9cfd2,
      'white',
      0,
      0,
      0,
      'metal',
    );
    if (k < 3)
      box(
        x,
        cy + r - 0.0015,
        cz + 0.026 - long / 2,
        (len / teeth) * 0.7,
        0.003,
        0.009,
        0x6a6e70,
        'white',
        0,
        0,
        0,
        'metal',
      );
  }
  // The spring barrel and the governor that keeps time.
  add('pole', 0.058, 0.03, -0.026, 0.026, 0.022, 0.026, paint.brass, 'white', 0, 0, pi / 2, 'metal');
  ring(0.046, 0.03, -0.026, 0.014, 0.002, 0x9a7a3c, 0, pi / 2, 'metal');
  line(0.058, 0.03, -0.026, 0.058, 0.03, 0.03, 0.0012, paint.steel);
  const governor = running(
    0.058,
    0.03,
    0.032,
    (m, e) => {
      m.makeRotationZ(e < T ? e * 40 : 0);
      return e >= T;
    },
    () =>
      group(0.058, 0.03, 0.032, 0, () => {
        for (let k = 0; k < 4; k++) {
          const a = (k * pi) / 2;
          box(0.006 * cos(a), 0.006 * sin(a), 0, 0.009, 0.0012, 0.009, paint.brass, 'white', 0, 0, a, 'metal');
        }
        pole(0, 0, 0, 0.0016, 0.004, paint.steel);
      }),
    3,
  );
  for (const s of [-1, 1]) {
    line(s * 0.059, H, -D / 2, s * 0.029, H, -D / 2, 0.0023, paint.brass);
    box(s * 0.048, H - 0.006, -D / 2 - 0.001, 0.019, 0.013, 0.0018, paint.brass);
    box(cx + s * 0.034, 0.03, cz + 0.041, 0.008, 0.036, 0.008, 0x967744);
  }
  line(0.041, 0.03, -0.026, 0.065, 0.03, -0.026, 0.003, paint.steel);
  for (const x of [0.043, 0.067]) box(x, 0.021, -0.026, 0.004, 0.023, 0.011, 0x856530);
  line(0.058, 0.013, 0.028, 0.058, 0.03, 0.028, 0.004, 0x836437);
  // The winding key under the case.
  pole(0.06, -0.004, 0.03, 0.002, 0.008, paint.brass, 'white', 'metal');
  sign(
    'toyBoxTune',
    'No. 2306   •   Wiegenlied',
    0,
    0.04,
    D / 2 + 0.0006,
    0.09,
    0.016,
    '#efe2bd',
    '#3a2418',
    'Georgia',
  );
  // The lid lifts, and lifting it lets the tune go.
  swing(
    0,
    H,
    -D / 2,
    -1.85,
    {
      axis: 'x',
      title: ['Open the music box', 'Close the music box'],
      sound: 'lid',
      kind: 'music box',
      time: 0.7,
      reach: 1.6,
      then(open, audio) {
        if (!open) return;
        cylinder.start();
        governor.start();
        audio.toy?.('comb', lullaby, B);
      },
    },
    () =>
      group(0, H, -D / 2, 0, () => {
        box(0, 0.006, D / 2, W + 0.004, 0.012, D + 0.004, wood, 'wood');
        box(0, 0.0125, D / 2, W - 0.03, 0.002, D - 0.03, 0x7a4a2c, 'wood');
        for (const s of [-1, 1]) box(s * 0.04, 0.013, D / 2, 0.028, 0.0015, 0.04, paint.cream, 'white');
      }),
  );
}

function bell() {
  pole(0, 0.004, 0, 0.05, 0.008, 0x2a1d14);
  const dome = running(
    0,
    0,
    0,
    (m, e) => {
      m.makeTranslation(0, e < 0.12 ? -0.006 * sin((pi * e) / 0.12) : 0, 0);
      return e >= 0.12;
    },
    () => {
      pole(0, 0.068, 0, 0.004, 0.018, paint.steel, 'white', 'metal');
      ball(0, 0.08, 0, 0.012, 0.008, 0.012, paint.steel, 'white', 'metal');
    },
    4,
  );
  add(
    loft(
      'deskDome',
      [
        [0.011, 0.043],
        [0.011, 0.047],
        [0.014, 0.047],
        [0.016, 0.045],
        [0.025, 0.044],
        [0.036, 0.041],
        [0.046, 0.034],
        [0.055, 0.021],
        [0.059, 0.009],
        [0.059, 0.005],
        [0.055, 0.005],
        [0.051, 0.018],
        [0.044, 0.029],
        [0.035, 0.037],
        [0.024, 0.04],
        [0.011, 0.043],
      ],
      36,
    ),
    0,
    0,
    0,
    1,
    1,
    1,
    0xe3c070,
    'white',
    0,
    0,
    0,
    'metal',
  );
  pole(0, 0.034, 0, 0.008, 0.055, 0x664a27);
  ring(0, 0.059, 0, 0.007, 0.002, paint.brass, pi / 2);
  ring(0, 0.007, 0, 0.048, 0.002, paint.brass, pi / 2);
  handle(
    0,
    0.07,
    0,
    0.07,
    () => (now() - dome.t0 < 1.5 ? 'Ring it again' : 'Ring the bell'),
    (audio) => {
      dome.start();
      audio.counter(false);
    },
  );
}

// In the counter's own frame (top at y 0.825, the customer's side +z).
export function counterTop() {
  group(0.33, 0.825, -0.04, 0.38, till, 0.9);
  group(-0.27, 0.825, -0.235, 0.06, musicBox);
  // The bell stands at the customer's edge, where a hand comes to it.
  group(-0.06, 0.825, 0.2, 0, bell);
  group(-0.53, 0.825, -0.27, 0, lamp);
  group(-0.5, 0.825, 0.27, 0.2, jackInTheBox);
}
