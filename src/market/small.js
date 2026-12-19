import { loft } from '../assets/profiles.js';
// Two small places at Hudson Market.
//
// 7 cm, Bay D under the deli case: the bay the short lease offered the
// mice in place of the one behind the pantry. The Association has marked
// it out in chalk, staked it with a match and tagged it; its pressman
// has pinned his damp readings to the back. The notice to quit, served on
// the mice on 21 October, has come back here by a trail of rice and lies
// in the drip from the case's coil.
//
// 8 mm, behind the produce crates inside the door: a banana gone over,
// split, and the fruit flies on it, some feeding, one laying, three in
// the air.
import { add, animateParts, ball, box, group, line, pi, plane, pole } from '../render.js';
import { generator } from '../eggs/kit.js';
import { slip } from './sheet.js';

const chalk = 0xe8e4d6,
  copper = 0xa8623a,
  rice = 0xf1ead6;

function bay() {
  // The deli case's frame: x along the case, +z to the shop floor.
  group(-8.42, 0, 3.4, pi / 2, () => {
    const r = generator(2110);
    // The length of kick plate that came away, on the floor in front.
    box(0.8, 0.006, 0.09, 0.12, 0.012, 0.05, 0x302e2a, 'white', 0, 0.25, 0, 'metal');
    // Inside, the drain line from the coil runs across under the plinth,
    // and beads on it.
    line(0.6, 0.088, -0.22, 1.21, 0.088, -0.2, 0.004, copper, 'pole', 'white', 'metal');
    for (let k = 0; k < 6; k++)
      add(
        'pebble',
        0.67 + k * k * 0.019,
        0.083,
        -0.22 + ((0.07 + k * k * 0.019) * 0.02) / 0.61,
        0.004,
        0.005 + (k % 3) * 0.0008,
        0.004,
        0xd6e4ea,
        'white',
        0,
        0,
        0,
        'dew',
      );
    // The puddle under it.
    add('pebble', 0.93, 0.0006, -0.2, 0.22, 0.0012, 0.12, 0x31302c, 'white', 0, 0.3, 0, 'dew');
    // Chalk: the corners of Bay D and a line across the mouth.
    for (const [x, z, ry] of [
      [0.62, -0.31, 0],
      [1.19, -0.31, pi / 2],
      [0.62, -0.02, -pi / 2],
      [1.19, -0.02, pi],
    ]) {
      group(x, 0.0004, z, ry, () => {
        box(0.025, 0, 0, 0.05, 0.0008, 0.004, chalk, 'white', 0, 0, 0, 'petal');
        box(0, 0, 0.025, 0.004, 0.0008, 0.05, chalk, 'white', 0, 0, 0, 'petal');
      });
    }
    // The stake: a kitchen match in a pellet of putty, with the tag.
    group(0.7, 0, -0.27, 0.3, () => {
      add('ball', 0, 0.003, 0, 0.012, 0.007, 0.012, 0x9a8f7c);
      pole(0, 0.027, 0, 0.0012, 0.048, 0xd9b888);
      ball(0, 0.053, 0, 0.004, 0.006, 0.004, 0x9c2d22);
      line(0, 0.045, 0, 0.004, 0.036, 0.006, 0.0003, 0xc9bda4, 'pole', 'white', 'petal');
      slip('mkBayTag', 0.012, 0.03, 0.007, 0.024, 0xd8d0b8, 0, 0, 0.05, 1.08, 'label');
    });
    // The damp card on the back, on a dressmaker's pin.
    group(0.86, 0.05, -0.328, 0, () => {
      slip('mkDamp', 0, 0, 0.001, 0.03, 0xd9d3c2, 0, 0, -0.04, 1.08, 'label');
      pole(0, 0.017, 0.004, 0.0004, 0.008, 0xc7c9c9, 'white', 'metal');
      ball(0, 0.021, 0.008, 0.0016, 0.0016, 0.0016, 0x2f5a8e);
    });
    // The notice, come back, lying in the wet with a corner chewed.
    group(1.0, 0.0016, -0.16, 0.9, () => {
      slip('mkNotice', 0, 0, 0, 0.04, 0xcfc6ae, 0, -pi / 2, 0, 1.08, 'label');
      box(0.017, 0.0004, 0.025, 0.008, 0.001, 0.008, 0x31302c, 'white', 0, 0.7, 0, 'petal');
    });
    // The rice it came with, grain by grain from the mouth of the bay.
    for (let k = 0; k < 22; k++) {
      const u = k / 21;
      add(
        'pebble',
        0.8 + 0.18 * u + 0.012 * (r() - 0.5),
        0.0011,
        0.03 - 0.19 * u + 0.012 * (r() - 0.5),
        0.0055,
        0.002,
        0.0022,
        rice,
        'white',
        0,
        r() * 3,
        0,
        'petal',
      );
    }
    // A crack of the case's light where the plinth's boards meet.
    box(0.9, 0.0995, -0.12, 0.5, 0.0006, 0.0025, 0xfff0d0, 'white', 0, 0, 0, 'glow');
  });
}

