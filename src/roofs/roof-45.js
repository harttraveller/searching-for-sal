import { loft } from '../assets/profiles.js';
import { wateringCan, vessel } from '../assets/miniatures.js';
// The roof of 45, Tiny Town (the Ruggiero): the Parks' roof. Mrs Park on
// the fourth floor keeps her crocks here in the sun along the Charles
// Street parapet, with her peppers and a tray of them drying; Joe brings
// his chair and the radio up for the ballgame and sits facing the street;
// the twins have chalked the tar between the washing and the stair door
// (the house with the two red roofs, the F train, a hopscotch); and the
// hose on the standpipe by the door is the one that waters it all.
// Lou Byrne's mother's washing (high-life.js) is still on the line.
//
// Roof frame of 45 (see kit.js). Called from towers.js rooftopWorks(1).
import { add, ball, box, group, line, pi, pole, ring, section, solid, plane, point, capture, tintPart } from '../render.js';
import { blade } from '../vines.js';
import { touch } from '../touch.js';
import { mover, swing, worked } from '../works.js';
import { generator, every, egg, at } from '../eggs/kit.js';
import { chalk, scrawl, evening, shownWhile } from './kit-east.js';

const { sin, cos } = Math;
const deal = 0x9a7650,
  teak = 0x7d5434,
  galv = 0xa3a59f,
  crockGlaze = 0x4b2c1c,
  white = 0xe7e3d8;

// Joe's deck chair: a beech frame and a striped canvas sling, facing the
// street. It turns on its feet to the sun and back.
function deckChair(cx, cz, yaw) {
  const stripes = [0x2f5e8c, 0xe9e1cc, 0xc0392f, 0xe9e1cc, 0x2f5e8c];
  const item = swing(
    cx,
    0,
    cz,
    -2.4,
    {
      title: ['Turn the deck chair to the sun', 'Turn the deck chair to the street'],
      sound: 'stand',
      kind: 'chair',
      time: 0.9,
      reach: 1.8,
      hit: [cx, 0.5, cz, 0.62, 0.9, 0.62],
    },
    () =>
      group(cx, 0, cz, yaw, () => {
        for (const s of [-1, 1]) {
          const u = s * 0.29;
          // The long rails, front foot to the top of the back.
          line(u, 0.0, 0.36, u, 0.98, -0.44, 0.017, deal, 'pole', 'wood');
          // The rear legs, to the notch under the seat.
          line(u * 0.92, 0.0, -0.36, u * 0.92, 0.4, 0.27, 0.016, deal, 'pole', 'wood');
          // The ratchet bar that holds the back at its notch.
          line(u * 0.96, 0.12, -0.17, u * 0.96, 0.32, 0.144, 0.012, teak, 'pole', 'wood');
        }
        for (const [y, z] of [[0.98, -0.44], [0.4, 0.27], [0.02, -0.36], [0.32, 0.144]]) line(-0.29, y, z, 0.29, y, z, 0.015, deal, 'pole', 'wood');
        // The sling sags from the top bar to the front bar.
        const sag = [
          [0.97, -0.43],
          [0.78, -0.3],
          [0.56, -0.14],
          [0.42, 0.04],
          [0.38, 0.16],
          [0.4, 0.27],
        ];
        for (let k = 1; k < sag.length; k++) {
          const [y0, z0] = sag[k - 1],
            [y1, z1] = sag[k];
          const len = Math.hypot(y1 - y0, z1 - z0),
            tilt = Math.atan2(z1 - z0, y1 - y0);
          for (let j = 0; j < 5; j++)
            box(-0.22 + j * 0.11, (y0 + y1) / 2, (z0 + z1) / 2, 0.11, len + 0.001, 0.006, stripes[j], 'white', 0, tilt, 0, 'velvet');
        }
      }),
  );
  solid(cx, 0.45, cz, 0.62, 0.9, 0.62);
  return item;
}

