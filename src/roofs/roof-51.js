import { cutout } from '../assets/miniatures.js';
import { vessel } from '../assets/miniatures.js';
// The roof of 51, Brass & Bell (the Auerbach). Asha Rao on the fourth
// floor keeps the weather for the block's sky-watchers: a louvred
// thermometer screen on its stand and a copper rain gauge, read at seven
// and at two, and at five when she is home, in pencil on a card clipped
// inside the screen. Dario on the third floor tries his gels on the copper
// of the turret with a theatre lamp borrowed from the Night Owl, left on
// its stand with its cable run to the stair door. The watchmaker's green
// bench cloth is out on the rack over the sparrows (high-life.js). The
// tank, the leak, the turret and the skylight are towers.js.
//
// Roof frame of 51 (see kit.js). Called from towers.js rooftopWorks(7).
import { add, box, canvas, group, line, pi, plane, pole, ring, section, solid, capture, tintPart } from '../render.js';
import { touch } from '../touch.js';
import { mover, swing, worked } from '../works.js';
import { write } from '../handwriting.js';
import { pool } from '../yards/yard-ground.js';
import { shownWhile } from './kit-east.js';
import { every } from '../eggs/kit.js';

const paint = 0xe9e6dc,
  copper = 0xb2683e;

// The observer's card: the week so far, in pencil, °F.
function card() {
  canvas('roof51card', 384, 256, (c, w, h) => {
    c.fillStyle = '#efe8d4';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#9fb3c4';
    c.lineWidth = 1;
    for (let y = 40; y < h; y += 21) {
      c.beginPath();
      c.moveTo(6, y);
      c.lineTo(w - 6, y);
      c.stroke();
    }
    c.strokeStyle = '#c98a8a';
    c.beginPath();
    c.moveTo(58, 6);
    c.lineTo(58, h - 6);
    c.stroke();
    const rows = [
      'Oct   time   dry  wet  max  min  wind   sky',
      '27    0710   48   45   61   46   NW 2   clear',
      '27    2200   52   49             calm   8/8 St',
      '28    0705   50   48   58   47   W 1    fog, lifting',
      '28    2130   51   47             W 2    clear, see 3/5',
      '29    0700   49   46   57   45   W 3    2/8 Ci',
      '29    1400   59   52   60         W 3    4/8 Cu',
      '29    1700   57',
      'gauge Mon-Thu .14 in. Emptied 0700',
    ];
    write(c, rows.join('|'), 10, 30, { who: 'asha', px: 15, tool: 'pencil', color: '#3a3a40', leading: 21 });
  });
}

