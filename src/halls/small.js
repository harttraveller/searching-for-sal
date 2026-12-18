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
import { box, pole, ball, line, ring, add, group, pi } from '../render.js';
import { plans } from '../geography.js';

const silk = 0xf0ead8;
function web(x, y, z, r, yaw) {
  // An irregular cobweb across the corner, spokes and a sagging spiral.
  group(x, y, z, yaw, () => {
    const at = (a, s) => [Math.cos(a) * r * s, Math.sin(a) * r * s * 0.8];
    for (let k = 0; k < 7; k++) {
      const a = 0.15 + (k / 6) * (pi / 2 - 0.3);
      const [ex, ey] = at(a, 1);
      line(0, 0, 0, ex, ey, 0.002, 0.00018, silk, 'rod', 'white', 'gossamer');
    }
    for (let ring_ = 1; ring_ < 9; ring_++)
      for (let k = 0; k < 6; k++) {
        const a = 0.15 + (k / 6) * (pi / 2 - 0.3),
          b = 0.15 + ((k + 1) / 6) * (pi / 2 - 0.3),
          s = ring_ / 9;
        const [ax, ay] = at(a, s),
          [bx, by] = at(b, s);
        line(ax, ay, 0.001, bx, by - 0.002 * s, 0.001, 0.00012, silk, 'rod', 'white', 'gossamer');
      }
    // The larder: three flies wrapped and hung near the hub, one fresh.
    for (const [s, a, c] of [
      [0.25, 0.5, 0xe8e0cc],
      [0.42, 0.9, 0xd8cfb8],
      [0.6, 1.2, 0x3a3630],
    ]) {
      const [fx, fy] = at(a, s);
      ball(fx, fy, 0.002, 0.004, 0.006, 0.004, c, 'white', 'fur');
    }
    // The keeper, in the angle.
    ball(r * 0.06, r * 0.06, 0.003, 0.004, 0.004, 0.005, 0x2a2018, 'white', 'fur');
    ball(r * 0.06 + 0.004, r * 0.06 + 0.003, 0.003, 0.006, 0.006, 0.007, 0x3a2a1e, 'white', 'fur');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * pi;
      line(r * 0.06, r * 0.06, 0.003, r * 0.06 + Math.cos(a) * 0.009, r * 0.06 + Math.sin(a) * 0.009, 0.004, 0.0004, 0x1e1812, 'rod');
    }
  });
}
function button(x, z, c = 0x2a2420) {
  pole(x, 0.0015, z, 0.0075, 0.003, c, 'white', 'alloy');
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    pole(x + a * 0.0017, 0.0031, z + b * 0.0017, 0.0007, 0.0004, 0x0e0c0a);
  // A tail of the thread it was sewn on with.
  line(x + 0.0017, 0.003, z, x + 0.012, 0.0006, z + 0.006, 0.00025, 0x3a3a5a, 'rod');
}
function droppings(x, z, n, along) {
  for (let k = 0; k < n; k++) {
    const t = k * 0.037 + Math.sin(k * 7.1) * 0.01;
    ball(x + (along === 'x' ? t : Math.sin(k) * 0.004), 0.0012, z + (along === 'z' ? t : Math.sin(k) * 0.004), 0.0025, 0.002, 0.005, 0x1c1610, 'white', 'fur');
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
  ball(cx + p.dir * 0.09, 0.003, cz + 0.05, 0.009, 0.006, 0.008, 0xd0a868, 'white', 'fur');
  web(side + p.dir * 0.003, 0.012, -10.9, 0.13, p.dir > 0 ? 0 : pi);
  button(side + p.dir * 0.4, -8.95, 0x5a3a2a);
  // A bent hairpin by the skirting of the flats' wall.
  line(1.2, 0.0006, -8.012, 1.23, 0.0006, -8.03, 0.0005, 0x2a2a2a, 'rod', 'white', 'alloy');
  line(1.2, 0.0006, -8.012, 1.236, 0.0006, -8.02, 0.0005, 0x2a2a2a, 'rod', 'white', 'alloy');
  // At 8 mm: grit, a curl of fluff, a hair across the way.
  for (let k = 0; k < 14; k++) ball(cx + p.dir * (0.2 + k * 0.021), 0.0004, -10.87 + (k % 3) * 0.006, 0.0008, 0.0007, 0.0009, k % 2 ? 0x8a7a64 : 0x4a4038, 'white', 'fur');
  ball(cx + p.dir * 0.32, 0.002, -10.875, 0.014, 0.004, 0.01, 0x9a9488, 'white', 'fur');
  line(cx + p.dir * 0.36, 0.0003, -10.89, cx + p.dir * 0.52, 0.0003, -10.84, 0.00005, 0x2a1a12, 'rod');
}
function at50() {
  const p = plans[6],
    side = -p.dir * 4.85;
  // The hole, gnawed through the matchboard skirting at the end wall.
  const hz = -10.75;
  group(side, 0, hz, (p.dir * pi) / 2, () => {
    box(0, 0.016, 0.002, 0.03, 0.032, 0.006, 0x0b0907);
    ring(0, 0.03, 0.003, 0.016, 0.003, 0x6a5440, 0, 0);
    for (let k = 0; k < 5; k++) box(-0.02 + k * 0.01, 0.002 + (k % 2) * 0.001, 0.012 + k * 0.003, 0.004, 0.002, 0.003, 0xb89a72);
    // Behind it, kept: sunflower seeds and the corner of a cracker.
    for (let k = 0; k < 7; k++) ball(-0.008 + (k % 3) * 0.007, 0.003, -0.008 - Math.floor(k / 3) * 0.006, 0.004, 0.002, 0.008, k % 2 ? 0x2a2622 : 0x3a3530, 'white', 'petal');
  });
  droppings(side + p.dir * 0.05, hz + 0.05, 6, 'z');
  // The cap, crimped, the inside up, against the foot of the yard wall.
  const gx = side + p.dir * 0.55;
  ring(gx, 0.003, -10.89, 0.0145, 0.0028, 0x1f6a3a, pi / 2, 0, 'alloy');
  pole(gx, 0.0009, -10.89, 0.0135, 0.0012, 0xc8c2b4, 'white', 'alloy');
  pole(gx, 0.0017, -10.89, 0.011, 0.0004, 0xd8d2c4);
  // A sequin, and a thumbtack fallen from a notice.
  pole(side + p.dir * 1.1, 0.0003, -10.86, 0.003, 0.0004, 0x9a2a5a, 'white', 'alloy');
  pole(side + p.dir * 0.8, 0.0008, -10.84, 0.005, 0.0012, 0xb8a050, 'white', 'alloy');
  add('pole', side + p.dir * 0.8, 0.0008, -10.834, 0.0012, 0.012, 0.0012, 0x8a8a86, 'white', pi / 2, 0, 0, 'alloy');
}

export function skirting(id, j) {
  if (id === 2 && j === 1) at46();
  if (id === 6 && j === 2) at50();
}
