// The back yard of 45 Hudson, in the yard frame of yards.js (see
// agents/claude/lore/yards-plan.md). Called once, inside the yard's section.
//
// The toy shop's yard is the twins' yard. Robin and Lou Park have built a
// rocket on a pallet and a grandstand of peg people along the fence to
// watch it go up on Saturday. Lou Byrne strung the bulbs. The old cast
// gnome in the north corner was here before any of them; the twins gave
// him new eyes from the shop's jar of cat's-eye marbles.
import * as T from 'three';
import { hourUniforms } from '../weather.js';
const { yardLit } = hourUniforms;
import { add, box, ball, pole, plane, line, ring, group, solid, pi, eye, point, animateParts, capture, tintPart, canvas } from '../render.js';
import { blade, creeper, fern } from '../vines.js';
import { variation } from '../street-trees.js';
import { touch } from '../touch.js';
import { swing, worked } from '../works.js';
import { write } from '../handwriting.js';
import { pool, gravel, steppers, bed, bricks, mossJoints, drift, puddle, spin, hinge } from './yard-ground.js';

const { sin, cos, PI } = Math;
const clay = [0xb4643f, 0xa65a3a, 0xc27a52, 0x9c5236, 0x8d6a55, 0xbb8466],
  leafy = [0x4f7a35, 0x2f5b33, 0x6a8a3a, 0x3e6b2c, 0x7b8c45],
  oak = 0x9b7a55,
  concrete = 0x8f8a80;

// A clay pot, its soil, and what grows in it. Kinds: 'geranium', 'mum',
// 'herb', 'succulent', 'trail', 'bare'. No solid: the staging carries one.
function pot(x, y, z, r, kind, seed, tint = clay[seed % clay.length]) {
  const g = variation(seed),
    h = r * 1.5;
  add('cap', x, y + h / 2, z, 2 * r, h, 2 * r, tint, 'stone', pi);
  pole(x, y + h * 0.93, z, 2.08 * r, h * 0.14, tint, 'stone');
  pole(x, y + h * 0.97, z, 1.8 * r, 0.006, 0x3b2c20, 'stone');
  const top = y + h;
  if (kind === 'bare') return top;
  if (kind === 'succulent') {
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4,
        q = 0.3 + (k / 14) * 0.7;
      blade(x + cos(a) * r * 0.1, top, z + sin(a) * r * 0.1, r * 0.75 * q, r * 0.35 * q, a, -0.9 + q * 0.7, k % 3 ? 0x7d9c86 : 0x9aa98b, 'lanceolate');
    }
    return top;
  }
  const n = kind === 'herb' ? 22 : kind === 'trail' ? 9 : 12;
  for (let k = 0; k < n; k++) {
    const a = g(0, 2 * PI),
      len = (kind === 'herb' ? 1.5 : 2.2) * r * g(0.6, 1.2),
      X = x + cos(a) * r * g(0.2, 0.9),
      Z = z + sin(a) * r * g(0.2, 0.9);
    if (kind === 'trail') {
      // Ivy over the lip and down the side of the pot.
      let px = x + cos(a) * r * 0.5,
        pz = z + sin(a) * r * 0.5,
        py = top;
      for (let j = 0; j < 6; j++) {
        const nx = x + cos(a) * r * (1.05 + j * 0.05),
          nz = z + sin(a) * r * (1.05 + j * 0.05),
          ny = top - j * r * 0.45;
        line(px, py, pz, nx, ny, nz, 0.003, 0x4a3a26, 'twig');
        blade(nx, ny, nz, r * 0.55, r * 0.55, a + g(-0.5, 0.5), g(-0.6, 0.3), leafy[(k + j) % 5]);
        px = nx;
        py = ny;
        pz = nz;
      }
      continue;
    }
    const tip = top + len * g(0.5, 1);
    line(X, top, Z, X + cos(a) * len * 0.3, tip, Z + sin(a) * len * 0.3, 0.004, 0x4b5a22, 'twig');
    const lx = X + cos(a) * len * 0.3,
      lz = Z + sin(a) * len * 0.3;
    if (kind === 'herb') blade(lx, tip, lz, len * 0.5, len * 0.12, a, g(-0.4, 0.5), leafy[k % 5], 'lanceolate');
    else {
      for (let j = 0; j < 3; j++)
        blade(X + cos(a) * len * 0.12 * j, top + (tip - top) * j * 0.3, Z + sin(a) * len * 0.12 * j, r * 0.9, r * 0.9, a + j * 2.1, g(-0.3, 0.4), leafy[(k + j) % 5]);
      if (k % 2 === 0) {
        // Flower heads: geranium scarlet, chrysanthemum rust and gold.
        const col = kind === 'geranium' ? [0xd0281e, 0xc22a2a, 0xe0463a][k % 3] : [0xc4692a, 0xd9a334, 0x9a3b22][k % 3];
        for (let j = 0; j < (kind === 'mum' ? 1 : 5); j++)
          ball(lx + g(-0.02, 0.02), tip + 0.01 + g(0, 0.015), lz + g(-0.02, 0.02), r * (kind === 'mum' ? 0.5 : 0.22), r * (kind === 'mum' ? 0.3 : 0.2), r * (kind === 'mum' ? 0.5 : 0.22), col, 'white', 'petal');
      }
    }
  }
  return top;
}

// A string of bulbs on a sagging wire from a to b.
function bulbs(a, b, n, sag) {
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  for (let j = 0; j < 20; j++) line(...at(j / 20), ...at((j + 1) / 20), 0.005, 0x23211f, 'twig');
  const lit = [];
  for (let j = 1; j < n; j++) {
    const [x, y, z] = at(j / n);
    pole(x, y - 0.03, z, 0.02, 0.03, 0x2b2926, 'white');
    // One bulb has gone, as one always has.
    if (j === 5) ball(x, y - 0.07, z, 0.045, 0.06, 0.045, 0x8a8478, 'white', 'glass');
    else lit.push(...capture(() => ball(x, y - 0.07, z, 0.045, 0.06, 0.045, 0xffc677, 'white', 'glow')));
  }
  return lit;
}