// The screen: white louvred box on four legs, its door toward the stair.
function screen() {
  const x = 0.75,
    z = -0.95,
    y0 = 1.05,
    W = 0.62,
    H = 0.5,
    D = 0.42;
  for (const [dx, dz] of [
    [-0.25, -0.15],
    [0.25, -0.15],
    [-0.25, 0.15],
    [0.25, 0.15],
  ])
    box(x + dx, y0 / 2, z + dz, 0.05, y0, 0.05, paint, 'white');
  for (const y of [0.35, 0.8]) {
    box(x, y, z - 0.15, 0.55, 0.04, 0.03, paint, 'white');
    box(x, y, z + 0.15, 0.55, 0.04, 0.03, paint, 'white');
  }
  solid(x, y0 / 2, z, 0.58, y0, 0.36);
  // The box: bottom, roof with an air gap, louvred back and ends.
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      box(x + s * 0.297, y0 + 0.267, z + t * 0.196, 0.036, 0.541, 0.036, paint);
      box(x + s * 0.297, y0 + 0.553, z + t * 0.196, 0.023, 0.034 + s * 0.018, 0.023, paint);
    }
  box(x, y0, z, W, 0.025, D, paint, 'white');
  box(x, y0 + H + 0.03, z, W + 0.08, 0.025, D + 0.1, paint, 'white');
  box(x, y0 + H + 0.06, z, W + 0.06, 0.025, D + 0.08, paint, 'white', 0, 0, 0.05);
  for (let k = 0; k < 9; k++) {
    const y = y0 + 0.04 + k * 0.052;
    box(x, y, z + D / 2, W, 0.045, 0.012, paint, 'white', 0, -0.6);
    for (const s of [-1, 1]) box(x + (s * W) / 2, y, z, 0.012, 0.045, D, paint, 'white', 0, 0, s * 0.6);
  }
  solid(x, y0 + H / 2, z, W, H + 0.06, D);
  // Inside: the four thermometers on their frame, the wet bulb's wick in
  // its little bottle, and the card on a clip.
  const back = z + D / 2 - 0.03;
  box(x, y0 + 0.26, back, 0.5, 0.36, 0.01, 0xd9d4c4, 'wood');
  for (const [dx, y, len] of [
    [-0.12, 0.33, 0.26],
    [-0.04, 0.33, 0.26],
    [0.06, 0.2, 0.3],
    [0.06, 0.34, 0.3],
  ]) {
    const horizontal = y > 0.25 && dx > 0;
    if (horizontal)
      line(
        x + dx - 0.08,
        y0 + y,
        back - 0.012,
        x + dx + 0.16,
        y0 + y,
        back - 0.012,
        0.005,
        0xf2f2ee,
        'pole',
        'white',
        'glass',
      );
    else
      line(
        x + dx,
        y0 + y - len / 2,
        back - 0.012,
        x + dx,
        y0 + y + len / 2,
        back - 0.012,
        0.005,
        0xf2f2ee,
        'pole',
        'white',
        'glass',
      );
  }
  for (const dx of [-0.12, 0.06])
    add('ball', x + dx, y0 + 0.19, back - 0.012, 0.012, 0.02, 0.012, 0xb32a22, 'white', 0, 0, 0, 'glass');
  pole(x - 0.04, y0 + 0.08, back - 0.02, 0.018, 0.05, 0xdfe6e8, 'white', 'glass');
  line(x - 0.04, y0 + 0.1, back - 0.02, x - 0.04, y0 + 0.2, back - 0.012, 0.004, 0xf4f0e2);
  card();
  plane(x + 0.17, y0 + 0.15, back - 0.008, 0.15, 0.1, 0xffffff, 'roof51card', pi, 0, 0, 'paper');
  box(x + 0.17, y0 + 0.205, back - 0.01, 0.03, 0.012, 0.008, 0x6f6f6a, 'white', 0, 0, 0, 'metal');
  // The door, hinged on its west edge, louvred like the rest.
  swing(
    x - W / 2,
    y0 + H / 2,
    z - D / 2,
    1.9,
    {
      title: ['Open the thermometer screen', 'Close the thermometer screen'],
      sound: 'cupboard',
      kind: 'door',
      time: 0.5,
      reach: 1.6,
    },
    () => {
      for (let k = 0; k < 9; k++)
        box(x, y0 + 0.04 + k * 0.052, z - D / 2, W - 0.02, 0.045, 0.012, paint, 'white', 0, 0.6);
      for (const s of [-1, 1])
        box(x + s * (W / 2 - 0.02), y0 + H / 2, z - D / 2 - 0.004, 0.04, H, 0.018, paint, 'white');
      pole(x + W / 2 - 0.06, y0 + H / 2, z - D / 2 - 0.02, 0.008, 0.03, 0x8a8478, 'white', 'metal');
    },
  );
}

// The rain gauge: an eight-inch copper funnel on its can, sunk in a stand
// of bricks. Lift the funnel and the measuring tube stands inside with a
// finger of water in it.
function gauge() {
  const x = 1.95,
    z = -0.55;
  for (const [dx, dz] of [
    [-0.12, 0],
    [0.12, 0],
    [0, -0.12],
    [0, 0.12],
  ])
    box(x + dx, 0.045, z + dz, 0.2, 0.09, 0.1, 0x8a4a35, 'brick', dx ? pi / 2 : 0);
  vessel(x, 0.05, z, 0.1, 0.4, copper, 'tin', 'metal');
  solid(x, 0.2, z, 0.26, 0.4, 0.26);
  // The tube, with its water.
  pole(x, 0.3, z, 0.022, 0.32, 0xe6eef0, 'white', 'glass');
  pole(x, 0.2, z, 0.019, 0.11, 0x9fbac4, 'white', 'glass');
  mover(
    x,
    0.45,
    z,
    (m, s) => {
      m.makeRotationZ(0.35 * s);
      m.setPosition(0.28 * s, 0.16 * s - 0.24 * s * s, 0);
    },
    {
      title: ['Lift off the rain gauge funnel', 'Put back the rain gauge funnel'],
      sound: 'metal',
      kind: 'lid',
      time: 0.6,
      reach: 1.6,
    },
    () => {
      vessel(x, 0.45, z, 0.105, 0.14, copper, 'funnel', 'metal');
      ring(x, 0.59, z, 0.103, 0.006, 0xc98a5a, pi / 2, 0, 'metal');
      vessel(x, 0.448, z, 0.1, 0.139, copper, 'sleeve', 'metal');
    },
  );
}