// An upturned milk crate for a table: the radio, the lantern, a flask and
// a cup with the last of the coffee gone cold.
function crate(x, z, yaw) {
  const blue = 0x2c5c9a;
  let radioOn = false;
  const at = point(x, 0.45, z);
  group(x, 0, z, yaw, () => {
    for (const s of [-1, 1]) {
      box(s * 0.162, 0.15, 0, 0.012, 0.3, 0.33, blue);
      box(0, 0.15, s * 0.162, 0.33, 0.3, 0.012, blue);
      for (const y of [0.05, 0.12, 0.19, 0.26]) {
        box(s * 0.167, y, 0, 0.004, 0.026, 0.3, 0x24496f);
        box(0, y, s * 0.167, 0.3, 0.026, 0.004, 0x24496f);
      }
    }
    box(0, 0.302, 0, 0.336, 0.014, 0.336, blue);
    for (let k = -3; k <= 3; k++) box(k * 0.045, 0.31, 0, 0.012, 0.004, 0.31, 0x24496f);
    solid(0, 0.155, 0, 0.34, 0.31, 0.34);
    // The flask and its cup.
    pole(0.1, 0.31 + 0.13, 0.09, 0.04, 0.26, 0x2e5f4a, 'white', 'metal');
    pole(0.1, 0.31 + 0.27, 0.09, 0.043, 0.03, 0x1d1c1a);
    vessel(-0.03, 0.31, 0.12, 0.038, 0.08, 0x2e5f4a, 'mug', 'metal');
    pole(-0.03, 0.31 + 0.076, 0.12, 0.034, 0.004, 0x3a2416);
  });
  // The radio: a small grey portable with a silver grille and a tuning
  // window that lights when it plays. F plays it (the game, faintly).
  let dial;
  group(x, 0.316, z, yaw, () => {
    group(-0.06, 0, -0.06, 0.25, () => {
      box(0, 0.075, 0, 0.25, 0.15, 0.065, 0x55575a);
      box(-0.045, 0.075, 0.034, 0.14, 0.11, 0.004, 0xb8bab6, 'white', 0, 0, 0, 'metal');
      for (let k = 0; k < 9; k++) box(-0.045, 0.03 + k * 0.011, 0.0365, 0.13, 0.0035, 0.002, 0x45474a);
      dial = capture(() => box(0.072, 0.105, 0.034, 0.075, 0.03, 0.003, 0xffd79a, 'white', 0, 0, 0, 'glow'));
      pole(0.072, 0.05, 0.036, 0.016, 0.012, 0x222222);
      // Its aerial, run up and tipped back.
      line(0.105, 0.15, -0.015, 0.21, 0.66, -0.1, 0.0025, 0xc9cac6, 'pole', 'white', 'metal');
      ball(0.21, 0.661, -0.1, 0.008, 0.008, 0.008, 0xc9cac6, 'white', 'metal');
      line(-0.1, 0.15, 0, 0.06, 0.15, 0, 0.005, 0x2a2a2a);
    });
  });
  // The dial is dark until the radio is played: dimmed at the first frame.
  let dimmed = false;
  every(() => {
    if (dimmed) return;
    dimmed = true;
    for (const p of dial) tintPart(p, radioOn ? 1 : 0.2);
  });
  // Each touch sits on its own thing, turned with the crate.
  const off = (dx, dz) => [x + dx * Math.cos(yaw) + dz * Math.sin(yaw), z - dx * Math.sin(yaw) + dz * Math.cos(yaw)];
  const [rx, rz] = off(-0.06, -0.06);
  touch(
    rx,
    0.39,
    rz,
    0.08,
    1.7,
    () => (radioOn ? 'Turn the radio off' : 'Turn the radio on'),
    (audio) => {
      radioOn = !radioOn;
      for (const p of dial) tintPart(p, radioOn ? 1 : 0.2);
      audio.luca?.('radio', radioOn);
      audio.fixture('talk', radioOn, [at.x, at.y, at.z]);
      worked.listen?.('radio', { id: 'roof-45' });
    },
  );
  // The lantern: a camping lantern Joe brings up for after dark.
  const lamp = evening(() => {
    group(x, 0.316, z, yaw, () => ball(0.08, 0.1, -0.09, 0.07, 0.1, 0.07, 0xffe2a8, 'white', 'glow'));
  });
  group(x, 0.316, z, yaw, () => {
    pole(0.08, 0.025, -0.09, 0.05, 0.05, 0x3f4a3c, 'white', 'metal');
    pole(0.08, 0.16, -0.09, 0.045, 0.02, 0x3f4a3c, 'white', 'metal');
    ring(0.08, 0.2, -0.09, 0.035, 0.003, 0x2b2b2b);
  });
  const [lx, lz] = off(0.08, -0.09);
  touch(
    lx,
    0.42,
    lz,
    0.065,
    1.7,
    () => (lamp.state.on ? 'Switch off the lantern' : 'Switch on the lantern'),
    (audio) => {
      lamp.toggle();
      audio.hand('switch', lamp.state.on);
      worked.listen?.('switch', { id: 'roof-45-lantern' });
    },
  );
  return () => {
    for (const p of dial) tintPart(p, radioOn ? 1 : 0.2);
  };
}

