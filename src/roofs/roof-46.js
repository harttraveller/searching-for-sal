import { feather } from '../ground/finds.js';
import { pipe } from '../assets/profiles.js';
import { stain, vessel } from '../assets/miniatures.js';
// The roof of 46 Hudson. Whose it is: Benny's loft (he works the deli
// counter downstairs) and Fern's garden. Today was a young-bird race from
// Clarks Summit: six went in the basket at the club on Tuesday, one is
// home, and the race clock sits on its crate by the trap with the sheet
// under it, waiting for the rest; Benny went down for the five o'clock
// rush. Fern raises seed in a cold frame made of an old sash. Iris has her
// easel out at the front and is painting the house across the street as
// its windows come on.
//
// At 34 cm: the mice of No. 46 keep corn under the loft floor, carried a
// kernel at a time from the feed bin. At 8 mm: lichen on the party-wall
// coping.
//
// Roof frame of 46: x across the lot (+x toward 48), z = minus the distance
// back from the street wall, y up from the membrane.
import { add, ball, box, canvas, group, line, plane, pole, ring, solid, pi } from '../render.js';
import { swing } from '../works.js';
import { write } from '../handwriting.js';
import { egg } from '../eggs/kit.js';
import { cell, deck, grit } from './kit.js';
import { coldFrame } from '../assets/roofs/roof-46/cold-frame.js';
import { raceClock } from '../assets/roofs/roof-46/race-clock.js';

const zinc = 0x9ea19c,
  pine = 0x9c7a52,
  wicker = 0xb08a52;

cell('w46race', 0.72, (c, w) => {
  c.font = 'bold 15px Georgia';
  c.fillText('WEST VILLAGE HOMING CLUB', 10, 22);
  c.font = '12px Georgia';
  c.fillText('Young bird race 9 · Clarks Summit, Pa.', 10, 40);
  c.fillText('Lib. 7:40 a.m. Thu 29 Oct · 109.2 mi', 10, 56);
  c.fillText('Loft 12 · 46 Hudson St · 6 sent', 10, 72);
  c.fillRect(10, 80, w - 20, 1);
  write(c, '0414 B.B.  —|0417 R.C.  1:58:40|0421 B.B.  —|0430 Griz.  —|0433 B.C.  —|0439 Mealy  —', 12, 104, { who: 'benny', px: 19, leading: 23, width: w - 20 });
  write(c, 'club by 9 tonight, clock sealed', 12, 248, { who: 'benny', px: 15, width: w - 20 });
});
cell('w46dial', 1, (c, w, h) => {
  c.lineWidth = 3;
  c.beginPath();
  c.arc(w / 2, h / 2, w * 0.44, 0, 2 * pi);
  c.stroke();
  c.font = 'bold 26px Georgia';
  c.textAlign = 'center';
  for (let k = 1; k <= 12; k++) {
    const a = (k / 12) * 2 * pi;
    c.fillText(String(k), w / 2 + Math.sin(a) * w * 0.34, h / 2 - Math.cos(a) * w * 0.34 + 9);
  }
  c.font = '13px Georgia';
  c.fillText('BENZING', w / 2, h * 0.66);
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(w / 2, h / 2);
  c.lineTo(w / 2 + w * 0.14, h / 2 + w * 0.06);
  c.moveTo(w / 2, h / 2);
  c.lineTo(w / 2 - w * 0.02, h / 2 - w * 0.3);
  c.stroke();
});
for (const [k, words] of [
  ['w46s1', 'Plantago major|Hudson & Grove|3 Oct'],
  ['w46s2', 'Oxalis stricta|tree pit, 51|5 Oct'],
  ['w46s3', 'Portulaca|kerb, Perry|8 Oct'],
])
  cell(k, 2.2, (c, w) => write(c, words, 8, 30, { who: 'fern', px: 22, leading: 26, tool: 'pencil', width: w - 10 }));

