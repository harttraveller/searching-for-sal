// What three of the tree pits have that the others do not. The pit in
// front of 44 was planted with bulbs by the block association this month
// and fenced with a three-sided guard, open to the kerb for car doors, a
// sign wired to it in Fern Dalton's hand. The pit at 48 (bed 1)
// has a bicycle locked to its tree, its front tyre flat, a week of leaves
// round the wheel.
import { add, box, canvas, line, plane, pole, ring, solid } from '../render.js';
import { hand } from '../handwriting.js';

const { sin, cos, PI } = Math;
const iron = 0x1d1f1e;

function signArt() {
  canvas('pitSign', 300, 210, (c, w, h) => {
    c.fillStyle = '#e9dfc8';
    c.fillRect(0, 0, w, h);
    // Rain has run the marker a little at the foot.
    c.fillStyle = '#1f2a3a';
    c.textAlign = 'center';
    c.font = hand('fern', 34);
    c.fillText('Please keep dogs', w / 2, 44);
    c.fillText('out of the bed', w / 2, 82);
    c.font = hand('fern', 22);
    c.fillText('Daffodils, crocus, scilla', w / 2, 118);
    c.fillText('planted Oct. 18 by the', w / 2, 142);
    c.fillText('Hudson–Perry Block Assn.', w / 2, 166);
    c.font = hand('fern', 18);
    c.fillText('Water Tue & Sat · F. Dalton, 46', w / 2, 194);
    c.strokeStyle = '#1f2a3a55';
    c.lineWidth = 2;
    c.strokeRect(8, 8, w - 16, h - 16);
  });
}
// The guard round the pit at 44: x 0.48…1.58, z 11.51…13.19.
function guard() {
  const x0 = 0.47,
    x1 = 1.56,
    z0 = 11.5,
    z1 = 13.2,
    top = 0.43,
    // The bottom rail stands a hand above the ground, as they do to let
    // water and litter through: the two smallest visitors walk under it.
    foot = 0.1;
  const post = (x, z) => {
    pole(x, top / 2, z, 0.009, top, iron, 'white', 'metal');
    pole(x, 0.024, z, 0.014, 0.048, iron);
    pole(x, top - 0.01, z, 0.013, 0.009, 0x5f4f42);
    pole(x, 0.005, z, 0.023, 0.01, 0x453c31);
    add('ball', x, top + 0.008, z, 0.022, 0.022, 0.022, iron, 'white', 0, 0, 0, 'metal');
  };
  const run = (ax, az, bx, bz, n) => {
    line(ax, top, az, bx, top, bz, 0.007, iron, 'pole', 'white', 'metal');
    line(ax, foot, az, bx, foot, bz, 0.006, iron, 'pole', 'white', 'metal');
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        x = ax + (bx - ax) * t,
        z = az + (bz - az) * t;
      if (i < n) line(x, foot, z, x, top, z, 0.0042, iron, 'pole', 'white', 'metal');
      // The hoops on top, one between each pair of pickets.
      const u = (i - 0.5) / n;
      ring(ax + (bx - ax) * u, top, az + (bz - az) * u, 0.066, 0.0035, iron, 0, Math.atan2(bx - ax, bz - az) + PI / 2, 'metal');
    }
  };
  for (const [x, z] of [
    [x0, z0],
    [x0, z1],
    [x1, z0],
    [x1, z1],
  ])
    post(x, z);
  run(x0, z0, x0, z1, 13);
  run(x0, z0, x1, z0, 8);
  run(x0, z1, x1, z1, 8);
  // No wall goes with the guard. It is knee high and of thin rod: a grown
  // visitor steps over it, and a visitor of 7 cm or less walks under the
  // bottom rail. As three walls, and again with the rail at 5 cm, it shut
  // off the hiding place among the bulbs, a hand's width inside the run
  // at z1: the bed's own stones close the kerb side to anyone that small
  // (the game's check, 18 Dec).
  // The sign, on the side to the pavement, wired at its top corners.
  signArt();
  box(x0 - 0.008, 0.29, 12.35, 0.006, 0.17, 0.245, 0xd8ccb2);
  plane(x0 - 0.0115, 0.29, 12.35, 0.24, 0.168, 0xffffff, 'pitSign', -PI / 2, 0, 0, 'lit');
  for (const s of [-1, 1]) line(x0 - 0.012, 0.372, 12.35 + s * 0.11, x0, top - 0.01, 12.35 + s * 0.1, 0.0012, 0x8a8a86, 'pole', 'white', 'metal');
}
// A bicycle chained to the tree in bed 1 (1.06, -11.2): standing on the
// pavement beside the pit, leaning toward the trunk, the front wheel on the setts with
// its tyre gone flat and folded at the ground.
function bike() {
  const bx = 0.36,
    bz = -11.05,
    yaw = 0.06;
  const c = cos(yaw),
    s = sin(yaw);
  // Local frame: u along the bike toward the front (−z), v up, w to its
  // right (+x). Lean 0.2 rad toward −x.
  const lean = -0.13;
  const P = (u, v, w = 0) => {
    const W = w * cos(lean) - v * sin(lean),
      V = v * cos(lean) + w * sin(lean);
    return [bx + W * c - u * s, V, bz - u * c - W * s];
  };
  const frame = 0x3d5f7a,
    rubber = 0x1a1918,
    steel = 0x9a9b9c;
  const rod = (a, b, r, col = frame) => line(...a, ...b, r, col, 'pole', 'white', 'metal');
  const R = 0.335,
    rear = P(-0.5, R),
    front = P(0.52, R - 0.012),
    crank = P(-0.02, 0.29),
    seat = P(-0.17, 0.78),
    head = P(0.4, 0.8),
    headLow = P(0.43, 0.66);
  rod(crank, seat, 0.014);
  rod(seat, head, 0.013);
  rod(crank, headLow, 0.016);
  rod(head, headLow, 0.017);
  rod(head, P(0.38, 0.88), 0.014, steel);
  rod(P(-0.02, 0.29, -0.09), P(-0.02, 0.29, 0.09), 0.019, steel);
  for (const side of [-1, 1]) {
    const hub = P(-0.5, R, side * 0.04);
    rod(hub, crank, 0.008);
    rod(hub, seat, 0.008);
    rod(P(0.43, 0.66), P(0.52, R - 0.012, side * 0.04), 0.011, steel);
    rod(P(0.38, 0.88, 0.15 * side), P(0.38, 0.88, 0.25 * side), 0.018, rubber);
    const u = -0.02 + side * 0.12,
      v = 0.29 + 0.1 * side;
    rod(P(-0.02, 0.29, 0.09 * side), P(u, v, 0.09 * side), 0.013, steel);
    rod(P(u, v, 0.09 * side), P(u, v, 0.18 * side), 0.01, steel);
    box(...P(u, v, 0.145 * side), 0.085, 0.027, 0.065, rubber, 'white', yaw, 0, lean);
    rod(P(-0.5, R + 0.04 * side, 0.069), P(-0.02, 0.29 + 0.092 * side, 0.069), 0.005, rubber);
  }
  for (const [u, v, r] of [
    [-0.5, R, 0.04],
    [-0.02, 0.29, 0.092],
  ]) {
    ring(...P(u, v, 0.069), r, 0.006, steel, -lean, PI / 2 + yaw, 'metal');
    for (let i = 0; i < 5; i++)
      rod(P(u, v, 0.069), P(u + r * sin(i * PI * 0.4), v + r * cos(i * PI * 0.4), 0.069), 0.007, steel);
  }
  rod(P(0.38, 0.88), P(0.38, 0.88, 0.25), 0.011, steel);
  rod(P(0.38, 0.88), P(0.38, 0.88, -0.25), 0.011, steel);
  rod(P(-0.17, 0.78), P(-0.19, 0.86), 0.011, steel);
  add('ball', ...P(-0.2, 0.875), 0.14, 0.05, 0.24, 0x2a211c, 'white', 0, -yaw, -lean, 'lit');
  // Wheels: tyre torus, rim, a few spokes. The front tyre is flat at the
  // bottom: its torus is squashed and set low.
  const wheel = (centre, flat) => {
    const [x, y, z] = centre;
    const u = flat ? 0.52 : -0.5,
      v = flat ? R - 0.012 : R;
    rod(P(u, v, -0.07), P(u, v, 0.07), 0.016, steel);
    // Tyre and rim share the guard hoops' section of ring (one batch).
    ring(x, y, z, R - 0.012, (R - 0.012) * (0.0035 / 0.066), rubber, -lean, PI / 2 + yaw, 'metal');
    ring(x, y, z, R - 0.03, (R - 0.03) * (0.0035 / 0.066), steel, -lean, PI / 2 + yaw, 'metal');
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * 2 * PI;
      rod(P(u, v, (k % 2 ? 1 : -1) * 0.029), P(u + sin(a) * (R - 0.03), v + cos(a) * (R - 0.03)), 0.0012, steel);
    }
    if (flat) add('ball', x, 0.012, z, 0.05, 0.022, 0.16, rubber, 'white', 0, -yaw, 0, 'metal');
  };
  wheel(rear, false);
  wheel(front, true);
  // The chain lock round the seat tube and the trunk.
  for (let i = 0; i < 36; i++) {
    const a = (i * PI) / 18;
    const end = (b) => P(-0.13 - 0.07 * sin(b), 0.52 - 0.095 * sin(b) ** 2, 0.38 - 0.41 * cos(b));
    rod(end(a), end(a + PI / 18), 0.009, rubber);
    ring(
      ...P(-0.13 - 0.07 * sin(a), 0.52 - 0.095 * sin(a) ** 2, 0.38 - 0.41 * cos(a)),
      0.018,
      0.004,
      0x33302c,
      i % 2 ? 0 : PI / 2,
      yaw + a,
      'metal',
    );
  }
  solid(bx + 0.05, 0.45, bz, 0.16, 0.9, 1.7);
}
export function pits() {
  guard();
  bike();
}
// The pit in front of 50 (bed 2) was paved over with granite blocks by a
// landlord in the eighties and never taken up: only a ring of earth round
// the trunk, and weeds where the blocks have shifted. Laid after the ants'
// nests (from antSpoil), so their trail across it is left open.
export function cobbledPit(onTrail, gardenHeight) {
  const bx = 1.06,
    bz = -20.6;
  // Clear of the trunk, the web, the fern, the flowers and the mushrooms.
  const keep = [
    [0, -0.664, 0.2],
    [0.335, -0.46, 0.16],
    [-0.344, 0.458, 0.18],
    [-0.317, -0.364, 0.16],
  ];
  const tint = [0x9c958c, 0x8a8681, 0xa9a196, 0x7f7a74];
  let k = 0;
  for (let row = 0; row < 15; row++) {
    const v = -0.735 + row * 0.105;
    for (let col = 0; col < 10; col++) {
      const u = -0.47 + col * 0.104 + (row % 2) * 0.052;
      if (u > 0.48) continue;
      if (u * u + v * v * 0.78 < 0.1) continue;
      if (keep.some(([a, b, r]) => Math.hypot(u - a, v - b) < r)) continue;
      const x = bx + u,
        z = bz + v;
      if (onTrail(x, z) || onTrail(x + 0.04, z) || onTrail(x - 0.04, z)) continue;
      const g = gardenHeight(x, z) ?? 0.018;
      const h = Math.sin(k * 12.9898) * 43758.5453 % 1;
      add('sett' + (k % 3), x, g - 0.042 + 0.004 * h, z, 0.092, 0.056, 0.094, tint[k % 4], 'granite', 0.03 * h, k * 0.07, -0.025 * h);
      k++;
    }
  }
}