// An onggi crock: belly, shoulder, a lid like an upturned bowl.
function crock(x, z, r, h, lidded) {
  pole(x, 0.03, z, r * 0.59, 0.06, crockGlaze, 'stone');
  const jar = loft(
    'glazedCrock',
    [
      [0, 0],
      [0, 0.61],
      [0.11, 0.75],
      [0.37, 0.96],
      [0.55, 1],
      [0.74, 0.91],
      [0.87, 0.69],
      [0.92, 0.74],
      [0.97, 0.74],
      [0.97, 0.655],
      [0.88, 0.63],
      [0.71, 0.86],
      [0.49, 0.94],
      [0.28, 0.84],
      [0.07, 0.61],
      [0.07, 0],
    ],
    36,
  );
  add(jar, x, 0.06, z, r, h, r, crockGlaze, 'stone');
  ring(x, 0.06 + h * 0.74, z, r * 0.906, 0.005, 0x8f6241, pi / 2);
  const top = 0.06 + h * 0.97;
  if (!lidded) return top;
  return top;
}
function crocks() {
  // The plank stand on bricks keeps them off the tar.
  for (const z of [-2.55, -4.55]) {
    box(4.3, 0.045, z, 0.22, 0.09, 0.11, 0x8a4a35, 'brick');
    box(4.3, 0.045, z + 0.12, 0.22, 0.09, 0.11, 0x8a4a35, 'brick');
  }
  box(4.3, 0.105, -3.5, 0.46, 0.03, 2.4, 0x6d5a44, 'wood');
  group(0, 0.12, 0, 0, () => {
    crock(4.3, -2.85, 0.27, 0.62, true);
    crock(4.3, -3.55, 0.22, 0.5, true);
    crock(4.32, -4.15, 0.17, 0.38, true);
  });
  solid(4.3, 0.4, -3.5, 0.6, 0.8, 2.4);
  // Lids on the two smaller ones.
  for (const [z, r, h] of [[-3.55, 0.22, 0.5], [-4.15, 0.17, 0.38]]) {
    const y = 0.12 + 0.06 + h * 0.97;
    add('ball', 4.3, y + 0.01, z, r * 1.62, 0.07, r * 1.62, 0x3e2417, 'stone');
    pole(4.3, y + 0.045, z, r * 0.3, 0.025, 0x3e2417, 'stone');
  }
  // The big one's lid lifts: under it the year's pepper paste, dark red,
  // smoothed flat with the back of a spoon, and a square of cloth.
  const r = 0.27,
    y = 0.12 + 0.06 + 0.62 * 0.97;
  pole(4.3, y - 0.035, -2.85, r * .67, 0.006, 0x5a1a10, 'white', 'glaze');
  add('ball', 4.3, y - 0.031, -2.85, r * 1.1, 0.012, r * 0.9, 0x6b2014, 'white', 0, 0, 0, 'glaze');
  box(4.36, y - 0.026, -2.9, 0.16, 0.002, 0.16, 0xe8e0cc, 'white', 0.3, 0, 0, 'velvet');
  mover(
    4.3,
    y + 0.01,
    -2.85,
    (m, s) => {
      m.makeRotationX(0.55 * s);
      m.setPosition(0, 0.06 * s - 0.05 * s * s, 0.33 * s);
    },
    {
      title: ['Lift the lid of the crock', 'Put the lid back on the crock'],
      sound: 'lid',
      kind: 'lid',
      time: 0.6,
      reach: 1.6,
    },
    () => {
      add('ball', 4.3, y + 0.01, -2.85, r * 1.62, 0.08, r * 1.62, 0x3e2417, 'stone');
      pole(4.3, y + 0.05, -2.85, r * 0.3, 0.03, 0x3e2417, 'stone');
    },
  );
}

