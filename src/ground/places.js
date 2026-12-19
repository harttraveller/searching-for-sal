// Ten places on the street's ground, each one thing made for the size
// that finds it. Eight are within two metres of where the walk begins, in
// front of 44 Hudson.
//
// At 8 mm (the commons: real biology and physics only):
//   the dam: a twig across the last of the shower in the gutter, a plane
//     leaf held against it, foam on the upstream side;
//   the cistern: an upturned bottle cap in the pit at 44, full of rain,
//     a mosquito larva hanging from the surface by its breathing tube;
//   the moss: a cushion of silvery thread moss in the joint of two flags,
//     its capsules up on red setae;
//   the mica: the kerb's granite seen from on top of it, flakes of black
//     and silver mica, quartz like glass, pink feldspar;
//   the filter: a cigarette end, its paper split and its filter fibres
//     frayed, a pill bug rolled up in the mouth of it;
//   the pearl: an earring fallen by the catch basin, its pearl holding
//     the whole street in a ball.
// At 7 cm (the short lease, two works at most):
//   the mooring: a brass ring let into the kerb's face over the gutter, a
//     raft of matchsticks tied to it on a thread;
//   the pins: dressmaker's pins pushed into the joint of two kerb stones,
//     a ladder from the gutter to the pavement, and it can be climbed;
//   the tyre: the leaves and water held back by a parked car's tyre.
import { add, box, line, point, ring } from '../render.js';
import { handhold } from '../perches.js';
import { puddle } from '../october.js';
import { silver } from '../moss.js';
import { found } from '../small/kit-48-50.js';
import { variation, butt, cap, earring, groundAt } from './finds.js';

const { sin, cos, PI } = Math;
const hoop = (x, y, z, r, c, rx, ry, mode = 'metal') => ring(x, y, z, r, r * 0.13, c, rx, ry, mode);