function feedBin() {
  // A galvanised bin beside the loft, the lid on a chain.
  const x = -3.95,
    z = -4.2;
  vessel(x, 0, z, 0.25, 0.6, zinc, 'tin', 'metal');
  for (const y of [0.12, 0.3, 0.48]) ring(x, y, z, 0.242, 0.009, 0x8b8e88, pi / 2, 0, 'metal');
  for (const side of [-1, 1]) {
    line(x + 0.293 * side, 0.5, z - 0.061, x + 0.293 * side, 0.5, z + 0.061, 0.009, zinc, 'pole', 'white', 'metal');
    for (const t of [-1, 1])
      line(
        x + 0.22 * side,
        0.5,
        z + t * 0.06,
        x + 0.294 * side,
        0.5,
        z + t * 0.06,
        0.01,
        zinc,
        'pole',
        'white',
        'metal',
      );
  }
  solid(x, 0.3, z, 0.5, 0.6, 0.5);
  // What is in it: maize and peas, a tin scoop.
  pole(x, 0.52, z, 0.235, 0.02, 0xc9a24a, 'stone');
  for (let k = 0; k < 16; k++)
    ball(
      x + 0.15 * Math.cos(k * 2.3) * ((k % 4) / 4 + 0.2),
      0.535,
      z + 0.15 * Math.sin(k * 2.3) * ((k % 4) / 4 + 0.2),
      0.018,
      0.012,
      0.014,
      k % 3 ? 0xd8b04c : 0x7e8f4a,
    );
  line(x - 0.05, 0.54, z + 0.02, x + 0.12, 0.6, z - 0.08, 0.012, 0xa9aaa4, 'pole', 'white', 'metal');
  swing(
    x - 0.25,
    0.61,
    z,
    1.9,
    { axis: 'z', title: ['Lift the lid', 'Put the lid on'], sound: 'metal', kind: 'lid', time: 0.4, reach: 1.6 },
    () => {
      pole(x, 0.615, z, 0.265, 0.03, zinc, 'white', 'metal');
      ball(x, 0.63, z, 0.42, 0.06, 0.42, 0x989b96, 'white', 'metal');
      add(
        pipe(
          'binGrip',
          [
            [-0.065, 0.642, 0],
            [-0.06, 0.695, 0],
            [0, 0.7, 0],
            [0.06, 0.695, 0],
            [0.065, 0.642, 0],
          ],
          0.009,
        ),
        x,
        0,
        z,
        1,
        1,
        1,
        0x787970,
        'white',
        0,
        0,
        0,
        'metal',
      );
    },
  );
  // A spill of corn round its foot, and the trail of it under the loft.
  for (let k = 0; k < 22; k++) {
    const t = k / 21;
    ball(
      x + 0.25 - t * 0.3 + 0.05 * Math.sin(k * 3.1),
      0.006,
      z + 0.28 + t * 0.7 + 0.04 * Math.cos(k * 2.7),
      0.014,
      0.008,
      0.01,
      0xd8b04c,
    );
  }
}

function underLoft() {
  // The mice's store, behind the loft's back leg: corn in a heap against
  // the parapet, husks, and a lost leg band.
  const x = -4.55,
    z = -2.2;
  for (let k = 0; k < 40; k++) {
    const a = k * 2.4 + 0.23 * Math.sin(k),
      r = 0.06 * Math.sqrt(k / 40);
    ball(x + r * Math.cos(a), 0.00436, z + r * Math.sin(a), 0.013, 0.009, 0.011, k % 5 ? 0xd6ac46 : 0xe8d9a8);
  }
  for (let i = 0; i < 6; i++)
    vessel(x + 0.12 + i * 0.02, 0.0001, z + 0.08 - i * 0.03, 0.006, 0.003, 0xe7d5a0, 'bowl', 'leaf', 'white', 0, i);
  // A race band, aluminium, the ring number up.
  ring(x + 0.2, 0.004, z - 0.14, 0.006, 0.0018, 0xc8cbc8, pi / 2, 0, 'metal');
  ring(x + 0.22, 0.003, z - 0.12, 0.006, 0.0016, 0x3a6fb0, pi / 2, 0.3, 'metal');
}

function basket() {
  // The club's race basket, home on the truck this morning, empty.
  const x = -3.0,
    z = -5.45;
  group(x, 0, z, 0.08, () => {
    box(0, 0.005, 0, 0.712, 0.01, 0.416, 0x79583a, 'wood');
    for (const s of [-1, 1]) {
      for (let k = -7; k <= 7; k++) box(0.05 * k, 0.12, s * 0.21, 0.011, 0.24, 0.009, 0x876240);
      for (let k = -4; k <= 4; k++) box(0.35 * s, 0.12, 0.05 * k, 0.009, 0.24, 0.011, 0x876240);
      for (const y of [0.018, 0.23]) {
        box(0, y, 0.21 * s, 0.72, 0.02, 0.023, 0x875638);
        box(0.35 * s, y, 0, 0.023, 0.02, 0.42, 0x875638);
      }
      for (let j = 0; j < 13; j++) {
        const y = 0.034 + j * 0.015,
          shift = (j % 2 ? 1 : -1) * 0.008;
        const reed = (n) =>
          pipe(
            'wovenSide' + n + '_' + (j % 2),
            Array.from({ length: n + 1 }, (_, i) => [(i - n / 2) * 0.05, 0, shift * (i % 2 ? 1 : -1)]),
            0.0068,
            n * 3,
            5,
          );
        add(reed(14), 0, y, 0.21 * s, 1, 1, 1, j % 3 ? wicker : 0xa98053);
        add(reed(8), 0.35 * s, y, 0, 1, 1, 1, wicker, 'white', 0, pi / 2);
      }
    }
    solid(0, 0.12, 0, 0.72, 0.24, 0.42);
    // Inside: a feather, the club's basketing ticket.
    feather(0.1, 0.05, 0.5, 0.011);
    let first = true;
    swing(
      0,
      0.245,
      -0.21,
      -1.6,
      {
        axis: 'x',
        title: ['Open the basket', 'Shut the basket'],
        sound: 'lid',
        kind: 'lid',
        time: 0.5,
        reach: 1.6,
        then: (open) => {
          if (open && first) {
            first = false;
            egg(
              'roof-46-basket',
              'Five to come',
              'Opened the race basket on the roof of 46 and found it empty but for a feather.',
            );
          }
        },
      },
      () => {
        box(0, 0.25, 0, 0.74, 0.02, 0.44, wicker, 'wood');
        for (let k = -4; k <= 4; k++) box(k * 0.08, 0.262, 0, 0.012, 0.006, 0.44, 0x8f6a3c);
        box(0, 0.268, 0.2, 0.14, 0.015, 0.03, 0x5a3a22, 'wood');
      },
    );
  });
}