// Dario's lamp: a six-inch fresnel on a stand with an amber frame in it,
// aimed up at the copper of the turret; the cable runs to the stair door.
function lantern() {
  const x = -0.2,
    z = -4.55,
    tx = -3.958,
    tz = -0.836;
  const yaw = Math.atan2(tx - x, tz - z),
    head = 1.55;
  pole(x, 0.03, z, 0.22, 0.03, 0x2a2a2a, 'white', 'metal');
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * pi) / 3;
    line(x, 0.6, z, x + 0.35 * Math.sin(a), 0.02, z + 0.35 * Math.cos(a), 0.012, 0x2b2b2b, 'pole', 'white', 'metal');
  }
  pole(x, head / 2, z, 0.016, head, 0x2b2b2b, 'white', 'metal');
  solid(x, 0.6, z, 0.5, 1.2, 0.5);
  let lens;
  group(x, head + 0.1, z, yaw, () => {
    group(0, 0, 0, 0, () => {
      for (const s of [-1, 1]) line(s * 0.13, -0.1, 0, s * 0.13, 0.02, 0, 0.008, 0x2b2b2b, 'pole', 'white', 'metal');
      line(-0.13, -0.1, 0, 0.13, -0.1, 0, 0.008, 0x2b2b2b, 'pole', 'white', 'metal');
      group(0, 0.02, 0, 0, () => {
        add('pole', 0, 0, 0, 0.22, 0.32, 0.22, 0x232323, 'white', pi / 2 - 0.35, 0, 0, 'metal');
        lens = capture(() =>
          add('pole', 0, 0.055, 0.162, 0.17, 0.01, 0.17, 0xffc36a, 'white', pi / 2 - 0.35, 0, 0, 'glow'),
        );
        for (const side of [-1, 1]) {
          box(side * 0.102, 0.065, 0.178, 0.018, 0.216, 0.024, 0x3a2a1a, 'white', 0, -0.35, 0, 'metal');
          box(
            0,
            0.065 + side * 0.093,
            0.178 - side * 0.034,
            0.19,
            0.016,
            0.024,
            0x3a2a1a,
            'white',
            0,
            -0.35,
            0,
            'metal',
          );
        }
        ring(0, 0.062, 0.17, 0.09, 0.009, 0x302923, -0.35, 0, 'metal');
        for (const s of [-1, 1]) box(s * 0.1, 0.12, -0.08, 0.01, 0.06, 0.12, 0x2a2a2a, 'white', 0, -0.35, 0, 'metal');
      });
    });
  });
  // The cable to the stair door.
  line(x, 0.02, z, -1.2, 0.02, -7.7, 0.009, 0x161616, 'twig');
  let on = false;
  const throwOn = shownWhile(
    () => on,
    () => {
      // The amber on the turret's copper, and spill on the tar under it.
      pool(-2.3, 0.009, -2.2, 1.6);
      group(tx, 0, tz, yaw + pi, () => {
        plane(0, 1.4, 1.42, 1.6, 1.4, 0xffb35a, 'yardPool', 0, 0, 0, 'scar');
      });
    },
  );
  const at = () => lens;
  touch(
    x,
    head + 0.1,
    z,
    0.22,
    1.8,
    () => (on ? 'Switch off the lamp' : 'Switch on the lamp'),
    (audio) => {
      on = !on;
      throwOn.asleep = false;
      for (const p of at()) tintPart(p, on ? 1 : 0.18);
      audio.hand('switch', on);
      worked.listen?.('switch', { id: 'roof-51-lamp' });
    },
  );
  // A box on the deck by it: a swatch book of gels, open, and two cut frames.
  box(x + 0.4, 0.04, z + 0.25, 0.3, 0.08, 0.22, 0x3c3c3c, 'white', 0.3, 0, 0, 'metal');
  for (const [k, c] of [
    [0, 0xe8a03a],
    [1, 0x3a7ad8],
    [2, 0xd8406a],
  ])
    box(x + 0.35 + k * 0.05, 0.085 + k * 0.003, z + 0.24, 0.12, 0.002, 0.12, c, 'white', 0.3 + k * 0.2, 0, 0, 'glass');
  return lens;
}

// The watchmaker's bench cloth, green baize, spread on the rack to air.
function cloth() {
  const x = 3.854,
    z = -2.855;
  const felt = cutout(
    'clippedCloth',
    [
      [-0.43, -0.39],
      [0.26, -0.39],
      [0.43, -0.22],
      [0.43, 0.39],
      [-0.43, 0.39],
    ],
    0.006,
  );
  const fold = cutout(
    'turnedCloth',
    [
      [0.26, -0.39],
      [0.26, -0.22],
      [0.43, -0.22],
    ],
    0.006,
  );
  add(felt, x, 0.267, z, 1, 1, 1, 0x2f5a3a, 'white', 0, 0.04, 0, 'velvet');
  add(fold, x, 0.273, z, 1, 1, 1, 0x695338, 'white', 0, 0.04, 0, 'velvet');
}

export function roof51() {
  section(1, false, 'deck', () => {
    screen();
    gauge();
    cloth();
  });
  const lens = lantern();
  // Dark until it is switched on: dimmed at the first frame the game runs.
  let dimmed = false;
  every(() => {
    if (dimmed) return;
    dimmed = true;
    for (const p of lens) tintPart(p, 0.18);
  });
}