// The old cast-stone gnome in the north corner. The paint is mostly gone,
// the nose is chipped, the hat is green with moss. His own glass eyes were
// lost long ago; the marbles in their place turn to whoever is in the yard.
function gnome() {
  const coat = 0x8d6658,
    stone = 0x9d968a;
  group(-4.3, 0, -17.33, 0.95, () => {
    add('pole', 0, 0.03, 0, 0.25, 0.06, 0.23, stone, 'stone');
    solid(0, 0.27, 0, 0.26, 0.54, 0.26);
    for (const s of [-1, 1]) ball(s * 0.05, 0.08, 0.04, 0.075, 0.05, 0.11, 0x6f5b4e, 'stone');
    add('cap', 0, 0.2, 0, 0.24, 0.24, 0.22, coat, 'stone');
    pole(0, 0.155, 0, 0.215, 0.025, 0x5a4a3e, 'stone');
    box(0, 0.155, 0.103, 0.035, 0.03, 0.01, 0xa29469, 'stone');
    // Arms folded over the belly round a clay pipe.
    for (const s of [-1, 1]) {
      add('ball', s * 0.095, 0.25, 0.03, 0.06, 0.13, 0.07, coat, 'stone', 0.4, 0, s * 0.35);
      ball(s * 0.04, 0.215, 0.085, 0.05, 0.04, 0.045, 0xa8907e, 'stone');
    }
    line(0.01, 0.225, 0.1, 0.07, 0.29, 0.13, 0.009, 0xd8cfc0, 'twig');
    add('cap', 0.072, 0.3, 0.132, 0.022, 0.025, 0.022, 0xd8cfc0, 'stone');
    // Beard, face, nose.
    add('cap', 0, 0.3, 0.045, 0.15, 0.13, 0.1, 0xc9c1b2, 'stone', pi);
    ball(0, 0.375, 0.01, 0.13, 0.12, 0.12, 0xb39b8c, 'stone');
    ball(0, 0.36, 0.072, 0.04, 0.035, 0.036, 0xa98a7a, 'stone');
    box(0.011, 0.364, 0.088, 0.016, 0.014, 0.008, 0xd5cec2, 'stone', 0.3);
    for (const s of [-1, 1]) {
      ball(s * 0.03, 0.393, 0.052, 0.034, 0.024, 0.02, 0x4f4339, 'stone');
      ball(s * 0.03, 0.405, 0.062, 0.03, 0.009, 0.012, 0x8b7b6e, 'stone');
    }
    // The hat, bent at the tip, with the moss on its north side.
    const hat = [
      [0, 0.435, 0, 0.15, 0.08],
      [0, 0.5, -0.008, 0.115, 0.07],
      [0.004, 0.56, -0.02, 0.08, 0.06],
      [0.012, 0.61, -0.034, 0.05, 0.05],
      [0.025, 0.645, -0.055, 0.03, 0.04],
    ];
    for (const [x, y, z, w, h] of hat) add('cap', x, y, z, w, h, w, 0x7d6a5d, 'stone', 0.25);
    const g = variation(45017);
    for (let k = 0; k < 26; k++) {
      const a = g(0.6, 2.6),
        t = g(0, 0.8),
        [x, y, z, w] = hat[Math.floor(t * 4)];
      ball(x + cos(a) * w * 0.45, y + g(-0.02, 0.02), z - sin(a) * w * 0.45, 0.018, 0.012, 0.018, k % 3 ? 0x5d7a2e : 0x7f9a3c, 'white', 'bryum');
    }
    for (let k = 0; k < 9; k++) ball(g(-0.1, 0.1), 0.065, g(-0.11, -0.04), 0.03, 0.012, 0.03, 0x587a2c, 'white', 'bryum');
    // A maker's mark on the back of the plinth, nearly worn away.
    plane(0, 0.032, -0.118, 0.1, 0.02, 0xb7b0a4, 'y45mark', pi, 0, 0, 'sign');
    // The eyes. Each marble turns in its socket toward the visitor's eye,
    // a little behind them, as a stone thing would.
    let seen = null;
    for (const s of [-1, 1]) {
      const at = [s * 0.03, 0.393, 0.058],
        held = new T.Quaternion(),
        want = new T.Quaternion(),
        look = new T.Vector3(),
        ahead = new T.Vector3(0, 0, 1);
      let last = 0;
      const mech = spin(
        ...at,
        (m) => {
          const now = performance.now() / 1000,
            dt = Math.min(0.25, now - last);
          last = now;
          look.copy(eye.position).applyMatrix4(mech.inverse);
          const d = look.length();
          look.normalize();
          // Past a quarter turn to either side, the marble rolls no further.
          if (look.z < 0.25) {
            look.z = 0.25;
            look.normalize();
          }
          want.setFromUnitVectors(ahead, look);
          held.slerp(want, 1 - Math.exp(-dt * 2.2));
          m.makeRotationFromQuaternion(held);
          if (s > 0 && d < 9) {
            // Somebody who has walked right across his corner of the yard
            // while he watched has been watched.
            const bearing = Math.atan2(look.x, look.z);
            seen ??= { low: bearing, high: bearing, told: false };
            seen.low = Math.min(seen.low, bearing);
            seen.high = Math.max(seen.high, bearing);
            if (!seen.told && seen.high - seen.low > 1.9) {
              seen.told = true;
              worked.listen?.('egg', {
                id: 'gnome-45',
                name: 'Followed',
                line: 'You crossed the yard behind 45 and the old gnome in the corner watched you all the way.',
              });
            }
          }
        },
        () => {
          ball(0, 0, 0, 0.026, 0.026, 0.026, 0xdfe8e4, 'white', 'porcelain');
          // The cat's-eye vane, amber and blue.
          ball(0, 0, 0.0105, 0.012, 0.012, 0.008, 0x23324a, 'white', 'porcelain');
          ball(0, 0, 0.0128, 0.006, 0.006, 0.003, 0xd99a2c, 'white', 'porcelain');
        },
        14,
      );
    }
  });
}