// The peppers: a tray of them drying on two blocks, and three buckets of
// plants with the last fruit on, red and green.
function peppers() {
  const g = generator(4517);
  const tx = 3.15,
    tz = -5.0;
  for (const s of [-1, 1]) box(tx + s * 0.22, 0.095, tz, 0.19, 0.19, 0.39, 0x8f8b84, 'stone');
  pole(tx, 0.2, tz, 0.44, 0.022, 0xc8a46a, 'wood');
  ring(tx, 0.212, tz, 0.44, 0.012, 0xa9874f, pi / 2);
  for (let k = 0; k < 110; k++) {
    const a = g() * 2 * pi,
      d = Math.sqrt(g()) * 0.39;
    const red = [0xc8261a, 0xb01e16, 0xd83a20, 0x9a1c14, 0xbf2e1a][k % 5];
    add(
      'ball',
      tx + cos(a) * d,
      0.222 + (k % 3) * 0.006,
      tz + sin(a) * d,
      0.024,
      0.02,
      0.1 + g() * 0.03,
      red,
      'white',
      0,
      g() * pi,
      0,
      'lit',
    );
  }
  // Three blown off the tray onto the tar, and a peg from the basket.
  for (const [x, z, a] of [
    [2.62, -3.72, 0.4],
    [2.9, -3.35, 2.1],
    [2.45, -3.1, 1.2],
  ])
    add('ball', x, 0.011, z, 0.024, 0.02, 0.11, 0xb4241a, 'white', 0, a, 0, 'lit');
  box(2.75, 0.008, -3.55, 0.011, 0.014, 0.072, 0xc9a77a, 'wood', 0.7);
  solid(tx, 0.11, tz, 0.9, 0.22, 0.9);
  for (const [x, z, seed] of [
    [4.25, -5.2, 1],
    [4.25, -5.65, 2],
    [3.7, -5.75, 3],
  ]) {
    const r = generator(4600 + seed);
    vessel(x, 0, z, 0.151, 0.36, white, 'tin');
    ring(x, 0.355, z, 0.152, 0.008, 0xd8d3c6, pi / 2);
    pole(x, 0.33, z, 0.14, 0.006, 0x3a2a1c);
    for (let k = 0; k < 7; k++) {
      const a = r() * 2 * pi,
        h = 0.3 + r() * 0.25,
        X = x + cos(a) * 0.05,
        Z = z + sin(a) * 0.05,
        tx2 = X + cos(a) * 0.12,
        tz2 = Z + sin(a) * 0.12;
      line(X, 0.33, Z, tx2, 0.33 + h, tz2, 0.004, 0x4b5a26, 'twig');
      for (let j = 0; j < 4; j++)
        blade(
          X + (tx2 - X) * (0.3 + j * 0.22),
          0.33 + h * (0.3 + j * 0.22),
          Z + (tz2 - Z) * (0.3 + j * 0.22),
          0.11,
          0.05,
          a + j * 1.9,
          -0.3 + r() * 0.6,
          [0x3f6b2a, 0x56732e, 0x6d7a35, 0x7a7a3a][j],
          'lanceolate',
        );
      if (k % 2 === 0)
        add(
          'ball',
          tx2,
          0.33 + h - 0.05,
          tz2,
          0.024,
          0.08,
          0.024,
          k % 4 ? 0x5a7a2a : 0xc42a1c,
          'white',
          0.2,
          0,
          0,
          'lit',
        );
    }
  }
}

// Hopped from one to eight, a square at a time (three and four, six and
// seven, either foot): the twins' game, played through, once.
function hopscotch(cells, q) {
  let next = 1,
    inside = 0;
  every((v) => {
    if (next > 8 || v.h < 1 || Math.abs(v.feet - 13.55) > 0.3) return;
    const here = cells.find(([, [x, , z]]) => Math.abs(v.x - x) < q / 2 && Math.abs(v.z - z) < q / 2);
    const k = here ? here[0] : 0;
    if (k === inside) return;
    inside = k;
    if (!k) return;
    if (k === next || (next === 4 && k === 3) || (next === 3 && k === 4) || (next === 7 && k === 6) || (next === 6 && k === 7)) next = Math.max(next, k) + 1;
    else if (k < next && k >= next - 2) return;
    else if (k === 1) next = 2;
    else next = 1;
    if (next > 8) egg('hopscotch-45', 'One to eight', "Hopped the twins' chalk hopscotch on the roof of 45 from one to eight.");
  });
}

