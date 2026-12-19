import * as T from 'three';
import { shapes } from '../render.js';
import { perforated } from '../assets/perforated.js';
import { loft, pipe } from '../assets/profiles.js';
// What lives along the skirting of two landings, for a visitor of 7 cm or
// 8 mm: found, not signposted. Called from landingOf in landings.js in the
// landing's group (x = u, z = -depth, y above the floor).
//
// 46, second floor: in the corner of the end wall and the yard wall a
// heating riser comes up through the boards with a gap round it the mice
// use; their run is greased dark along the foot of the wall, and a spider
// keeps her larder in the angle above it. A coat button lies where it fell.
// 50, third floor: a mouse hole gnawed through the skirting, the seeds they
// keep behind it, and a ginger ale cap that rolled under from the landing.
import { box, pole, ball, line, ring as torus, add, group, pi } from '../render.js';
import { plans } from '../geography.js';
// One thickness for every ring, so they share one shape and one batch.
const ring = (x, y, z, r, t, c, rx = 0, ry = 0) => torus(x, y, z, r, r * 0.15, c, rx, ry);

const silk = 0xf0ead8;
function web(x, y, z, r, yaw) {
  // An irregular cobweb across the corner, spokes and a sagging spiral.
  group(x, y, z, yaw, () => {
    const at = (a, s) => [Math.cos(a) * r * s, Math.sin(a) * r * s * 0.8];
    for (let k = 0; k < 7; k++) {
      const a = 0.15 + (k / 6) * (pi / 2 - 0.3);
      const [ex, ey] = at(a, 1);
      line(0, 0, 0, ex, ey, 0.002, 0.00018, silk, 'pole', 'white', 'gossamer');
    }
    for (let ring_ = 1; ring_ < 9; ring_++)
      for (let k = 0; k < 6; k++) {
        const a = 0.15 + (k / 6) * (pi / 2 - 0.3),
          b = 0.15 + ((k + 1) / 6) * (pi / 2 - 0.3),
          s = ring_ / 9;
        const [ax, ay] = at(a, s),
          [bx, by] = at(b, s);
        line(ax, ay, 0.001, bx, by - 0.002 * s, 0.001, 0.00012, silk, 'pole', 'white', 'gossamer');
      }
    // The larder: three flies wrapped and hung near the hub, one fresh.
    for (const [s, a, c] of [
      [0.25, 0.5, 0xe8e0cc],
      [0.42, 0.9, 0xd8cfb8],
      [0.6, 1.2, 0x3a3630],
    ]) {
      const [fx, fy] = at(a, s);
      ball(fx, fy, 0.002, 0.004, 0.006, 0.004, c);
    }
    // The keeper, in the angle.
    ball(r * 0.06, r * 0.06, 0.003, 0.004, 0.004, 0.005, 0x2a2018);
    ball(r * 0.06 + 0.004, r * 0.06 + 0.003, 0.003, 0.006, 0.006, 0.007, 0x3a2a1e);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * pi;
      const X = r * 0.06 + 0.006 * Math.cos(a),
        Y = r * 0.06 + 0.006 * Math.sin(a);
      line(r * 0.06, r * 0.06, 0.003, X, Y, 0.007, 0.00046, 0x211a14);
      line(
        X,
        Y,
        0.007,
        X + 0.004 * Math.cos(a + 0.26),
        Y + 0.005 * Math.sin(a - 0.15),
        0.0004,
        0.00038,
        0x241b16,
        'twig',
      );
    }
  });
}
function button(x, z, c = 0x2a2420) {
  const shape = perforated(
    'coatButton',
    0.015,
    0,
    0.002,
    [-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 0.0017, b * 0.0017, 0.00086])),
  );
  add(shape, x, 0.0003, z, 1, 1, 1, c);
  torus(x, 0.0021, z, 0.0068, 0.0006, c, pi / 2);
  add(
    pipe(
      'buttonThread',
      [
        [-0.0017, 0.0005, -0.0017],
        [-0.0017, 0.0026, -0.0017],
        [0, 0.0029, 0],
        [0.0017, 0.0025, 0.0017],
        [0.0017, 0.0004, 0.0017],
        [0.005, 0.0002, 0.002],
        [0.011, 0.0003, 0.004],
        [0.017, 0.0003, 0.003],
      ],
      0.00024,
      25,
      6,
    ),
    x,
    0,
    z,
    1,
    1,
    1,
    0xd6b18e,
  );
}
function droppings(x, z, n, along) {
  for (let k = 0; k < n; k++) {
    const t = k * 0.037 + Math.sin(k * 7.1) * 0.01;
    add(
      'ball',
      x + (along === 'x' ? t : Math.sin(2.4 * k) * 0.018),
      0.001,
      z + (along === 'z' ? t : Math.sin(k * 2) * 0.021),
      0.0025,
      0.002,
      0.0046 + 0.0012 * Math.sin(k),
      0x1c1610,
      'white',
      0,
      k * 1.84,
    );
  }
}