// The grandstand: a plank on bricks along the north fence, and on it the
// crowd for Saturday's launch, all facing the rocket. Peg people, spool
// people, a cork policeman, two acorns in paper hats.
function grandstand() {
  const g = variation(45233);
  group(-4.66, 0, -13.6, 0, () => {
    for (const z of [-1.35, 0, 1.35]) {
      box(0, 0.105, z, 0.23, 0.21, 0.11, 0xa2503a, 'brick');
      box(0, 0.315, z, 0.23, 0.21, 0.11, 0x9a4936, 'brick');
    }
    box(0, 0.44, 0, 0.26, 0.035, 3.05, 0x8a7a66, 'wood');
    box(0.11, 0.26, 0, 0.03, 0.025, 3.0, 0x7b6c59, 'wood');
    solid(0, 0.23, 0, 0.27, 0.46, 3.05);
    const clothes = [0xc8352a, 0x2f5c9e, 0xe0b23a, 0x3f8a4d, 0xe2e0d8, 0x7c3d8a, 0xe57b2e, 0x2b2b2b];
    for (let k = 0; k < 34; k++) {
      const row = k % 2,
        x = row ? -0.06 : 0.06,
        z = -1.42 + (k * 2.84) / 33 + g(-0.015, 0.015),
        y = 0.4575 + (row ? 0.0 : 0),
        kind = k % 7 === 3 ? 'spool' : k % 11 === 6 ? 'cork' : 'peg',
        col = clothes[Math.floor(g(0, 8))];
      group(x, y, z, pi / 2 + g(-0.3, 0.3), () => {
        if (kind === 'peg') {
          // An old dolly peg with a head, a painted coat and a scrap of a skirt.
          for (const s of [-1, 1]) box(s * 0.005, 0.025, 0, 0.006, 0.05, 0.011, 0xd8b88a, 'wood', 0, 0, s * 0.05);
          box(0, 0.06, 0, 0.017, 0.022, 0.012, col, 'white');
          ball(0, 0.083, 0, 0.019, 0.02, 0.019, 0xdcb98f, 'wood');
          ball(0, 0.087, 0.0085, 0.003, 0.003, 0.002, 0x1d1712, 'white');
          if (k % 3 === 0) add('cap', 0, 0.1, 0, 0.012, 0.022, 0.012, clothes[(k + 3) % 8], 'white');
          if (k % 4 === 1) add('cap', 0, 0.035, 0, 0.03, 0.03, 0.022, col, 'linen');
        } else if (kind === 'spool') {
          pole(0, 0.017, 0, 0.032, 0.034, 0xc7a676, 'wood');
          pole(0, 0.017, 0, 0.027, 0.026, col, 'white');
          ball(0, 0.047, 0, 0.026, 0.026, 0.026, 0xd9b48a, 'wood');
          for (const s of [-1, 1]) line(s * 0.016, 0.026, 0, s * 0.03, 0.05, 0.004, 0.0025, 0x6b6056, 'twig');
        } else {
          pole(0, 0.022, 0, 0.022, 0.044, 0xc4a271, 'wood');
          pole(0, 0.05, 0, 0.026, 0.008, 0x1d2b4f, 'white');
          box(0, 0.026, 0.011, 0.004, 0.004, 0.002, 0xe3b068, 'white');
        }
      });
    }
    // Two acorns in paper hats and a tin robot at the far end, for scale.
    group(0.02, 0.4575, 1.45, pi / 2, () => {
      box(0, 0.05, 0, 0.06, 0.07, 0.045, 0xa6aaa8, 'white', 0, 0, 0, 'metal');
      box(0, 0.105, 0, 0.045, 0.04, 0.04, 0xb8bcba, 'white', 0, 0, 0, 'metal');
      for (const s of [-1, 1]) {
        ball(s * 0.011, 0.108, 0.021, 0.008, 0.008, 0.004, 0xd23c2a, 'white');
        box(s * 0.04, 0.055, 0, 0.012, 0.05, 0.015, 0x8d918f, 'white', 0, 0, 0, 'metal');
        box(s * 0.014, 0.01, 0, 0.018, 0.02, 0.03, 0x6b6e6c, 'white');
      }
      line(0, 0.125, 0, 0.0, 0.16, 0, 0.003, 0x333333, 'twig');
      ball(0, 0.162, 0, 0.008, 0.008, 0.008, 0xd23c2a, 'white');
    });
    for (const z of [-1.5, -1.43]) {
      ball(0.04, 0.475, z, 0.022, 0.03, 0.022, 0x9b6a35, 'wood');
      add('cap', 0.04, 0.497, z, 0.024, 0.012, 0.024, 0x6a4a2a, 'wood');
      add('cap', 0.04, 0.515, z, 0.008, 0.025, 0.008, 0xf1e5c8, 'white');
    }
    // The card the twins stood at the end of the stand.
    group(0.06, 0.4575, -1.52, pi / 2, () => {
      plane(0, 0.055, 0, 0.14, 0.09, 0xf4ecd6, 'y45stand', 0, -0.12, 0, 'sign');
      box(0, 0.025, -0.012, 0.01, 0.05, 0.01, 0x9b7a55, 'wood');
    });
  });
  // Under the stand: a cast-iron terrier that once held the shop door, and
  // a concrete frog with lichen on its back.
  group(-4.62, 0, -14.75, pi / 2, () => {
    box(0, 0.09, 0, 0.21, 0.1, 0.06, 0x1e1d1c, 'white', 0, 0, 0, 'metal');
    box(0.1, 0.16, 0, 0.07, 0.075, 0.05, 0x1e1d1c, 'white', 0, 0, 0, 'metal');
    box(0.14, 0.15, 0, 0.05, 0.03, 0.035, 0x1e1d1c, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      box(-0.08, 0.025, s * 0.022, 0.025, 0.05, 0.018, 0x1e1d1c, 'white', 0, 0, 0, 'metal');
      box(0.08, 0.025, s * 0.022, 0.025, 0.05, 0.018, 0x1e1d1c, 'white', 0, 0, 0, 'metal');
      box(0.095, 0.205, s * 0.017, 0.015, 0.03, 0.01, 0x1e1d1c, 'white', 0, 0, 0, 'metal');
    }
    box(-0.11, 0.15, 0, 0.012, 0.05, 0.012, 0x1e1d1c, 'white', 0, 0, -0.5, 'metal');
  });
  group(-4.55, 0, -12.45, 2.2, () => {
    ball(0, 0.06, 0, 0.17, 0.11, 0.15, concrete, 'stone');
    for (const s of [-1, 1]) {
      ball(s * 0.05, 0.12, 0.04, 0.04, 0.04, 0.04, concrete, 'stone');
      ball(s * 0.05, 0.125, 0.055, 0.016, 0.016, 0.01, 0x2a2826, 'white');
      ball(s * 0.07, 0.02, 0.06, 0.05, 0.02, 0.06, concrete, 'stone');
    }
    for (let k = 0; k < 5; k++) ball(-0.03 + k * 0.015, 0.11, -0.03 + (k % 2) * 0.02, 0.03, 0.006, 0.025, k % 2 ? 0xc9c08a : 0x9aa070, 'white', 'petal');
  });
  // Two pumpkins on the stand by the door end; the twins carved one.
  group(-4.64, 0.4575, -12.1, pi / 2, () => {
    for (let k = 0; k < 8; k++) {
      const a = (k * pi) / 4;
      ball(cos(a) * 0.04, 0.07, sin(a) * 0.04, 0.1, 0.13, 0.1, 0xd9741f, 'white');
    }
    pole(0, 0.145, 0, 0.018, 0.035, 0x5d5a2a, 'wood');
    // The face, cut with the shop's craft knife: two triangles and a grin.
    for (const s of [-1, 1]) box(s * 0.028, 0.09, 0.083, 0.022, 0.02, 0.01, 0xffb34d, 'white', 0, 0, s * 0.3, 'glow');
    box(0, 0.045, 0.084, 0.06, 0.016, 0.01, 0xffb34d, 'white', 0, 0, 0, 'glow');
  });
  group(-4.62, 0.4575, -12.42, pi / 2.4, () => {
    for (let k = 0; k < 8; k++) {
      const a = (k * pi) / 4;
      ball(cos(a) * 0.03, 0.05, sin(a) * 0.03, 0.075, 0.095, 0.075, 0xc8681e, 'white');
    }
    pole(0, 0.105, 0, 0.014, 0.03, 0x5d5a2a, 'wood');
  });
}