// 1. The dam, in the gutter at 44 (8 mm): x 1.72, z 8.95.
function dam(r) {
  const y = -0.1175,
    z = 8.95;
  line(1.668, y + 0.0013, z + 0.004, 1.79, y + 0.0011, z - 0.01, 0.0013, 0x5a3e26, 'pole', 'white', 'lit');
  line(1.7, y + 0.0028, z + 0.002, 1.745, y + 0.0012, z + 0.015, 0.0008, 0x6b4a2e, 'pole', 'white', 'lit');
  // Foam caught on the upstream side, and grit banked against the twig.
  for (let i = 0; i < 70; i++) {
    const d = r(0.0004, 0.0019);
    add('ball', 1.69 + r(0, 0.06), y + 0.0006 + d * 0.4, z + 0.008 + r(0, 0.02) * r(), d, d * 0.8, d, 0xe9ece8, 'white', 0, 0, 0, 'lit');
  }
  for (let i = 0; i < 60; i++) {
    const d = r(0.0006, 0.003);
    add('ball', 1.67 + r(0, 0.11), y + d * 0.3, z - 0.004 - r(0, 0.012), d, d * 0.6, d * 0.8, [0x6e6455, 0x8a7e6a, 0x4c463e][i % 3], 'white', r(0, 3), r(0, 3), 0, 'lit');
  }
  found(1.735, y, 9.0, 0.06, 0.012, 'g3-dam', 'The dam in the gutter', 'Stood in the gutter at 44 at eight millimetres where a twig held a plane leaf against the last of the shower.');
}
// 2. The cistern: an upturned cap in the pit at 44 (8 mm).
function cistern(r) {
  const x = 0.76,
    z = 12.75,
    y = groundAt(x, z);
  // The cap itself is laid by finds(); here the water and what lives in it.
  add('pole', x, y + 0.0055, z, 0.024, 0.0002, 0.024, 0x96bbc4, 'white', 0, 0, 0, 'glass');
  // The larva: head down, breathing tube at the surface, a body of eight
  // segments, the head darker, brushes either side of the mouth.
  const tilt = 0.5;
  const at = (t) => [x + 0.002 + sin(tilt) * t * 0.0055, y + 0.0055 - cos(tilt) * t * 0.0042, z - 0.001];
  for (let k = 0; k < 9; k++) {
    const [u, v, w] = at(k / 8);
    const s = k === 8 ? 0.0011 : 0.0007 + 0.0003 * sin((k / 8) * PI);
    add('ball', u, v, w, s, s * 0.95, s * 1.1, k === 8 ? 0x3a3028 : 0x8e8470, 'white', 0, 0, 0, 'lit');
  }
  line(...at(0), x + 0.0005, y + 0.0056, z - 0.001, 0.00018, 0x5e5240, 'pole', 'white', 'lit');
  const [hx, hy, hz] = at(1.05);
  for (const s of [-1, 1])
    line(hx, hy, hz, hx + s * 0.0006, hy - 0.0005, hz + 0.0003, 0.00008, 0xb0a890, 'pole', 'white', 'lit');
  // Fallen in and sunk: a grain of pollen, a scale of bark.
  add('ball', x - 0.004, y + 0.0012, z + 0.003, 0.0009, 0.0006, 0.0009, 0xc8a84a, 'white', 0, 0, 0, 'lit');
  found(
    x,
    y,
    z,
    0.05,
    0.012,
    'g3-cistern',
    'The cistern',
    'Found a bottle cap full of rain in the pit at 44, and a mosquito larva hanging in it by its breathing tube.',
  );
}
// 3. Moss in the joint of two flags, in front of 44 (8 mm).
function mossForest(r) {
  const z = 10.505;
  for (let j = 0; j < 46; j++) {
    const x = -0.92 + r(0, 0.26),
      s = r(0.003, 0.011);
    silver(x, -0.0008, z + r(-0.006, 0.006), s, s * r(0.7, 1), s * 0.45, [0x6a8a2e, 0x7f9a3e, 0x587426, 0x95a650][j % 4]);
    if (j % 2 === 0) {
      // A seta rising out of the cushion, its capsule nodding at the top.
      const h = r(0.006, 0.014),
        lean = r(-0.3, 0.3),
        a = r(0, 2 * PI);
      const tx = x + sin(lean) * h * cos(a),
        tz = z + sin(lean) * h * sin(a);
      line(x, s * 0.4, z, tx, h, tz, 0.00011, 0x9a3a1c, 'pole', 'white', 'lit');
      add('ball', tx + 0.0004, h - 0.0003, tz, 0.0016, 0.0009, 0.0009, j % 6 ? 0x8c5a2a : 0x6a8040, 'white', 0, a, -0.6, 'lit');
      if (j % 4 === 0) add('ball', tx + 0.0009, h - 0.00055, tz, 0.0006, 0.0005, 0.0006, 0xd8d0b8, 'white', 0, a, -0.6, 'lit');
    }
  }
  found(-0.78, 0, z, 0.08, 0.012, 'g3-moss', 'Moss in the joint', 'Walked into the moss between two flags in front of 44 at eight millimetres and stood under its capsules.');
}
// 4. The mica: the top of the kerb stone in front of 44 (8 mm).
function mica(r) {
  const y = 0.0022;
  for (let i = 0; i < 160; i++) {
    const x = 1.51 + r(0, 0.14),
      z = 9.15 + r(0, 0.5),
      s = r(0.0008, 0.003),
      kind = i % 5;
    if (kind < 2)
      add('pole', x, y + 0.0002, z, s, 0.0002, s * r(0.6, 1), kind ? 0x1d1a18 : 0xdcd6c8, 'white', r(-0.3, 0.3), r(0, PI), r(-0.3, 0.3), 'metal');
    else if (kind < 4) add('pebble', x, y + s * 0.15, z, s, s * 0.4, s * 0.8, 0xd6d8d4, 'white', r(0, 3), r(0, 3), 0, 'glass');
    else add('ball', x, y + s * 0.15, z, s * 1.2, s * 0.35, s, 0xd9a48c, 'white', r(0, 3), r(0, 3), 0, 'lit');
  }
  found(1.58, 0.002, 9.4, 0.08, 0.012, 'g3-mica', 'The mica in the kerb', 'Stood on the granite kerb at 44 at eight millimetres among its flakes of mica.');
}
// 5. The filter: a cigarette end by the kerb (8 mm).
function filter(r) {
  const x = 1.3,
    z = 9.9,
    yaw = 0.4;
  butt(x, z, yaw, 0.006, 0);
  const c = cos(yaw),
    s = sin(yaw);
  // The filter's mouth, frayed: fibres standing out of its end.
  const ex = x - c * 0.0105,
    ez = z + s * 0.0105;
  for (let i = 0; i < 40; i++) {
    const a = r(0, 2 * PI),
      d = r(0, 0.0034),
      L = r(0.001, 0.005);
    const px = ex - s * d * cos(a) * 0,
      py = 0.0039 + d * sin(a),
      pz = ez + d * cos(a);
    line(px - c * 0.0004 + s * d * cos(a), py, pz, px - c * L + s * (d * cos(a) + r(-0.001, 0.001)), py + r(-0.001, 0.0006), pz + s * 0 + r(-0.001, 0.001), 0.00008, 0xe8dcc0, 'pole', 'white', 'lit');
  }
  // A pill bug rolled tight at the mouth, its plates banded.
  const bx = ex - c * 0.0034,
    bz = ez + s * 0.0012;
  add('ball', bx, 0.0021, bz, 0.0042, 0.0038, 0.0042, 0x4a4a4e, 'white', 0, yaw, 0, 'porcelain');
  for (let k = -3; k <= 3; k++) hoop(bx, 0.0021, bz, 0.00205 * Math.sqrt(1 - (k / 3.6) ** 2), 0x2a2a2c, 0, yaw + PI / 2 + k * 0.001, 'lit');
  found(x, 0, z, 0.05, 0.012, 'g3-filter', 'The filter', 'Found a pill bug rolled up in the mouth of a cigarette end by the kerb at 44, at eight millimetres.');
}
// 6. The pearl, by the catch basin at 44 (8 mm). The earring itself is
// laid with the finds; this is only where it is reported from.
function pearl() {
  found(1.79, -0.1175, 6.55, 0.05, 0.012, 'g3-pearl', 'The pearl by the basin', 'Saw the whole of Hudson Street in the pearl of an earring dropped by the catch basin at 44.');
}
// 7. The mooring, on the kerb's face at 44 (7 cm).
function mooring(r) {
  const z = 10.2;
  hoop(1.6626, -0.098, z, 0.006, 0xb58a3a, 0, PI / 2);
  add('pole', 1.6618, -0.098, z, 0.003, 0.0026, 0.003, 0xa57a2a, 'white', 0, 0, PI / 2, 'metal');
  // The raft: five matches lashed with thread, its heads at one end.
  const rx = 1.745,
    rz = 10.26;
  for (let k = 0; k < 5; k++) {
    box(rx + (k - 2) * 0.0024, -0.1155, rz, 0.0021, 0.0021, 0.043, 0xd8b07a, 'white', 0.03, 0, 0, 'lit');
    add('ball', rx + (k - 2) * 0.0024, -0.1155, rz - 0.022, 0.0034, 0.003, 0.0045, k % 2 ? 0x8a2a1c : 0x7a2418, 'white', 0, 0, 0, 'lit');
  }
  for (const t of [-0.012, 0.012]) line(rx - 0.006, -0.1143, rz + t, rx + 0.006, -0.1143, rz + t, 0.0002, 0xe8e2d4, 'pole', 'white', 'lit');
  line(1.666, -0.098, z, rx - 0.004, -0.1144, rz - 0.012, 0.00025, 0xe8e2d4, 'pole', 'white', 'lit');
  line(rx - 0.004, -0.1144, rz - 0.012, rx - 0.006, -0.1143, rz - 0.012, 0.00025, 0xe8e2d4, 'pole', 'white', 'lit');
  found(1.8, -0.1175, 10.3, 0.12, 0.071, 'g3-mooring', 'The mooring ring', 'Found a brass ring let into the kerb at 44, and a raft of matches tied to it on the gutter stream.');
}
// 8. The pins, a ladder up the kerb between two stones at 44 (7 cm).
function pins() {
  const z = 8.595,
    heads = [0xb8332a, 0xd8b23a, 0xe8e4dc, 0x3a6ab0, 0xb8332a, 0xd8b23a];
  for (let k = 0; k < 6; k++) {
    const y = -0.104 + k * 0.0205;
    for (const s of [-1, 1]) {
      for (const dx of [-0.00052, 0, 0.00052])
        ring(1.685 + dx, y + 0.00065, z + s * 0.011, 0.00062, 0.00027, 0xd8cfb4, 0, PI / 2);
      line(1.6855, y + 0.001, z + s * 0.011, 1.6865, y - 0.001, z + s * 0.008, 0.00024, 0xd8cfb4);
      line(1.6605, y, z + s * 0.011, 1.698, y + 0.001, z + s * 0.011, 0.00035, 0xb9bcbe, 'pole', 'white', 'metal');
      add(
        'ball',
        1.698,
        y + 0.001,
        z + s * 0.011,
        0.0026,
        0.0026,
        0.0026,
        heads[(k + (s > 0)) % 6],
        'white',
        0,
        0,
        0,
        'porcelain',
      );
    }
    // A rung of waxed thread between the two pins.
    line(1.685, y + 0.0011, z - 0.011, 1.685, y + 0.0011, z + 0.011, 0.0003, 0xd8cfb4, 'pole', 'white', 'lit');
  }
  handhold('pin ladder', point(1.682, -0.1175, z), point(1.682, -0.1175, z - 1), 0.05, 0.04, 0.1195);
  found(
    1.76,
    -0.1175,
    z,
    0.1,
    0.071,
    'g3-pins',
    'The pin ladder',
    'Climbed out of the gutter at 44 at seven centimetres on dressmaker’s pins pushed into the joint of the kerb.',
  );
}
// 9. Behind a parked tyre on the east side (7 cm): leaves, water and
// what they hold back.
function tyreDam(r) {
  cap(9.52, 9.02, 'capPresidente', 0x2d6a3e, 1.2, false, -0.1175);
  butt(9.36, 9.08, 2.6, 0.01, -0.119);
  found(9.45, -0.1175, 9.4, 0.25, 0.071, 'g3-tyre', 'Behind the tyre', 'Stood in the gutter at 45 at seven centimetres where a parked car’s tyre held back the leaves.');
}
// 10. The crust in front of 47, and its ants (8 mm): laid with the nests
// in ants.js; here only where it is reported from.
function crustPlace() {
  found(12.24, 0, 1.12, 0.09, 0.012, 'g3-crust', 'The crust', 'Watched a column of pavement ants working a crust of pizza dropped in front of 47, at eight millimetres.');
}
// The parts of the places big enough to be seen standing: the dam's two
// leaves (sharing the drifts' batches) and the water behind the tyre.
export function openPlaces() {
  const y = -0.1175,
    z = 8.95;
  add('mapleLeanDome', 1.725, y + 0.0016, z + 0.03, 0.055, 0.004, 0.055, 0x8c6a3e, 'maple', 0.22, 0.5, 0.08, 'petal');
  add('oakLeanDome', 1.705, y + 0.0028, z + 0.04, 0.04, 0.003, 0.04, 0x6e3a1c, 'oakLeaf', 0.35, 2.1, -0.2, 'petal');
  // Keep the water on the asphalt, below the bank of leaves.
  puddle(9.42, -0.1194, 9.1, 0.345, 0.311);
}
export function places() {
  const r = variation(88001);
  dam(r);
  cistern(r);
  mossForest(r);
  mica(r);
  filter(r);
  pearl();
  mooring(r);
  pins();
  tyreDam(r);
  crustPlace();
}