// The twins' chalk. Read from the stair door: the house they came from with
// its two red roofs, the F train going over, a sun, and a hopscotch.
function chalking() {
  // Page coordinates (right, up) as seen from the door, looking at the
  // street: right is -x, up is +z.
  const ox = -1.05,
    oz = -4.35;
  const P = (a, b) => [ox - a, oz + b];
  const S = (pts, c, w = 0.04) => scrawl(pts.map(([a, b]) => P(a, b)), c, w * 1.45);
  const pink = 0xf0a6b4,
    yellow = 0xf2d36a,
    red = 0xd7473a,
    blue = 0x8fc3e8,
    orange = 0xf08a32,
    whiteC = 0xf2efe6,
    green = 0x9ed28c;
  // The house: a box, a door, four windows, two red roofs.
  S([[-0.2, 0], [0.55, 0], [0.55, 0.55], [-0.2, 0.55], [-0.2, 0]], whiteC);
  S([[0.12, 0], [0.12, 0.22], [0.24, 0.22], [0.24, 0]], whiteC, 0.03);
  for (const [a, b] of [[-0.1, 0.32], [0.33, 0.32], [-0.1, 0.12], [0.36, 0.12]]) S([[a, b], [a + 0.12, b], [a + 0.12, b + 0.11], [a, b + 0.11], [a, b]], yellow, 0.025);
  S([[-0.26, 0.55], [0.0, 0.83], [0.17, 0.55]], red, 0.05);
  S([[0.17, 0.55], [0.37, 0.83], [0.61, 0.55]], red, 0.05);
  S([[-0.1, 0.62], [0.0, 0.74], [0.08, 0.62]], red, 0.06);
  S([[0.27, 0.62], [0.37, 0.74], [0.47, 0.62]], red, 0.06);
  // Steps, and the two of them on the steps: two sticks each.
  S([[0.1, -0.06], [0.26, -0.06]], whiteC, 0.025);
  // The F: a train of four cars on its trestle, the orange disc on the front.
  S([[-1.55, 1.15], [0.95, 1.15]], whiteC, 0.03);
  for (let k = 0; k < 11; k++) S([[-1.5 + k * 0.24, 1.15], [-1.5 + k * 0.24, 1.0]], whiteC, 0.02);
  for (let k = 0; k < 4; k++) {
    const a = -1.45 + k * 0.56;
    S([[a, 1.2], [a + 0.48, 1.2], [a + 0.48, 1.44], [a, 1.44], [a, 1.2]], k === 3 ? orange : blue, 0.035);
    S([[a + 0.08, 1.3], [a + 0.18, 1.3], [a + 0.18, 1.38], [a + 0.08, 1.38], [a + 0.08, 1.3]], yellow, 0.02);
  }
  {
    const cx = 1.02,
      cy = 1.32,
      ring8 = [];
    for (let k = 0; k <= 12; k++) ring8.push([cx + 0.11 * cos((k * pi) / 6), cy + 0.11 * sin((k * pi) / 6)]);
    S(ring8, orange, 0.05);
    S([[0.99, 1.24], [0.99, 1.41], [1.08, 1.41]], whiteC, 0.025);
    S([[0.99, 1.33], [1.06, 1.33]], whiteC, 0.025);
  }
  // A sun with rays.
  {
    const cx = -1.2,
      cy = 0.5,
      disc = [];
    for (let k = 0; k <= 14; k++) disc.push([cx + 0.18 * cos((k * pi) / 7), cy + 0.18 * sin((k * pi) / 7)]);
    S(disc, yellow, 0.05);
    for (let k = 0; k < 9; k++) {
      const a = (k * 2 * pi) / 9 + 0.2;
      S([[cx + 0.26 * cos(a), cy + 0.26 * sin(a)], [cx + 0.38 * cos(a), cy + 0.38 * sin(a)]], yellow, 0.035);
    }
  }
  // The hopscotch, 1 by the door and 8 toward the washing: 1, 2, 3 4, 5,
  // 6 7, 8.
  const hop = [
    [[0], 0],
    [[0], 1],
    [[-1, 1], 2],
    [[0], 3],
    [[-1, 1], 4],
    [[0], 5],
  ];
  const q = 0.34,
    hx = 1.5,
    hy = -0.85;
  const digits = {
    1: [[[0.5, 0.1], [0.5, 0.9]], [[0.3, 0.7], [0.5, 0.9]]],
    2: [[[0.25, 0.75], [0.5, 0.9], [0.75, 0.75], [0.25, 0.1], [0.78, 0.1]]],
    3: [[[0.25, 0.85], [0.75, 0.85], [0.45, 0.55], [0.75, 0.35], [0.6, 0.12], [0.25, 0.15]]],
    4: [[[0.65, 0.1], [0.65, 0.9], [0.2, 0.35], [0.8, 0.35]]],
    5: [[[0.75, 0.9], [0.3, 0.9], [0.27, 0.55], [0.7, 0.5], [0.72, 0.2], [0.27, 0.12]]],
    6: [[[0.7, 0.88], [0.3, 0.55], [0.3, 0.2], [0.65, 0.12], [0.7, 0.42], [0.32, 0.45]]],
    7: [[[0.25, 0.88], [0.78, 0.88], [0.4, 0.1]]],
    8: [[[0.5, 0.5], [0.25, 0.72], [0.5, 0.9], [0.75, 0.72], [0.5, 0.5], [0.22, 0.28], [0.5, 0.1], [0.78, 0.28], [0.5, 0.5]]],
  };
  let n = 1;
  const cells = [];
  for (const [cols, row] of hop) {
    for (const c of cols) {
      const a = hx + (c * q) / (cols.length > 1 ? 2 : 1) - q / 2 + (cols.length > 1 ? (c < 0 ? 0 : -q / 2) + q / 4 : 0),
        b = hy - (5 - row) * q;
      const a0 = cols.length > 1 ? hx + (c < 0 ? -q : 0) : hx - q / 2;
      S([[a0, b], [a0 + q, b], [a0 + q, b - q], [a0, b - q], [a0, b]], pink, 0.035);
      for (const stroke of digits[n]) S(stroke.map(([u, v]) => [a0 + q * (0.25 + u * 0.5), b - q + q * (0.2 + v * 0.6)]), whiteC, 0.025);
      cells.push([n, at(...P(a0 + q / 2, b - q / 2).flatMap((v, i) => (i ? [0, v] : [v])))]);
      n++;
      void a;
    }
  }
  hopscotch(cells, q);
  // Their names, big, by the house.
  const L = (pts) => S(pts, green, 0.04);
  L([[-0.62, -0.22], [-0.62, -0.5], [-0.46, -0.5]]);
  const O = [];
  for (let k = 0; k <= 10; k++) O.push([-0.32 + 0.09 * cos((k * pi) / 5), -0.36 + 0.14 * sin((k * pi) / 5)]);
  L(O);
  L([[-0.12, -0.22], [-0.12, -0.46], [-0.06, -0.5], [0.02, -0.5], [0.06, -0.46], [0.06, -0.22]]);
  const B = (pts) => S(pts, blue, 0.04);
  B([[-0.62, -0.62], [-0.62, -0.9], [-0.62, -0.62], [-0.5, -0.64], [-0.5, -0.74], [-0.62, -0.76], [-0.48, -0.9]]);
  const O2 = [];
  for (let k = 0; k <= 10; k++) O2.push([-0.34 + 0.08 * cos((k * pi) / 5), -0.76 + 0.14 * sin((k * pi) / 5)]);
  B(O2);
  B([[-0.18, -0.62], [-0.18, -0.9], [-0.07, -0.88], [-0.06, -0.78], [-0.18, -0.76], [-0.06, -0.72], [-0.08, -0.63], [-0.18, -0.62]]);
  B([[0.04, -0.62], [0.04, -0.9]]);
  B([[0.14, -0.9], [0.14, -0.62], [0.3, -0.9], [0.3, -0.62]]);
  // The box of chalk, its lid off, five stubs left in it and one on the tar.
  const [bx, bz] = P(0.85, -0.25);
  box(bx, 0.02, bz, 0.14, 0.04, 0.09, 0xe9c34a, 'white', 0.3);
  box(bx + 0.1, 0.006, bz - 0.1, 0.14, 0.012, 0.09, 0xe9c34a, 'white', -0.4);
  const cols = [pink, yellow, blue, green, whiteC];
  for (let k = 0; k < 5; k++) add('pole', bx - 0.045 + k * 0.022, 0.045, bz, 0.016, 0.05, 0.016, cols[k], 'white', 0, 0.3, 0.25, 'chalk');
  add('pole', bx - 0.2, 0.008, bz + 0.15, 0.018, 0.05, 0.018, red, 'white', pi / 2, 0.9, 0, 'chalk');
}