// Staging along the south wall: three treads of old shelving, crowded with
// pots of every size and age, and wires on the brick for the creeper.
function staging() {
  const g = variation(45401);
  group(4.55, 0, -15.15, 0, () => {
    const treads = [
      [-0.3, 0.26],
      [0.0, 0.52],
      [0.27, 0.78],
    ];
    for (const [x, y] of treads) {
      box(x, y, 0, 0.26, 0.03, 2.4, 0x7a6a58, 'wood');
      for (const z of [-1.15, 0, 1.15]) box(x, y / 2, z, 0.04, y, 0.04, 0x6b5c4b, 'wood');
    }
    solid(0, 0.4, 0, 0.82, 0.8, 2.45);
    const kinds = ['geranium', 'herb', 'succulent', 'mum', 'trail', 'herb', 'geranium', 'bare', 'mum'];
    let n = 0;
    for (const [x, y] of treads)
      for (let z = -1.08; z < 1.1; z += g(0.17, 0.3)) {
        const r = g(0.045, 0.09);
        pot(x + g(-0.03, 0.03), y + 0.015, z, r, kinds[n % 9], 4500 + n);
        n++;
      }
    // Big pots on the flags in front.
    for (const [x, z, r, k] of [
      [-0.52, -1.0, 0.13, 'mum'],
      [-0.5, 0.6, 0.11, 'geranium'],
      [-0.55, 1.12, 0.09, 'herb'],
    ]) {
      pot(x, 0, z, r, k, 4600 + n++);
      solid(x, r * 0.75, z, r * 2, r * 1.5, r * 2);
    }
    // An upturned pot, propped on a stone. Under it, in the damp, the
    // woodlice keep out of the light.
    add('cap', -0.47, 0.06, 0.2, 0.14, 0.1, 0.14, 0xa65a3a, 'stone', 0, 0, 0.32);
    ball(-0.41, 0.012, 0.2, 0.03, 0.022, 0.03, 0x8b8479, 'stone');
    for (let k = 0; k < 7; k++) ball(-0.5 + g(-0.03, 0.03), 0.0015, 0.2 + g(-0.04, 0.04), 0.009, 0.003, 0.005, 0x55524e, 'white', 'porcelain');
  });
  // Virginia creeper on wires up the south wall, turned red for October,
  // with the brick showing between the stems.
  for (const y of [0.95, 1.55, 2.15]) line(4.9, y, -13.95, 4.9, y, -17.75, 0.003, 0x77716a, 'twig');
  for (let k = 0; k < 5; k++)
    group(4.88, 0, -14.1 - k * 0.85, -pi / 2, () => creeper(0, 0.75, 0.0, 2.3 - (k % 2) * 0.5, 4570 + k, true));
}