// A fruit fly at true size, 2.5 mm, its middle at the origin of the
// current frame, head toward +x.
function fly(wings = 0.35, legs = true) {
  add('ball', 0, 0, 0, 0.0011, 0.001, 0.001, 0x9a7a4a, 'white', 0, 0, 0, 'petal');
  add('ball', -0.0011, -0.0001, 0, 0.0015, 0.0011, 0.0011, 0x8c6a3c, 'white', 0, 0, 0, 'petal');
  for (let k = 0; k < 3; k++)
    add('ball', -0.0009 - 0.0004 * k, 0.0002, 0, 0.00025, 0.001, 0.0011, 0x2a1c12, 'white', 0, 0, 0, 'petal');
  add('ball', 0.0008, 0.0001, 0, 0.0007, 0.0008, 0.0009, 0x9a7a4a, 'white', 0, 0, 0, 'petal');
  for (const s of [-1, 1]) {
    add('ball', 0.0009, 0.0002, s * 0.0004, 0.0005, 0.0006, 0.0004, 0xb3261b, 'white', 0, 0, 0, 'petal');
    add(
      'ball',
      -0.00082,
      0.00061,
      s * 0.00065,
      0.00255,
      0.00009,
      0.00096,
      0xc8d4db,
      'white',
      0,
      s * wings,
      0.05,
      'vitrine',
    );
    line(0.00018, 0.00064, s * 0.00023, -0.00183, 0.00069, s * (0.00023 + 0.002 * wings), 0.000029, 0x967258);
    if (legs)
      for (const k of [-1, 0, 1]) {
        const knee = [k * 0.00066, -0.00012, s * 0.00084];
        line(0.0003 * k, -0.0002, s * 0.00023, ...knee, 0.000073, 0x59351d);
        line(...knee, k * 0.0011, -0.0011, s * 0.00106, 0.000047, 0x342817);
        line(k * 0.0011, -0.0011, s * 0.00106, k * 0.0011 + 0.00021, -0.0012, s * 0.00119, 0.000035, 0x342817);
      }
  }
}

function banana() {
  group(-4.56, 0, 1.95, 0.6, () => {
    const r = generator(818);
    // The fruit, along an arc, peel gone brown, split open at the end.
    const path = (u) => [-0.1 + 0.2 * u, 0.018 + 0.006 * Math.sin(pi * u), 0.03 * Math.sin(pi * u)];
    const sections = Array.from({ length: 21 }, (_, i) => {
      const u = i / 20,
        [x, y, z] = path(u);
      const radius = 0.01275 + 0.00425 * Math.sin(pi * u);
      return [x, radius, radius, z, -y];
    });
    const fruit = loft(
      'bananaArc',
      [[-0.112, 0, 0, -0.009, -0.019], [-0.108, 0.006, 0.006, -0.007, -0.019], ...sections, [0.107, 0, 0, 0, -0.018]],
      18,
    );
    add(fruit, 0, 0, 0, 1, 1, 1, 0xb5892c, 'white', 0, 0, -pi / 2);
    line(-0.106, 0.018, -0.005, -0.122, 0.021, -0.019, 0.005, 0x593411);
    for (let k = 0; k < 120; k++) {
      const u = r(),
        a = (r() - 0.5) * pi,
        [x, y, z] = path(u);
      add(
        'pebble',
        x + 0.01 * (r() - 0.5),
        y + (0.0125 + 0.0042 * Math.sin(pi * u)) * Math.cos(a),
        z + (0.0125 + 0.0042 * Math.sin(pi * u)) * Math.sin(a),
        0.004 + 0.003 * r(),
        0.002,
        0.003,
        0x3b2410,
        'white',
        0,
        r() * 3,
        0,
        'petal',
      );
    }
    // The split: the flesh out of the peel, soft, beaded with juice.
    add('ball', 0.115, 0.012, 0.012, 0.05, 0.022, 0.028, 0xb89a58, 'white', 0, 0.4, 0);
    for (const s of [-1, 1])
      add('ball', 0.105, 0.008, 0.012 + s * 0.017, 0.05, 0.006, 0.014, 0x5a3c14, 'white', 0, 0.4 + 0.3 * s, 0.1);
    for (let k = 0; k < 7; k++)
      add(
        'pebble',
        0.1 + 0.006 * k,
        0.023,
        0.006 + 0.003 * (k % 3),
        0.0015,
        0.0012,
        0.0015,
        0x2b1c10,
        'white',
        0,
        0,
        0,
        'petal',
      );
    for (let k = 0; k < 5; k++)
      add(
        'pebble',
        0.125 + 0.004 * k,
        0.0008,
        0.03 + 0.006 * (k % 2),
        0.003,
        0.001,
        0.0026,
        0x8a7440,
        'white',
        0,
        0,
        0,
        'dew',
      );
    // Four feeding on the flesh and the juice, one laying, its eggs.
    for (const [x, y, z, ry] of [
      [0.112, 0.0235, 0.02, 0.5],
      [0.126, 0.02, 0.004, 2.2],
      [0.135, 0.0026, 0.036, -1],
      [0.1, 0.022, 0.003, 3.6],
    ])
      group(x, y + 0.0012, z, ry, () => fly(0.2), 1, -0.15);
    group(0.118, 0.0225, 0.012, 1.4, () => fly(0.1), 1, 0.35);
    for (let k = 0; k < 6; k++)
      add(
        'pebble',
        0.114 + 0.0012 * k,
        0.0228,
        0.01 + 0.0008 * (k % 2),
        0.0005,
        0.0003,
        0.0002,
        0xf6f2e6,
        'white',
        0,
        0.3 * k,
        0,
        'petal',
      );
    // Three in the air, legs tucked, wheeling together over the fruit.
    animateParts(
      0.11,
      0.04,
      0.015,
      (m, t) => m.makeRotationY(-1.4 * t).setPosition(0, 0.005 * Math.sin(2.7 * t), 0),
      () => {
        for (let k = 0; k < 3; k++) {
          const a = (k * 2 * pi) / 3;
          group(0.11 + 0.025 * Math.cos(a), 0.035 + 0.008 * k, 0.015 + 0.02 * Math.sin(a), -a, () => fly(0.9, false));
        }
      },
      1.2,
    );
  });
}

export function small() {
  bay();
  banana();
}