function easel() {
  // Iris's field easel at the front, turned to the house across the street,
  // the canvas half done: its windows, one lit, the cornice in late sun.
  canvas('w46painting', 192, 240, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h * 0.3);
    g.addColorStop(0, '#9fb4c8');
    g.addColorStop(1, '#e8c79a');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#9a5a3e';
    c.fillRect(0, h * 0.22, w, h * 0.78);
    c.fillStyle = '#d9b48a';
    c.fillRect(0, h * 0.18, w, h * 0.05);
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 3; k++) {
        const lit = r === 1 && k === 2;
        c.fillStyle = lit ? '#f6c66e' : r === 0 ? '#4b5a6a' : '#38404a';
        c.fillRect(20 + k * 58, h * 0.3 + r * 62, 34, 46);
        c.fillStyle = '#e2d2b4';
        c.fillRect(17 + k * 58, h * 0.3 + r * 62 + 46, 40, 5);
      }
    // Unpainted ground at the bottom, the drawing in it.
    c.fillStyle = '#efe6d4';
    c.fillRect(0, h * 0.86, w, h * 0.14);
    c.strokeStyle = '#7a6a58';
    c.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) c.strokeRect(20 + k * 58, h * 0.88, 34, 30);
  });
  const x = -3.35,
    z = -0.55;
  group(x, 0, z, 0, () => {
    for (const [a, b] of [
      [-0.25, 0.12],
      [0.25, 0.12],
      [0, -0.38],
    ])
      line(a, 0, b, a * 0.2, 1.5, -0.02, 0.012, pine, 'pole', 'wood');
    box(0, 0.86, 0.06, 0.5, 0.025, 0.05, pine, 'wood');
    box(0, 0.88 + 0.21, 0.04, 0.3, 0.42, 0.018, 0xf3ecdc, 'linen', 0, 0.06);
    plane(0, 0.88 + 0.21, 0.051, 0.29, 0.405, 0xffffff, 'w46painting', 0, 0.06, 0, 'label');
    box(0, 1.32, 0.03, 0.06, 0.04, 0.04, pine, 'wood');
    // Her box on the deck, the palette on its lid, brushes in a can.
    group(0.15, 0, 0, 0, () => {
      box(0.35, 0.06, 0.15, 0.4, 0.12, 0.28, 0x6a4a2e, 'wood');
      box(0.35, 0.123, 0.15, 0.36, 0.006, 0.24, 0xc9b490, 'wood');
      for (const [u, v, col] of [
        [0.25, 0.1, 0x9a5a3e],
        [0.3, 0.2, 0xf6c66e],
        [0.42, 0.08, 0x4b5a6a],
        [0.45, 0.2, 0xe8c79a],
        [0.37, 0.15, 0xefe6d4],
      ])
        ball(0.35 + u - 0.35, 0.128, v + 0.05, 0.03, 0.008, 0.025, col);
      pole(0.62, 0.07, 0.05, 0.045, 0.14, 0x8c8f8a, 'white', 'metal');
      for (let k = 0; k < 4; k++)
        line(
          0.62 + 0.01 * (k - 1.5),
          0.08,
          0.05,
          0.62 + 0.03 * (k - 1.5),
          0.32,
          0.05 + 0.02 * k,
          0.004,
          0xb98a50,
          'pole',
          'wood',
        );
      solid(0.35, 0.06, 0.15, 0.4, 0.12, 0.28);
    });
  });
}

function lichen() {
  // Crusts on the party-wall coping toward 48: grey-green rosettes and the
  // orange of Xanthoria where the pigeons sit.
  let s = 4607;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let k = 0; k < 34; k++) {
    const z = -1.3 - r() * 2.4,
      x = 5 - 0.1 + r() * 0.2,
      size = 0.006 + r() * r() * 0.03,
      col = [0x9fa58c, 0x8b9478, 0xd08a2c, 0xb7b9a4, 0x6e7a5c][k % 5];
    stain(x, 0.3701, z, size, size * 0.84, col, k, 'leaf', 0.0012);
  }
}

export function roof46() {
  deck(2, () => {
    feedBin();
    underLoft();
    raceClock();
    basket();
    coldFrame();
    easel();
    lichen();
    grit(
      [
        [0.5, -3.0, 0.7, 26],
        [-1.0, -6.6, 0.6, 18],
        [3.2, -6.4, 0.5, 14],
        [4.5, -2.4, 0.4, 14],
        [-2.0, -2.8, 0.5, 14],
      ],
      4602,
    );
  });
}