// A Japanese maple in a half barrel in the south corner: the small tree.
function maple() {
  const g = variation(45555);
  group(4.42, 0, -16.98, 0, () => {
    pole(0, 0.22, 0, 0.6, 0.44, 0x6e5238, 'wood');
    for (const y of [0.08, 0.36]) pole(0, y, 0, 0.615, 0.035, 0x3d3a36, 'white', 'metal');
    pole(0, 0.43, 0, 0.56, 0.01, 0x3b2c20, 'stone');
    solid(0, 0.22, 0, 0.6, 0.44, 0.6);
    const limbs = [];
    for (let k = 0; k < 6; k++) {
      const a = k * 1.1 + 0.4,
        r = g(0.35, 0.7),
        top = [cos(a) * r, 1.1 + g(0, 0.6), sin(a) * r * 0.8];
      line(0, 0.44, 0, top[0] * 0.3, 0.9, top[2] * 0.3, 0.03, 0x4b3a2e, 'twig');
      line(top[0] * 0.3, 0.9, top[2] * 0.3, ...top, 0.016, 0x4b3a2e, 'twig');
      limbs.push(top);
    }
    for (const [x, y, z] of limbs)
      for (let k = 0; k < 55; k++) {
        const s = 0.25;
        blade(x + g(-s, s), y + g(-0.25, 0.2), z + g(-s, s), 0.05, 0.05, g(0, 6.28), g(-0.9, 0.4), [0xb8261b, 0xd0441f, 0x9a1e1a, 0xe0752a][k % 4]);
      }
    for (let k = 0; k < 30; k++) plane(g(-0.9, 0.5), 0.003 + k * 0.0001, g(-0.6, 0.6), 0.05, 0.05, [0xb8261b, 0x9a1e1a, 0xc65a27][k % 3], 'maple', g(0, 6.28), -pi / 2);
  });
}

// Planting massed round the gnome in the north corner, which never gets
// the sun: ferns, hostas gone over, pots with moss on them, and the moss
// on the flags themselves.
function corner() {
  const g = variation(45777);
  fern(-4.62, 0, -16.55, 0.55, 4581);
  fern(-3.7, 0, -17.6, 0.42, 4582);
  fern(-4.75, 0, -17.65, 0.38, 4583, true);
  for (const [x, z, r, k] of [
    [-3.95, -17.62, 0.08, 'trail'],
    [-4.72, -17.05, 0.1, 'herb'],
    [-4.5, -16.85, 0.06, 'bare'],
    [-3.6, -17.3, 0.055, 'succulent'],
  ]) {
    pot(x, 0, z, r, k, 4700 + Math.round(x * 100), k === 'bare' ? 0x7f7a62 : undefined);
    solid(x, r * 0.75, z, r * 2, r * 1.5, r * 2);
  }
  // Moss in the angle of the fence and the back wall, thickest in the joints.
  for (let k = 0; k < 120; k++) {
    const x = -4.95 + g(0, 1) ** 2 * 1.3,
      z = -17.86 + g(0, 1) ** 2 * 1.2,
      s = g(0.015, 0.05);
    ball(x, 0.001, z, s, s * 0.35, s, [0x4f6e26, 0x6c8a32, 0x3d5a22, 0x7e9440][k % 4], 'white', 'bryum');
  }
  // A plant saucer left out, full of rain, with a maple leaf afloat and a
  // drowned wasp on the bottom.
  pole(-4.05, 0.008, -16.42, 0.2, 0.016, 0xa65a3a, 'stone', 'porcelain');
  plane(-4.05, 0.0135, -16.42, 0.17, 0.17, 0x6c7a78, 'white', 0, -pi / 2, 0, 'dew');
  plane(-4.03, 0.0145, -16.4, 0.05, 0.05, 0xc65a27, 'maple', 0.7, -pi / 2);
  for (const [dx, w, c] of [
    [0, 0.006, 0xd4a020],
    [0.006, 0.005, 0x2a2416],
  ])
    ball(-4.07 + dx, 0.0095, -16.44, w, 0.003, w * 0.7, c, 'white', 'porcelain');
  // A snail on the side of the moss pot, and its trail across two flags.
  group(-4.43, 0.06, -16.92, 0.4, () => {
    ball(0, 0.012, 0, 0.022, 0.022, 0.012, 0x8a6a45, 'white', 'porcelain');
    ring(0, 0.012, 0.006, 0.007, 0.0025, 0x5a4530, 0, 0, 'porcelain');
    ball(0.017, -0.002, 0, 0.026, 0.006, 0.008, 0x9b8a76, 'white', 'dew');
  });
  for (let k = 0; k < 18; k++) {
    const t = k / 18;
    plane(-4.35 + t * 1.0 + 0.08 * sin(t * 7), 0.0006, -16.78 + t * 0.6, 0.06, 0.007, 0xb9c3c6, 'white', -0.55 + 0.4 * cos(t * 7), -pi / 2, 0, 'dew');
  }
}

