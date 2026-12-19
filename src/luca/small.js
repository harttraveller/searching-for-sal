// Luca's at the two smallest sizes.
//
// 7 cm, in the woodbox under the oven, against the vents of the back
// plate: where the short lease's lampmen take their fire for the east side
// lamps. A brass thimble on three nails for a brazier, coals in it; a
// bellows of two halves of a clothes peg and the finger of a leather
// glove, an aglet for its nozzle; two lipstick tubes on wire bails to
// carry embers in; the tally of who drew them today, on the brick.
//
// 8 mm, on the floured marble of the make line: the flour lies in ripples
// across the draught from the door, and grains hop from crest to crest
// (saltation, as sand does in a desert wind).
import { add, animateParts, ball, box, capture, group, line, pi, pole, ring, tintPart } from '../render.js';
import * as T from 'three';
import { shapes } from '../render.js';
import { loft } from '../assets/profiles.js';
import { touch } from '../touch.js';
import { slip } from './sheet.js';
import { worked } from '../works.js';
import { variation } from '../street-trees.js';

const brass = 0xc9a24a;
let told = false;

// In the frame of the oven's group (interiors.js): floor at 0, the slot
// between the log stacks at |x| < 0.4, the back plate at z -0.286.
export function brazier() {
  const X = 0.27,
    Z = -0.2;
  // Three nails driven into the flour-dusted floor, the thimble on them.
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * pi) / 3;
    line(
      X + 0.007 * Math.cos(a),
      0,
      Z + 0.007 * Math.sin(a),
      X + 0.009 * Math.cos(a),
      0.006,
      Z + 0.009 * Math.sin(a),
      0.0007,
      0x5a5650,
      'pole',
      'white',
      'metal',
    );
  }
  const brazier = loft('thimble', [
    [0, 0],
    [0, 0.008],
    [0.002, 0.009],
    [0.015, 0.01],
    [0.015, 0.0105],
    [0.017, 0.0105],
    [0.017, 0.0095],
    [0.001, 0.008],
    [0.001, 0],
  ]);
  add(brazier, X, 0.006, Z, 1, 1, 1, brass, 'white', 0, 0, 0, 'metal');
  pole(X, 0.017, Z, 0.0086, 0.009, 0x362c22);
  for (let j = 0; j < 4; j++) ring(X, 0.009 + j * 0.003, Z, 0.0091 + j * 0.00019, 0.00022, 0x946f30, pi / 2);
  for (let k = 0; k < 14; k++)
    ball(X + 0.003 * Math.sin(k * 1.7), 0.0225, Z + 0.003 * Math.cos(k * 2.3), 0.0016, 0.0013, 0.0016, 0x2a2a2a);
  const coals = capture(() => {
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4,
        d = 0.0045 * Math.sqrt(k / 9);
      ball(
        X + d * Math.cos(a),
        0.0235,
        Z + d * Math.sin(a),
        0.0034,
        0.002,
        0.003,
        k % 3 ? 0xff7a1e : 0xffc85a,
        'white',
        'glow',
      );
    }
  });
  // A tin hood over it, from the lid of a shoe-polish tin, smoke-black.
  pole(X, 0.045, Z, 0.012, 0.0015, 0x1a1816, 'white', 'metal');
  for (const s of [-1, 1])
    line(X + s * 0.011, 0.045, Z, X + s * 0.012, 0.022, Z, 0.0006, 0x4a4640, 'pole', 'white', 'metal');
  // The bellows, laid with its aglet toward the coals.
  group(X - 0.03, 0.002, Z + 0.025, -0.7, () => {
    for (const y of [0, 0.006]) box(0, y, 0, 0.007, 0.0018, 0.03, 0xd2b27a, 'wood');
    add('ball', 0, 0.003, 0.002, 0.008, 0.006, 0.022, 0x7a4a2a);
    box(0, 0.003, -0.012, 0.007, 0.005, 0.006, 0x6d4127);
    const aglet = loft('aglet', [
      [0, 0.0025],
      [0.002, 0.0025],
      [0.011, 0.001],
      [0.011, 0.0007],
      [0, 0.0017],
    ]);
    add(aglet, 0, 0.003, -0.014, 1, 1, 1, brass, 'white', -pi / 2, 0, 0, 'metal');
    ring(0, 0.003, 0.014, 0.0026, 0.0005, 0x6a5a3a, 0, 0);
  });
  // Two ember cans and their bails.
  for (let k = 0; k < 2; k++) {
    const x = X + 0.03 + k * 0.012,
      z = Z - 0.03;
    pole(x, 0.012, z, 0.0042, 0.024, k ? 0xb8963e : 0xa8282a, 'white', 'metal');
    ring(x, 0.026, z, 0.0042, 0.0004, 0x6a6a64, 0, 0, 'metal');
  }
  // The day's tally on the brick, held by a pin.
  slip('lcEmbers', 0.2, 0.03, -0.283, 0.045, 0xf2ead2, 0, -0.05);
  pole(0.2, 0.048, -0.282, 0.0008, 0.004, 0xc8c8c0, 'white', 'metal');
  let glow = 0;
  touch(X - 0.03, 0.006, Z + 0.025, 0.02, 0.4, 'Work the bellows', (audio) => {
    glow = 1;
    audio.luca?.('bellows');
    if (!told) {
      told = true;
      worked.listen?.('egg', {
        id: 'luca-bellows',
        name: 'The lampmen’s fire',
        line: 'You worked the glove-finger bellows at the short lease’s brazier under Luca’s oven.',
      });
    }
  });
  animateParts(
    X,
    0,
    Z,
    () => {
      glow = Math.max(0, glow - 0.01);
      const t = performance.now() / 1000;
      coals.forEach((p, k) => tintPart(p, 0.7 + 0.2 * Math.sin(t * 3 + k) + 0.9 * glow));
    },
    () => {},
    1.5,
  );
}