function at46() {
  const p = plans[2],
    side = -p.dir * 4.85;
  const cx = side + p.dir * 0.06,
    cz = -10.86;
  // The riser and the ragged hole in the boards round it.
  pole(cx, 1.4, cz, 0.024, 2.8, 0x9a8a74);
  ring(cx, 0.002, cz, 0.042, 0.012, 0x0c0a08, pi / 2, 0);
  box(cx, 0.0004, cz, 0.1, 0.0008, 0.1, 0x14100c);
  ring(cx, 0.5, cz, 0.032, 0.006, 0x7a6a54, pi / 2, 0);
  // The run, greased dark along the foot of the yard wall.
  box(cx + p.dir * 0.6, 0.012, -10.9, 1.1, 0.024, 0.002, 0x2a221a);
  box(cx + p.dir * 0.6, 0.0005, -10.885, 1.1, 0.001, 0.03, 0x2e261e);
  droppings(cx + p.dir * 0.15, -10.885, 9, 'x');
  // A crumb of bread, nibbled, near the hole.
  ball(cx + p.dir * 0.09, 0.003, cz + 0.05, 0.009, 0.006, 0.008, 0xd0a868);
  web(side + p.dir * 0.003, 0.012, -10.9, 0.13, p.dir > 0 ? 0 : pi);
  button(side + p.dir * 0.4, -8.95, 0x5a3a2a);
  // A bent hairpin by the skirting of the flats' wall.
  line(1.2, 0.0006, -8.012, 1.23, 0.0006, -8.03, 0.0005, 0x2a2a2a);
  line(1.2, 0.0006, -8.012, 1.236, 0.0006, -8.02, 0.0005, 0x2a2a2a);
  // At 8 mm: grit, a curl of fluff, a hair across the way.
  for (let k = 0; k < 14; k++) ball(cx + p.dir * (0.2 + k * 0.021), 0.0004, -10.87 + (k % 3) * 0.006, 0.0008, 0.0007, 0.0009, k % 2 ? 0x8a7a64 : 0x4a4038);
  ball(cx + p.dir * 0.32, 0.002, -10.875, 0.014, 0.004, 0.01, 0x9a9488);
  line(cx + p.dir * 0.36, 0.0003, -10.89, cx + p.dir * 0.52, 0.0003, -10.84, 0.00005, 0x2a1a12);
}
function at50() {
  const p = plans[6],
    side = -p.dir * 4.85;
  // The hole, gnawed through a broken base tile at the end wall.
  const hz = -10.75;
  group(side, 0, hz, (p.dir * pi) / 2, () => {
    const bites = [
      [-0.02, 0],
      [-0.017, 0.009],
      [-0.019, 0.014],
      [-0.017, 0.026],
      [-0.014, 0.028],
      [-0.015, 0.032],
      [-0.012, 0.037],
      [-0.005, 0.04],
      [-0.003, 0.039],
      [0.004, 0.041],
      [0.009, 0.037],
      [0.013, 0.038],
      [0.017, 0.032],
      [0.015, 0.029],
      [0.018, 0.023],
      [0.016, 0.013],
      [0.021, 0],
    ];
    if (!shapes.gnawedTile) {
      const tile = new T.Shape();
      tile.moveTo(-0.076, 0);
      for (const [x, y] of bites) tile.lineTo(x, y);
      tile.lineTo(0.076, 0);
      tile.lineTo(0.076, 0.1);
      tile.lineTo(-0.076, 0.1);
      tile.closePath();
      shapes.gnawedTile = new T.ExtrudeGeometry(tile, { depth: 0.012, bevelEnabled: false });
    }
    add('gnawedTile', 0, 0, 0, 1, 1, 1, 0x1f1e1d);
    box(0, 0.024, -0.0007, 0.05, 0.048, 0.0009, 0x0b0907);
    for (let i = 1; i < bites.length; i++) {
      const [x, y] = bites[i],
        [a, b] = bites[i - 1];
      line(a, b, 0.012, x, y, 0.012, i % 2 ? 0.0008 : 0.0013, i % 3 ? 0x79563e : 0xb89a72);
    }
    for (let k = 0; k < 8; k++)
      box(
        -0.021 + k * 0.006,
        0.0009,
        0.013 + ((k * 5) % 8) * 0.003,
        0.001 + (k % 3) * 0.001,
        0.0015,
        0.002,
        0xb89a72,
        'white',
        k * 2.33,
      );
    // Sunflower seeds on the threshold.
    for (let k = 0; k < 7; k++) {
      const x = -0.01 + k * 0.0035,
        z = 0.004 + (k % 3) * 0.004;
      add('ball', x, 0.0017, z, 0.003, 0.003, 0.007, 0x362820, 'white', 0, k * 0.91);
    }
  });
  droppings(side + p.dir * 0.05, hz + 0.05, 6, 'z');
  // The cap, crimped, the inside up, against the foot of the yard wall.
  const gx = side + p.dir * 0.55;
  ring(gx, 0.003, -10.89, 0.0145, 0.0028, 0x1f6a3a, pi / 2, 0);
  pole(gx, 0.0009, -10.89, 0.0135, 0.0012, 0xc8c2b4);
  pole(gx, 0.0017, -10.89, 0.011, 0.0004, 0xd8d2c4);
  // A sequin, and a thumbtack fallen from a notice.
  pole(side + p.dir * 1.1, 0.0003, -10.86, 0.003, 0.0004, 0x9a2a5a);
  pole(side + p.dir * 0.8, 0.0008, -10.84, 0.005, 0.0012, 0xb8a050);
  add('pole', side + p.dir * 0.8, 0.0008, -10.834, 0.0012, 0.012, 0.0012, 0x8a8a86, 'white', pi / 2);
}

export function skirting(id, j) {
  if (id === 2 && j === 1) at46();
  if (id === 6 && j === 2) at50();
}