// The garden tap on the back of the house, and at its foot the wheel the
// short lease keeps there: a jar lid on a knitting needle with crown caps
// for buckets, turning a button on a band when the tap runs.
function tapAndWheel() {
  const X = -3.55,
    Z = -11.09;
  box(X, 0.62, Z - 0.02, 0.05, 0.05, 0.04, 0xb08a4a, 'white', 0, 0, 0, 'metal');
  line(X, 0.62, Z - 0.04, X, 0.6, Z - 0.13, 0.022, 0xb08a4a, 'pole', 'white', 'metal');
  line(X, 0.6, Z - 0.13, X, 0.55, Z - 0.15, 0.018, 0xb08a4a, 'pole', 'white', 'metal');
  let on = false,
    speed = 0,
    angle = 0,
    last = 0;
  // The handle turns a quarter as the tap is opened.
  const handle = spin(X, 0.665, Z - 0.03, (m) => {
    m.makeRotationY(on ? -pi / 2 : 0);
    return true;
  }, () => {
    pole(0, 0, 0, 0.012, 0.03, 0xb08a4a, 'white', 'metal');
    box(0, 0.017, 0, 0.07, 0.01, 0.014, 0xb62a22, 'white');
  });
  // The run of water, hidden away while the tap is shut.
  // The run of water, put away under the flags while the tap is shut (a
  // part squashed flat instead stalls the renderer).
  const stream = spin(X, 0.545, Z - 0.15, (m) => {
    m.makeTranslation(0, on ? 0 : -1.5, 0);
    return true;
  }, () => line(0, 0, 0, 0, -0.42, -0.012, 0.007, 0xb9cdd2, 'pole', 'white', 'dew'));
  // A brick gully, the wheel on its pencil-stub frame, the band, the button.
  group(X, 0, Z - 0.17, 0, () => {
    box(0, 0.004, -0.1, 0.16, 0.008, 0.42, 0x6f6a62, 'stone');
    plane(0, 0.0085, -0.1, 0.1, 0.4, 0x8fa1a4, 'white', 0, -pi / 2, 0, 'dew');
    for (const s of [-1, 1]) {
      add('pole', s * 0.035, 0.05, 0, 0.008, 0.1, 0.008, 0xe3b43a, 'white');
      add('cap', s * 0.035, 0.103, 0, 0.004, 0.008, 0.004, 0x3a3a3a, 'white');
    }
    add('pole', 0, 0.096, 0, 0.002, 0.09, 0.002, 0x9ea3a6, 'white', 0, 0, pi / 2, 'alloy');
    // The tag on the frame.
    plane(0.044, 0.06, 0.006, 0.026, 0.017, 0xf1e7cf, 'y45mill', 0, 0, 0.1, 'sign');
    // The button stone and its frame of a cut cotton reel.
    pole(0.06, 0.012, -0.07, 0.022, 0.024, 0xc7a676, 'wood');
  });
  const wheel = spin(X, 0.096, Z - 0.17, (m) => {
    const now = performance.now() / 1000,
      dt = Math.min(0.1, now - last);
    last = now;
    speed += ((on ? 4.5 : 0) - speed) * Math.min(1, dt * 0.8);
    angle -= speed * dt;
    m.makeRotationX(angle);
    return !on && speed < 0.01;
  }, () => {
    add('pole', 0, 0, 0, 0.07, 0.004, 0.07, 0xc9ccc8, 'white', 0, 0, pi / 2, 'alloy');
    for (let k = 0; k < 8; k++) {
      const a = (k * pi) / 4;
      add('pole', 0, sin(a) * 0.036, cos(a) * 0.036, 0.026, 0.006, 0.026, k % 2 ? 0xc23a2a : 0xd8d4c8, 'white', a, 0, 0, 'alloy');
    }
  });
  const button = spin(X + 0.06, 0.03, Z - 0.24, (m) => {
    m.makeRotationX(angle * 2.3);
    return !on && speed < 0.01;
  }, () => {
    add('pole', 0, 0, 0, 0.018, 0.003, 0.018, 0x2d3f66, 'white', 0, 0, pi / 2);
    for (const s of [-1, 1]) ball(0.002, s * 0.003, 0.003, 0.002, 0.002, 0.001, 0x101010, 'white');
  });
  line(X + 0.003, 0.096, Z - 0.17, X + 0.06, 0.03, Z - 0.24, 0.002, 0x7a4b2a, 'twig');
  const at = point(X, 0.4, Z - 0.15);
  touch(X, 0.64, Z - 0.06, 0.06, 1.7, () => (on ? 'Turn off the tap' : 'Turn on the tap'), (audio) => {
    on = !on;
    for (const m of [handle, stream, wheel, button]) m.asleep = false;
    audio.hand('metal', on);
    audio.fixture('tap', on, [at.x, at.y, at.z]);
    worked.listen?.('tap', { id: 'yard-45' });
  });
}

// The sandbox, with a lid against the cats.
function sandbox() {
  group(-2.75, 0, -12.95, 0.08, () => {
    for (const s of [-1, 1]) {
      box(s * 0.6, 0.16, 0, 0.04, 0.32, 0.94, 0x8b6e4f, 'wood');
      box(0, 0.16, s * 0.45, 1.24, 0.32, 0.04, 0x8b6e4f, 'wood');
    }
    solid(0, 0.17, 0, 1.24, 0.34, 0.94);
    box(0, 0.2, 0, 1.16, 0.02, 0.86, 0xd8c39a, 'stone');
    // What was left in it: a castle with a paper flag, a tin bucket on its
    // side, a yellow digger with its bucket down, a soldier up to his waist.
    for (const [x, z, w] of [
      [-0.2, -0.1, 0.1],
      [-0.08, -0.1, 0.1],
      [-0.2, 0.04, 0.1],
      [-0.08, 0.04, 0.1],
    ])
      add('cap', x, 0.255, z, w, 0.09, w, 0xcdb68e, 'stone', pi);
    box(-0.14, 0.235, -0.03, 0.16, 0.05, 0.16, 0xcdb68e, 'stone');
    line(-0.14, 0.26, -0.03, -0.14, 0.325, -0.03, 0.003, 0xc9a76d, 'twig');
    plane(-0.115, 0.31, -0.03, 0.05, 0.03, 0xd23c2a, 'white');
    add('cap', 0.25, 0.25, 0.2, 0.12, 0.13, 0.12, 0x2f6fae, 'white', pi / 2, 0, 0.3, 'metal');
    group(0.3, 0.21, -0.2, 0.6, () => {
      box(0, 0.04, 0, 0.16, 0.06, 0.09, 0xe0b021, 'white');
      box(-0.02, 0.09, 0, 0.07, 0.05, 0.07, 0xe0b021, 'white');
      box(-0.02, 0.095, 0, 0.06, 0.035, 0.072, 0x2b3a44, 'white');
      line(0.05, 0.07, 0, 0.15, 0.03, 0, 0.012, 0xe0b021);
      box(0.16, 0.015, 0, 0.05, 0.03, 0.08, 0x777777, 'white', 0, 0, 0, 'metal');
      for (const s of [-1, 1]) for (const x of [-0.05, 0.05]) add('pole', x, 0.02, s * 0.05, 0.04, 0.015, 0.04, 0x222222, 'white', pi / 2);
    });
    group(-0.35, 0.21, 0.22, 0, () => {
      box(0, 0.012, 0, 0.012, 0.024, 0.008, 0x2a5a2a, 'white');
      ball(0, 0.03, 0, 0.009, 0.01, 0.009, 0xd9b48a, 'white');
      add('cap', 0, 0.038, 0, 0.011, 0.006, 0.011, 0x2a5a2a, 'white');
    });
    line(0.05, 0.21, 0.25, 0.1, 0.36, 0.33, 0.012, 0xd23c2a);
    box(0.04, 0.215, 0.23, 0.07, 0.008, 0.06, 0xd23c2a, 'white', 0.6);
    // The lid: two boards on a batten, hinged at the back.
    hinge(0, 0.335, -0.47, -1.9, { axis: 'x', title: ['Lift the lid', 'Shut the lid'], sound: 'lid', time: 0.7 }, () => {
      box(0, 0, 0.47, 1.26, 0.022, 0.96, 0x9b8160, 'wood');
      box(0, 0, 0.23, 1.26, 0.003, 0.003, 0x5a4a3a, 'wood');
      for (const x of [-0.45, 0.45]) box(x, -0.022, 0.47, 0.05, 0.022, 0.86, 0x8a7052, 'wood');
      box(0, 0.016, 0.92, 0.12, 0.012, 0.02, 0x2d2b28, 'white', 0, 0, 0, 'metal');
    });
  });
}