// In the frame of the counter's group (luca.js makeLine): top at 1.1965,
// the draught from the door toward +x.
export function dunes() {
  const top = 1.1965,
    r = variation(4741);
  // The bed the ripples lie on: flour, not marble, between the crests.
  if (!shapes.flourDunes) {
    const geo = new T.PlaneGeometry(0.26, 0.285, 84, 32).rotateX(-pi / 2),
      p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k),
        z = p.getZ(k),
        a = Math.atan2(z, x);
      const r = Math.hypot(x / 0.106, z / 0.117);
      const scale = 1 + 0.061 * Math.sin(a * 13) + 0.035 * Math.cos(a * 18);
      const wave =
        x * 272 + 2 * Math.sin(z * 41 + x * 18) + 1.3 * Math.cos(z * 70 + x * 23) + Math.sin(33 * x + z * 30);
      const ripple = Math.max(0, 0.5 + 0.47 * Math.sin(wave) + 0.13 * Math.sin(wave * 2)) ** 1.7;
      const crest = 0.00092 + ripple * (0.0028 + 0.0013 * Math.cos(x * 84 + z * 65)) + 0.00031 * Math.cos(k * 41);
      p.setY(k, Math.max(-0.00015, Math.min(1, (scale - r) * 4) * crest));
    }
    const inside = [];
    for (let i = 0; i < geo.index.count; i += 3) {
      const a = geo.index.getX(i),
        b = geo.index.getX(i + 1),
        c = geo.index.getX(i + 2);
      if (Math.max(p.getY(a), p.getY(b), p.getY(c)) > 0) inside.push(a, b, c);
    }
    geo.setIndex(inside);
    geo.computeVertexNormals();
    shapes.flourDunes = geo;
  }
  add('flourDunes', 0.71, top, -0.265, 1, 1, 1, 0xe1d8c5);
  for (let k = 0; k < 64; k++) {
    const a = k * 2.4,
      s = r(0.08, 0.125);
    ball(
      0.71 + s * Math.cos(a),
      top + 0.00021,
      -0.265 + s * Math.sin(a),
      r(0.001, 0.007),
      0.0012,
      r(0.002, 0.009),
      0xf3ecdc,
    );
  }
  // A grain of semolina, yellow, among the white; a scrap of dough.
  ball(0.7, top + 0.0005, -0.24, 0.0009, 0.0008, 0.0008, 0xe8c050);
  ball(0.73, top + 0.0012, -0.18, 0.004, 0.0024, 0.006, 0xf2dcb0);
  for (let k = 0; k < 12; k++) {
    const z = -0.36 + k * 0.019,
      x0 = 0.62 + (k % 4) * 0.022,
      period = 0.9 + 0.13 * k,
      phase = k * 0.37;
    animateParts(
      x0,
      top,
      z,
      (m) => {
        const u = ((performance.now() / 1000 + phase) / period) % 1;
        m.makeTranslation(0.022 * u, 0.004 * Math.sin(pi * u), 0.001 * Math.sin(k + u));
      },
      () => ball(x0, top + 0.0035, z, 0.0007, 0.0007, 0.0007, 0xfffaf0, 'white', 'petal'),
      0.9,
    );
  }
}