// The standpipe by the stair door and its hose bib, the hose in a coil and
// the watering can under the spout.
function standpipe() {
  const x = 2.05,
    z = -6.75;
  pole(x, 0.36, z, 0.03, 0.72, 0x6e6a60, 'white', 'metal');
  pole(x, 0.03, z, 0.06, 0.06, 0x5b5850, 'white', 'metal');
  solid(x, 0.36, z, 0.08, 0.72, 0.08);
  // The spout, toward the door.
  line(x, 0.6, z, x - 0.12, 0.6, z, 0.018, 0x9a7b3c, 'pole', 'white', 'metal');
  line(x - 0.12, 0.6, z, x - 0.14, 0.54, z, 0.016, 0x9a7b3c, 'pole', 'white', 'metal');
  pole(x, 0.69, z, 0.012, 0.06, 0x9a7b3c, 'white', 'metal');
  let on = false;
  const wheel = mover(
    x,
    0.73,
    z,
    (m, s) => m.makeRotationY(-3 * pi * s),
    {
      title: ['Turn on the hose bib', 'Turn off the hose bib'],
      sound: 'tap',
      kind: 'tap',
      time: 0.7,
      reach: 1.6,
      hit: [x, 0.7, z, 0.18, 0.12, 0.18],
      then(open, audio) {
        on = open;
        stream.asleep = false;
        const at = point(x - 0.14, 0.4, z);
        audio.fixture('tap', open, [at.x, at.y, at.z]);
      },
    },
    () => {
      ring(x, 0.73, z, 0.045, 0.008, 0xb3302a, pi / 2);
      for (const s of [-1, 1]) line(x - 0.045 * s, 0.73, z, x + 0.045 * s, 0.73, z, 0.006, 0xb3302a);
      line(x, 0.73, z - 0.045, x, 0.73, z + 0.045, 0.006, 0xb3302a);
    },
  );
  void wheel;
  // The water, while it runs, into the can.
  const stream = shownWhile(
    () => on,
    () => {
      pole(x - 0.14, 0.4, z, 0.007, 0.27, 0xcfe0e6, 'white', 'glass');
      ring(x - 0.14, 0.255, z, 0.03, 0.006, 0xdfeef2, pi / 2, 0, 'glass');
    },
  );
  // The can, galvanized, its rose off and hung on the handle.
  group(x - 0.14, 0, z, 0.6, () => {
    wateringCan(0, 0, galv);
    solid(0, 0.13, 0, 0.22, 0.26, 0.22);
  });
  // The hose, coiled on the tar.
  for (let k = 0; k < 5; k++)
    ring(
      x + 0.35,
      0.012 + k * 0.016,
      z + 0.05,
      0.2 - k * 0.012,
      0.012,
      0x2f6b3a,
      pi / 2 + (k % 2 ? 0.05 : -0.04),
      0,
      'lit',
    );
  line(x, 0.55, z, x + 0.024, 0.488, z + 0.007, 0.022, 0xad8748, 'pole', 'white', 'metal');
  line(x + 0.02, 0.498, z + 0.005, x + 0.024, 0.486, z + 0.007, 0.026, 0x92703a, 'pole', 'white', 'metal');
  line(x + 0.18, 0.08, z + 0.05, x, 0.55, z, 0.012, 0x2f6b3a);
}

export function roof45() {
  section(-1, false, 'deck', () => {
    deckChair(-1.2, -0.95, 0.18);
    crate(-0.45, -0.75, -0.3);
    crocks();
    peppers();
    chalking();
    standpipe();
  });
}