// Toy xylophone bars hung from an embroidery hoop on a bracket: a chime.
function chimes() {
  const X = 4.62,
    Y = 1.98,
    Z = -14.35;
  line(4.93, 2.05, Z, X, 2.05, Z, 0.012, 0x2b2926, 'pole', 'white', 'metal');
  line(X, 2.05, Z, X, Y, Z, 0.003, 0xd8cfc0, 'twig');
  let struck = -100;
  const swingOf = (t, k) => (0.32 * Math.exp(-(t - struck) * 0.9) * sin((t - struck) * (5.1 + k * 0.4) + k));
  const hoop = spin(X, Y, Z, (m) => {
    const t = performance.now() / 1000;
    m.makeRotationZ(swingOf(t, 0) * 0.4);
    return t - struck > 6;
  }, () => {
    ring(0, 0, 0, 0.09, 0.008, 0xc9a56d, pi / 2, 0, 'lit');
    for (const a of [0, 2.1, 4.2]) line(cos(a) * 0.09, 0, sin(a) * 0.09, 0, 0.07, 0, 0.002, 0xd8cfc0, 'twig');
  });
  const bars = [];
  const colours = [0xd2332a, 0xe57b2e, 0xe0c03a, 0x3f8a4d, 0x2f5c9e, 0x7c3d8a];
  for (let k = 0; k < 6; k++) {
    const a = (k * pi) / 3,
      x = X + cos(a) * 0.075,
      z = Z + sin(a) * 0.075,
      len = 0.22 - k * 0.02;
    line(x, Y, z, x, Y - 0.08, z, 0.0015, 0xd8cfc0, 'twig');
    bars.push(
      spin(x, Y - 0.08, z, (m) => {
        const t = performance.now() / 1000;
        m.makeRotationX(swingOf(t, k)).multiply(new T.Matrix4().makeRotationZ(swingOf(t, k + 3) * 0.6));
        return t - struck > 6;
      }, () => {
        box(0, -len / 2, 0, 0.032, len, 0.008, colours[k], 'white', a, 0, 0, 'metal');
        ball(0, -0.008, 0, 0.006, 0.006, 0.006, 0x2a2826, 'white');
      }),
    );
  }
  ball(X, Y - 0.2, Z, 0.03, 0.03, 0.03, 0xc23a2a, 'wood');
  touch(X, Y - 0.12, Z, 0.14, 1.7, 'Touch the chimes', (audio) => {
    struck = performance.now() / 1000;
    hoop.asleep = false;
    for (const b of bars) b.asleep = false;
    audio.chimes?.();
    worked.listen?.('chimes', { id: 'yard-45' });
  });
}

// The papers of this yard: a maker's mark, the grandstand card, the tag
// on the wheel.
function papers() {
  canvas('y45mark', 200, 40, (c, w, h) => {
    c.fillStyle = '#b7b0a4';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#8c857a';
    c.font = 'bold 15px Georgia';
    c.textAlign = 'center';
    c.fillText('L. RUGGIERO • CAST STONE • 1931', w / 2, 25);
  });
  canvas('y45stand', 224, 144, (c, w, h) => {
    c.fillStyle = '#f4ecd6';
    c.fillRect(0, 0, w, h);
    write(c, 'GRANDSTAND|for the launch|SAT 10 OCLOCK|no pushing|Robin', 12, 30, { who: 'robin', px: 22, tool: 'crayon', color: '#2f5c9e' });
  });
  canvas('y45mill', 208, 136, (c, w, h) => {
    c.fillStyle = '#f1e7cf';
    c.fillRect(0, 0, w, h);
    write(c, 'Wheel, rear of 45|Lid renewed 1974, caps 2009|Grinding by the half hour|while the tap runs. Book|with the Sec. — O. Pell', 8, 20, { who: 'O. Pell, Sec.', px: 15, tool: 'pen', color: '#2c2a3a' });
  });
}

// A scaffold board on two blocks against the house: where the grown-ups
// sit to watch the sandbox. Sun has left a shoebox of prints out on it,
// sorting for the model of the old block, with a mug gone cold.
function bench() {
  group(-2.05, 0, -11.38, 0, () => {
    for (const x of [-0.75, 0.75]) {
      box(x, 0.095, 0, 0.2, 0.19, 0.39, 0x8f8b84, 'stone');
      box(x, 0.285, 0, 0.2, 0.19, 0.39, 0x86827a, 'stone');
    }
    box(0, 0.4, 0, 1.9, 0.04, 0.24, 0x9a8466, 'wood', 0.01);
    for (const s of [-1, 1]) box(s * 0.93, 0.4, 0, 0.012, 0.042, 0.25, 0x6a6a6a, 'white', 0, 0, 0, 'metal');
    solid(0, 0.21, 0, 1.9, 0.42, 0.36);
    // A flattened cushion with the shape of whoever sat on it.
    ball(-0.45, 0.435, 0.01, 0.42, 0.05, 0.3, 0x7a4b3a, 'velvet');
    ball(-0.45, 0.452, 0.0, 0.26, 0.03, 0.2, 0x6e4234, 'velvet');
    // The shoebox, its lid under it, prints in two piles and one held
    // down by a stone.
    box(0.35, 0.475, 0, 0.32, 0.11, 0.19, 0xe9e2d0, 'white');
    box(0.35, 0.47, 0.0, 0.3, 0.1, 0.17, 0x5a4e44, 'white');
    box(0.35, 0.423, 0.0, 0.34, 0.006, 0.21, 0xd9cfbd, 'white', 0.05);
    const g = variation(45909);
    for (let k = 0; k < 9; k++)
      plane(0.7 + (k % 2) * 0.12 + g(-0.01, 0.01), 0.4215 + k * 0.0009, g(-0.03, 0.03), 0.09, 0.12, [0x8b8073, 0xa59a8a, 0x6f665d, 0xc0b4a0][k % 4], 'white', g(-0.2, 0.2), -pi / 2);
    ball(0.78, 0.43, 0.02, 0.05, 0.025, 0.04, 0x6f6a62, 'stone');
    // The mug.
    add('cap', 0.05, 0.46, 0.05, 0.08, 0.1, 0.08, 0x2f5c9e, 'white', pi, 0, 0, 'porcelain');
    pole(0.05, 0.505, 0.05, 0.065, 0.002, 0x8a6a3a, 'white');
    ring(0.095, 0.46, 0.05, 0.022, 0.0055, 0x2f5c9e, 0, 0, 'porcelain');
  });
}

export function yard45() {
  papers();
  bench();
  gnome();
  corner();
  grandstand();
  staging();
  maple();
  sandbox();
  tapAndWheel();
  chimes();
  // The string of bulbs Lou Byrne put up for the twins' birthday, and the
  // switch on its cord where it plugs in by the door.
  const lit = [
    ...bulbs([2.1, 2.55, -11.2], [-2.6, 2.2, -17.84], 16, 0.35),
    ...bulbs([4.86, 2.3, -13.7], [-4.95, 1.95, -16.8], 18, 0.42),
  ];
  line(2.1, 2.55, -11.12, 2.1, 1.12, -11.12, 0.006, 0x23211f, 'twig');
  line(4.86, 2.3, -13.7, 4.86, 2.32, -11.2, 0.006, 0x23211f, 'twig');
  line(4.86, 2.32, -11.12, 2.1, 2.55, -11.12, 0.006, 0x23211f, 'twig');
  box(2.1, 1.05, -11.1, 0.1, 0.13, 0.05, 0x5b5d59, 'white', 0, 0, 0, 'metal');
  box(2.1, 1.0, -11.15, 0.035, 0.06, 0.025, 0xe9e2d0, 'white');
  let on = true;
  // The light the bulbs throw on the flags and the sandbox, put away
  // under the ground while they are off.
  const throw45 = animateParts(0, 0, 0, (m) => {
    m.makeTranslation(0, on ? 0 : -3, 0);
    return true;
  }, () => {
    for (const t of [0.3, 0.55, 0.8]) pool(2.1 - 4.7 * t, 0.006 + t * 0.001, -11.2 - 6.64 * t, 2.2);
    for (const t of [0.25, 0.5, 0.75]) pool(4.86 - 9.81 * t, 0.007 + t * 0.001, -13.7 - 3.1 * t, 2.0);
    // The warm centre: the bench and the sandbox under the crossing wires.
    pool(-2.2, 0.009, -12.5, 3.2);
    pool(-2.05, 1.2, -11.075, 2.6, pi);
  }, 30);
  touch(2.1, 1.0, -11.15, 0.05, 1.7, () => (on ? 'Switch off the lights' : 'Switch on the lights'), (audio) => {
    on = !on;
    throw45.asleep = false;
    for (const p of lit) tintPart(p, on ? 1 : 0.11);
    yardLit.value[1] = on ? 1 : 0;
    audio.hand('switch', on);
    worked.listen?.('switch', { id: 'yard-45' });
  });
  // The lamp by the door, and the pumpkin's light on the fence.
  pool(3.18, 1.75, -11.085, 2.3, pi);
  pool(3.18, 0.005, -11.85, 2.4);
  pool(-4.9, 0.62, -12.15, 0.9, pi / 2);
  pool(-4.62, 0.477, -12.15, 0.5);
  // The ground: a bed cut into the flags under the staging and the maple,
  // gravel under the grandstand, a worn way of stepping stones to the back,
  // moss in the joints on the shady side, leaves in the corners, a puddle.
  bed(4.32, -15.86, 1.1, 3.8);
  // Old brick laid under the bench and the sandbox, the warm centre.
  bricks(-2.5, -12.7, 3.3, 2.8);
  gravel(-4.6, -11.9, -4.6, -15.45, 0.7);
  steppers([[3.2, -12.3], [1.9, -13.3], [0.6, -14.7], [-0.3, -16.0], [-0.9, -16.75]], 4591);
  puddle(-1.05, -14.25, 0.75, 4592);
  mossJoints(16, 11, -5, -0.9, 4593);
  drift(-4.45, -17.5, 0.5, 0.35, 70, 4594);
  drift(3.95, -17.62, 0.7, 0.22, 45, 4595);
  drift(-2.0, -11.72, 0.95, 0.16, 35, 4596);
  drift(0.6, -17.65, 1.1, 0.2, 35, 4597);
  drift(-4.75, -15.0, 0.2, 0.6, 25, 4598);
  // The bell on Robin's bicycle.
  touch(-1.46, 0.67, -17.08, 0.04, 1.7, 'Ring the bell', (audio) => {
    audio.bicycle();
    worked.listen?.('bell', { id: 'yard-45' });
  });
}
