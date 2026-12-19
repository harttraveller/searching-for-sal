import { loft, pipe } from '../assets/profiles.js';
import { mug, shade, folio } from '../assets/household.js';
// Dana's side of the bar at Village Coffee. The machine pulls a shot and
// the wand steams; the grinder runs a dose; the till rings no sale. Along
// the wall behind her: an under-counter fridge (whole milk, oat, the cold
// brew she made at seven), the bar sink and its tap, the rack of cups,
// and the job she was halfway through when she stepped away: refilling
// the sugar pourers, the list for the close beside them, her own cup
// still steaming. The regulars' mugs on their shelves, the lost-property
// box. Under the counter's open end, at cat height, the drain and what
// the plumber wrote.
// Built in the shop frame (x across the shop, +z toward the street).
import { eased } from '../edges.js';
import { add, animateParts, ball, box, group, line, pi, pole, ring, solid } from '../render.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { coffeeRegister } from './register.js';
import { brass } from '../block.js';
import { cup } from '../pavement-cafe.js';
import { slip, flatSlip, tag } from './sheet.js';
import './words.js';

const steel = 0xc9c6bf,
  kraft = 0xb88a58,
  porcelain = 0xf6efe2,
  oak = 0xb27a48,
  glass = 0xe4efec,
  coffee = 0x3a1a0c;
const now = () => performance.now() / 1000;

// ---- The machine and the grinder answer the hand ------------------------
// The machine's group in espresso.js: (-2.462, 1.099, -2.58), turned a
// quarter so its working face looks at the customers.
function machineWorks() {
  group(-2.462, 1.099, -2.58, pi / 2, () => {
    for (const s of [-1, 1]) {
      const x = 0.206 * s,
        shot = { until: 0 };
      // Two threads of coffee from the spouts into the cup. At rest they
      // sit up inside the basket, out of sight.
      const flow = animateParts(x, 0.2, 0.146, (m) => {
        const t = now(),
          on = t < shot.until;
        const wobble = on ? 0.0015 * Math.sin(t * 23) : 0;
        m.makeTranslation(wobble, on ? 0 : 0.09, 0);
        return !on;
      }, () => {
        for (const u of [-1, 1]) pole(x + 0.024 * u, 0.196, 0.146, 0.0022, 0.05, coffee, 'white', 'porcelain');
      });
      flow.asleep = true;
      touch(x, 0.3, 0.2, 0.12, 1.5, () => (now() < shot.until ? 'Pulling a shot' : 'Pull a shot'), (audio) => {
        if (now() < shot.until) return;
        shot.until = now() + 6.5;
        flow.asleep = false;
        audio.coffee?.('shot');
      });
    }
    // The wand over the milk pitcher: a valve, and steam from the pitcher.
    const wand = { since: -99 },
      puffs = [];
    for (let j = 0; j < 6; j++) {
      const p = animateParts(0.543, 0.2, 0.266, (m) => {
        const t = now() - wand.since;
        if (t > 5) {
          m.identity();
          return true;
        }
        const f = (t * 0.9 + j / 6) % 1,
          k = Math.min(1, t * 2, (5 - t) * 1.5);
        m.makeTranslation(0.05 * Math.sin(j * 2.1 + t) * f, (0.06 + 0.42 * f) * (k > 0 ? 1 : 0), 0.04 * f);
        m.scale({ x: 1 + 2.2 * f, y: 1 + 2.2 * f, z: 1 + 2.2 * f });
        return false;
      }, () => ball(0.543, 0.2, 0.266, 0.05, 0.04, 0.05, 0xf3efe9, 'white', 'petal'));
      p.asleep = true;
      puffs.push(p);
    }
    touch(0.539, 0.24, 0.29, 0.09, 1.5, 'Open the steam valve', (audio) => {
      if (now() - wand.since < 5) return;
      wand.since = now();
      for (const p of puffs) p.asleep = false;
      const at = puffs[0].origin;
      audio.coffee?.('wand', 0, [at.x, at.y, at.z]);
    });
  });
}

// ---- Behind the bar, along the wall -----------------------------------
const back = -4.76,
  front = -4.07,
  mid = (back + front) / 2,
  depth = front - back,
  top = 0.9;
function fridge() {
  const z0 = -1.62,
    z1 = -2.86,
    zc = (z0 + z1) / 2,
    len = z0 - z1;
  // A steel cabinet, white inside, two doors on the aisle.
  solid(mid, top / 2, zc, depth, top, len);
  box(mid, 0.03, zc, depth, 0.06, len, 0x2b2a28);
  box(mid, 0.07, zc, depth - 0.02, 0.02, len - 0.02, 0xe8e6df);
  box(back + 0.01, 0.47, zc, 0.02, 0.8, len, 0xe8e6df);
  for (const z of [z0, zc, z1])
    box(mid, 0.47, z, depth, 0.8, 0.02, z === zc ? 0xe8e6df : steel, 'white', 0, 0, 0, z === zc ? 'lit' : 'metal');
  box(mid, 0.875, zc, depth + 0.01, 0.05, len + 0.01, 0x6f6b64, 'white', 0, 0, 0, 'metal');
  box(mid, 0.44, zc, depth - 0.03, 0.012, len - 0.04, 0xd6d4cc, 'white', 0, 0, 0, 'metal');
  // Inside: the dairy's half gallons, the oat cartons, the cold brew.
  for (let k = 0; k < 4; k++) {
    const z = -1.72 - 0.11 * k;
    box(mid + 0.08, 0.17, z, 0.095, 0.19, 0.095, 0xf4f1e6);
    add('ball', mid + 0.08, 0.27, z, 0.096, 0.05, 0.068, 0xf4f1e6, 'white', 0, 0, 0.785);
    if (k < 2) slip('cfMilk', mid + 0.129, 0.16, z, 0.07, 0xf4f1e6, pi / 2);
    else box(mid + 0.129, 0.2, z, 0.003, 0.04, 0.09, 0x2d5f8f);
  }
  for (let k = 0; k < 3; k++) {
    const z = -2.24 - 0.1 * k;
    box(mid + 0.05, 0.19, z, 0.09, 0.22, 0.065, 0xd7c49a);
    slip('cfOat', mid + 0.096, 0.18, z, 0.055, 0xd7c49a, pi / 2);
  }
  // The cold brew in a deli quart on the shelf, tape across the lid.
  pole(mid + 0.05, 0.51, -1.85, 0.06, 0.13, 0x3b2214, 'white', 'bottleglass');
  pole(mid + 0.05, 0.582, -1.85, 0.062, 0.014, 0xf2f2f0);
  slip('cfBrew', mid + 0.05, 0.5895, -1.85, 0.1, 0xefe2b8, pi / 2, -pi / 2);
  for (let k = 0; k < 3; k++) {
    const z = -2.15 - 0.13 * k;
    pole(mid, 0.535, z, 0.033, 0.17, [0x7a3b1d, 0xd8b26a, 0xe8e0cf][k], 'white', 'bottleglass');
    pole(mid, 0.64, z, 0.016, 0.04, 0x222222);
  }
  box(mid + 0.06, 0.49, -2.62, 0.2, 0.08, 0.16, 0xf6f1e3);
  // Two doors, hinged at the outer ends.
  for (const [hz, sgn] of [
    [z0 + 0.005, -1],
    [z1 - 0.005, 1],
  ]) {
    const w = len / 2 - 0.01,
      cz = hz - (sgn === -1 ? w / 2 : -w / 2);
    swing(
      front + 0.012,
      0,
      hz,
      sgn * 1.75,
      { title: ['Open the fridge', 'Shut the fridge'], sound: 'fridge', kind: 'fridge', reach: 1.6, time: 0.5 },
      () => {
        box(front + 0.012, 0.46, cz, 0.024, 0.78, w, steel, 'white', 0, 0, 0, 'metal');
        eased(front + 0.025, 0.444, cz, 0.012, 0.51, w - 0.054, 0x858987, 0, 0, 0, 'metal');
        add(
          pipe(
            'fridgePull',
            [
              [0, 0, -0.21],
              [0.041, 0, -0.189],
              [0.044, 0, 0],
              [0.041, 0, 0.189],
              [0, 0, 0.21],
            ],
            0.012,
          ),
          front + 0.021,
          0.766,
          cz,
          1,
          1,
          1,
          0xc7c7bd,
          'white',
          0,
          0,
          0,
          'metal',
        );
        box(front + 0.026, 0.12, cz, 0.004, 0.1, w - 0.04, 0x2b2a28);
      },
    );
  }
}
function sink() {
  const z0 = -2.86,
    z1 = -4.72,
    zc = (z0 + z1) / 2,
    len = z0 - z1,
    sz = -3.32;
  // The top, in two pieces round the basin.
  box(mid, top - 0.02, (z0 + sz + 0.2) / 2, depth, 0.04, z0 - sz - 0.2, 0xdedbd3, 'white', 0, 0, 0, 'metal');
  box(mid, top - 0.02, (sz - 0.2 + z1) / 2, depth, 0.04, sz - 0.2 - z1, 0xdedbd3, 'white', 0, 0, 0, 'metal');
  box(back + 0.08, top - 0.02, sz, 0.16, 0.04, 0.4, 0xdedbd3, 'white', 0, 0, 0, 'metal');
  box(front - 0.04, top - 0.02, sz, 0.08, 0.04, 0.4, 0xdedbd3, 'white', 0, 0, 0, 'metal');
  const sx = mid + 0.04;
  for (const s of [-1, 1]) {
    box(sx + s * 0.22, top - 0.111, sz, 0.01, 0.222, 0.4, steel, 'white', 0, 0, 0, 'metal');
    box(sx, top - 0.111, sz + s * 0.195, 0.43, 0.222, 0.01, steel, 'white', 0, 0, 0, 'metal');
  }
  eased(sx, top - 0.224, sz, 0.45, 0.013, 0.4, steel, 0, 0, 0, 'metal');
  pole(sx, top - 0.217, sz, 0.026, 0.002, 0x383630);
  ring(sx, top - 0.216, sz, 0.026, 0.003, steel, pi / 2);
  solid(mid, top - 0.02, zc, depth, 0.04, len);
  box(back, top + 0.06, zc, 0.012, 0.12, len, 0xdedbd3, 'white', 0, 0, 0, 'metal');
  // Four legs and a shelf. Below the shelf, room for a cat.
  for (const x of [back + 0.03, front - 0.03])
    for (const z of [z0 - 0.03, z1 + 0.03]) {
      pole(x, 0.44, z, 0.018, 0.88, steel, 'white', 'metal');
      solid(x, 0.44, z, 0.04, 0.88, 0.04);
    }
  box(mid, 0.375, zc, depth, 0.03, len - 0.06, 0xc4c1ba, 'white', 0, 0, 0, 'metal');
  solid(mid, 0.375, zc, depth, 0.03, len - 0.06);
  // Gooseneck and a lever; the water runs when it is pulled.
  const arch = pipe(
    'coffeeFaucet',
    [
      [0, 0, 0],
      [0, 0.16, 0],
      [0.03, 0.22, 0],
      [0.11, 0.238, 0],
      [0.2, 0.218, 0],
      [0.22, 0.17, 0],
    ],
    0.011,
  );
  add(arch, back + 0.05, top, sz, 1, 1, 1, steel, 'white', 0, 0, 0, 'alloy');
  pole(back + 0.05, top + 0.008, sz, 0.032, 0.016, steel, 'white', 'metal');
  pole(back + 0.27, top + 0.175, sz, 0.015, 0.022, steel, 'white', 'metal');
  const tap = { on: false };
  const stream = animateParts(
    back + 0.27,
    top,
    sz,
    (m) => {
      if (tap.on) m.identity();
      else m.makeScale(0.01, 0.01, 0.01).setPosition(0, 0.176, 0);
      return true;
    },
    () => pole(back + 0.27, top - 0.022, sz, 0.0035, 0.386, 0xd9e6ea, 'white', 'glass'),
  );
  const lever = animateParts(
    back + 0.05,
    top + 0.12,
    sz,
    (m) => {
      m.makeRotationZ(tap.on ? -0.7 : 0);
      return true;
    },
    () => line(back + 0.05, top + 0.12, sz, back + 0.13, top + 0.15, sz + 0.05, 0.006, steel, 'pole', 'white', 'alloy'),
  );
  touch(
    back + 0.12,
    top + 0.12,
    sz,
    0.12,
    1.6,
    () => (tap.on ? 'Turn off the tap' : 'Turn on the tap'),
    (audio) => {
      tap.on = !tap.on;
      stream.asleep = lever.asleep = false;
      const p = stream.origin;
      audio.coffee?.('tap', tap.on ? 1 : 0, [p.x, p.y, p.z]);
    },
  );
  // The drain under the basin, the trap, and a floor drain.
  line(mid + 0.04, top - 0.23, sz, mid + 0.04, 0.6, sz, 0.02, 0xd6d3cb, 'pole', 'white', 'metal');
  ring(mid + 0.04, 0.55, sz + 0.05, 0.06, 0.016, 0xd6d3cb, 0, pi / 2, 'metal');
  line(mid + 0.04, 0.52, sz + 0.1, back + 0.02, 0.52, sz + 0.1, 0.02, 0xd6d3cb, 'pole', 'white', 'metal');
  ring(mid + 0.1, 0.004, -4.1, 0.07, 0.008, brass, pi / 2);
  for (let k = -3; k <= 3; k++)
    box(mid + 0.1 + 0.018 * k, 0.003, -4.1, 0.006, 0.004, 0.13 - 0.02 * Math.abs(k), 0x6a5a3a);
  // What only a cat or a plumber sees: the underside of the shelf.
  slip('cfPlumber', mid, 0.358, -3.6, 0.3, 0xa9a69f, pi / 2, pi / 2, 0, 1.02);
  // Lost down here: a lid, beans, a quarter, a hair tie, a straw.
  add('round', front - 0.15, 0.003, -3.0, 0.09, 0.006, 0.09, 0xf7f5f0, 'white', 0.1, 0, 0.05);
  for (let k = 0; k < 5; k++)
    ball(mid + 0.12 * Math.sin(k * 2.3), 0.004, -3.9 + 0.08 * Math.cos(k * 1.7), 0.011, 0.007, 0.008, 0x3d1d0d);
  add('round', mid - 0.1, 0.001, -4.35, 0.024, 0.002, 0.024, 0xc9c7bf, 'white', 0, 0, 0, 'metal');
  ring(front - 0.2, 0.004, -4.5, 0.022, 0.004, 0x1c1c22, pi / 2);
  line(mid - 0.05, 0.003, -3.2, mid + 0.12, 0.003, -3.05, 0.003, 0xd03a2a);
  // On the shelf: two milk crates with the spare cartons, a bus tub.
  for (const [z, c] of [
    [-3.68, 0x1f4e8c],
    [-4.05, 0xc8392b],
  ]) {
    group(mid + 0.02, 0.39, z, 0, () => {
      for (const s of [-1, 1]) {
        box(0.16 * s, 0.13, 0, 0.012, 0.26, 0.33, c);
        box(0, 0.13, 0.16 * s, 0.33, 0.26, 0.012, c);
      }
      box(0, 0.006, 0, 0.33, 0.012, 0.33, c);
      for (let k = 0; k < 4; k++)
        box(-0.08 + 0.16 * (k % 2), 0.11, -0.08 + 0.16 * (k >> 1), 0.095, 0.2, 0.095, 0xf4f1e6);
    });
  }
  group(mid + 0.02, 0.39, -4.48, 0, () => {
    box(0, 0.07, 0, 0.4, 0.14, 0.38, 0x2a2a2c);
    box(0, 0.141, 0, 0.36, 0.002, 0.34, 0x161618);
  });
  // The rack of washed cups, upside down to drain.
  box(mid + 0.05, top + 0.004, -3.72, 0.3, 0.008, 0.36, 0x3e4a48);
  for (let k = 0; k < 6; k++)
    add(
      'cap',
      mid - 0.04 + 0.13 * (k % 2),
      top + 0.04,
      -3.6 - 0.11 * (k >> 1),
      0.085,
      0.065,
      0.085,
      porcelain,
      'white',
      0,
      0,
      0,
      'porcelain',
    );
  // Dana's job: refilling the sugar pourers. Two done, one with the
  // funnel in it, one empty. The bag, the list, her cup.
  const pz = -4.0;
  for (let k = 0; k < 4; k++) {
    const z = pz - 0.09 * k,
      fill = [0.09, 0.09, 0.05, 0][k];
    pole(front - 0.1, top + 0.06, z, 0.032, 0.12, glass, 'white', 'bottleglass');
    if (fill) pole(front - 0.1, top + 0.003 + fill / 2, z, 0.029, fill, 0xfbfaf6);
    if (k < 2) {
      add('cap', front - 0.1, top + 0.135, z, 0.066, 0.03, 0.066, steel, 'white', 0, 0, 0, 'alloy');
      line(front - 0.1, top + 0.15, z, front - 0.07, top + 0.18, z, 0.005, steel, 'pole', 'white', 'alloy');
    } else
      add('cap', front - 0.1 - 0.1, top + 0.016, z + 0.02 * k, 0.066, 0.03, 0.066, steel, 'white', 0, 0, 0, 'alloy');
  }
  add('cap', front - 0.1, top + 0.15, pz - 0.18, 0.08, 0.06, 0.08, steel, 'white', pi, 0, 0, 'alloy');
  // The four-pound bag, folded open, and what spilled.
  group(back + 0.14, top, pz - 0.2, 0.3, () => {
    box(0, 0.11, 0, 0.13, 0.22, 0.09, 0xf1e9d6);
    box(0, 0.23, 0, 0.13, 0.03, 0.09, 0xe6dcc4, 'white', 0, 0.3);
    box(0, 0.12, 0.046, 0.1, 0.06, 0.001, 0x2563a8);
    pole(0, 0.225, 0, 0.05, 0.005, 0xfbfaf6);
  });
  for (let k = 0; k < 40; k++)
    box(
      front - 0.2 + 0.08 * Math.sin(k * 2.7),
      top + 0.0006,
      pz - 0.15 + 0.07 * Math.cos(k * 1.3),
      0.0012,
      0.0012,
      0.0012,
      0xfdfcf8,
      'white',
      k,
      k * 0.7,
      0,
      'porcelain',
    );
  flatSlip('cfClose', front - 0.16, top + 0.001, pz - 0.42, 0.14, 0xf0e7cf, 0.2);
  pole(front - 0.1, top + 0.004, pz - 0.36, 0.004, 0.12, 0x1b1b1b);
  cup(front - 0.12, pz - 0.6, false, top);
}
// ---- On the fridge: Rui's sample bags, a tray of green beans, a loupe ---
function samples() {
  for (let k = 0; k < 4; k++) {
    const z = -1.72 - 0.12 * k;
    group(mid - 0.12, top, z, 0.08 * Math.sin(k * 2), () => {
      eased(0, 0.052, 0, 0.06, 0.104, 0.09, kraft);
      for (const s of [-1, 1]) box(0.015 * s, 0.115, 0, 0.04, 0.002, 0.087, kraft, 'white', 0, 0, -s * 0.69);
      eased(0, 0.133, 0, 0.011, 0.015, 0.087, 0xb28a55);
      slip('cfBag' + k, 0.0305, 0.06, 0, 0.07, 0xefe3c6, pi / 2, 0, 0, 1.02);
    });
  }
  // The green coffee he brought to show her: flat-sided beans, and one
  // that grew alone in its cherry and came out round.
  group(mid + 0.08, top, -2.5, 0.3, () => {
    box(0, 0.006, 0, 0.2, 0.012, 0.15, 0x2a2622);
    for (let k = 0; k < 46; k++) {
      const x = -0.085 + 0.017 * (k % 10) + 0.004 * Math.sin(k * 3.1),
        z = -0.06 + 0.026 * Math.floor(k / 10) + 0.004 * Math.cos(k * 1.7);
      add('ball', x, 0.016, z, 0.0085, 0.0055, 0.012, k % 5 ? 0xb3b89a : 0xa9ae8c, 'white', 0, k * 0.83);
      line(x, 0.0188, z - 0.004, x, 0.0188, z + 0.004, 0.0006, 0x6d6f58);
    }
    ball(0.019, 0.017, 0.012, 0.0095, 0.008, 0.0095, 0xbabf9f);
    // A brass loupe on a short stand over the tray.
    pole(0.06, 0.04, 0.05, 0.003, 0.06, brass, 'white', 'metal');
    ring(0.04, 0.072, 0.03, 0.016, 0.0025, brass, pi / 2, 0, 'metal');
  });
}
// ---- The regulars' mugs, by the stair door ----------------------------
function mugShelves() {
  for (let r = 0; r < 3; r++) {
    const y = 1.32 + 0.33 * r;
    box(-4.68, y, -6.8, 0.17, 0.022, 1.42, oak, 'wood');
    for (const z of [-6.15, -7.45]) box(-4.68, y - 0.05, z, 0.15, 0.08, 0.016, 0x3a2a1d);
    for (let k = 0; k < 5; k++) {
      const i = r * 5 + k,
        z = -6.27 - 0.27 * k,
        tall = 0.09 + 0.02 * ((i * 7) % 3),
        rad = 0.04 + 0.006 * ((i * 5) % 3);
      const col = [0x2f5d7c, 0xe7dcc4, 0x8c3a2a, 0x3d6b4f, 0xd9a441, 0x1f1f22, 0xc98a6b, 0x6b4d8a][(i * 3) % 8];
      group(-4.68, y + 0.011, z, -pi / 2 + i * 0.029, () => mug(0, 0, 0, rad, tall, col));
      slip('cfMug' + i, -4.594, y - 0.001, z, 0.09, 0xece4cf, pi / 2, 0, 0, 1.04);
    }
  }
}
// ---- The lost-property box, on the floor under the mugs ---------------
function lostBox() {
  group(-4.44, 0, -7.22, 0.15, () => {
    for (const s of [-1, 1]) {
      box(0.2 * s, 0.14, 0, 0.008, 0.28, 0.3, kraft);
      box(0, 0.14, 0.15 * s, 0.4, 0.28, 0.008, kraft);
    }
    solid(0, 0.14, 0, 0.41, 0.28, 0.31);
    box(0, 0.282, 0.2, 0.4, 0.008, 0.1, kraft, 'white', 0, 0.5);
    slip('cfLost', 0, 0.2, 0.156, 0.26, kraft, 0, 0, 0, 1.0);
    // The red glove from the hydrant, a paperback, an umbrella, a scarf.
    group(0.05, 0.27, 0.02, 0.4, () => {
      eased(0, 0, 0, 0.095, 0.027, 0.109, 0xb8231c, 0, 0, 0, 'lit', 'white', 0.36);
      for (let k = 0; k < 4; k++)
        eased(
          -0.033 + 0.022 * k,
          0.002,
          0.075,
          0.021,
          0.019,
          0.064 - 0.006 * Math.abs(k - 1),
          0xb8231c,
          0,
          0,
          0,
          'lit',
          'white',
          0.39,
        );
      eased(0.054, 0.003, 0.018, 0.022, 0.021, 0.062, 0xb8231c, 0.76, 0, 0, 'lit', 'white', 0.36);
    });
    folio(-0.09, 0.238, -0.05, 0.12, 0.025, 0.18, 0x2b4d6b, 0.2);
    group(
      -0.14,
      0.018,
      0.109,
      0,
      () => {
        add(
          loft('cafeUmbrella', [
            [0, 0.007],
            [0.097, 0.012],
            [0.31, 0.031],
            [0.34, 0.027],
            [0.49, 0.049],
            [0.48, 0],
          ]),
          0,
          0,
          0,
          1,
          1,
          1,
          0x20394b,
        );
        pole(0, 0.325, 0, 0.035, 0.028, 0x1c2227);
        add(
          pipe(
            'cafeHook',
            [
              [0, 0.437, 0],
              [0, 0.597, 0],
              [0.022, 0.651, 0],
              [0.056, 0.648, 0],
              [0.071, 0.603, 0],
            ],
            0.011,
          ),
          0,
          0,
          0,
          1,
          1,
          1,
          0x59321e,
        );
      },
      1,
      -0.108,
      -0.083,
    );
    for (let j = 0; j < 3; j++)
      eased(0.099, 0.202 + j * 0.024, -0.064, 0.166, 0.026, 0.128, 0x5a6e3a, j * 0.06, 0, 0, 'lit', 'white', 0.31);
  });
}
// ---- On the bar: the till, the tips, the tab book, the pass ------------
function counter() {
  const t = 1.099;
  // The till, keys to Dana. Its drawer runs out on no sale.
  group(-2.64, t, -5.36, -pi / 2, coffeeRegister);
  // A brass lamp with a green shade at the till end.
  group(-2.86, t, -5.72, 0, () => {
    pole(0, 0.012, 0, 0.06, 0.024, brass, 'white', 'metal');
    pole(0, 0.2, 0, 0.008, 0.38, brass, 'white', 'metal');
    shade(0, 0.34, 0, 0.1, 0.1, 0x1f5a3c);
    ball(0, 0.36, 0, 0.065, 0.065, 0.065, 0xffe2a0, 'white', 'glow');
  });
  // The tip jar, a quarter going in at a touch.
  const jar = { n: 0, since: -9 };
  group(-2.12, t, -5.22, 0, () => {
    pole(0, 0.07, 0, 0.055, 0.14, glass, 'white', 'bottleglass');
    ring(0, 0.14, 0, 0.055, 0.004, glass, pi / 2, 0, 'bottleglass');
    for (let k = 0; k < 7; k++)
      box(
        0.01 * Math.sin(k),
        0.02 + 0.012 * k,
        0.01 * Math.cos(k * 2),
        0.07,
        0.0012,
        0.035,
        k % 3 ? 0x9fb08f : 0xc1cfae,
        'white',
        k * 0.9,
        0.3,
        0.2 * Math.sin(k),
        'petal',
      );
    for (let k = 0; k < 9; k++)
      add(
        'round',
        0.025 * Math.sin(k * 2.2),
        0.006 + 0.002 * k,
        0.025 * Math.cos(k * 2.2),
        0.024,
        0.0017,
        0.024,
        k % 4 ? 0xc9c7bf : 0xb27a4a,
        'white',
        0.3 * k,
        0,
        0,
        'metal',
      );
    slip('cfTips', 0, 0.08, 0.0565, 0.08, 0xe9dcb8, 0, 0, 0, 1.0);
    // Each coin comes to rest on the pile. Keep it there when the next
    // quarter goes in, and leave the jar alone until the last one settles.
    const coins = Array.from({ length: 5 }, (_, k) =>
      animateParts(
        0,
        0.2,
        0,
        (m) => {
          if (jar.n <= k) {
            m.makeScale(0.001, 0.001, 0.001).setPosition(0, -0.19, 0);
            return true;
          }
          const age = now() - jar.since,
            s = Math.min(1, age / 0.35),
            drop = 0.23 - k * 0.0017;
          m.makeRotationX(2 * pi * (s - 1));
          m.setPosition(0.014 + 0.004 * Math.cos(k * 2), 0.05 - drop * s * s, 0.004 * Math.sin(k * 2));
          return s === 1;
        },
        () => add('round', 0, 0.2, 0, 0.024, 0.0017, 0.024, 0xc9c7bf, 'white', 0, 0, 0, 'metal'),
      ),
    );
    const ready = () => jar.n < coins.length && (!jar.n || coins[jar.n - 1].asleep) && now() - jar.since > 0.5;
    touch(
      0,
      0.12,
      0,
      0.09,
      1.5,
      'Drop a quarter in',
      (audio) => {
        if (!ready()) return;
        jar.since = now();
        coins[jar.n++].asleep = false;
        audio.coffee?.('coin', jar.n);
      },
      ready,
    );
  });
  // A tin of biscuits for the regulars' dogs, the list taped on.
  group(-2.13, t, -5.62, 0, () => {
    pole(0, 0.075, 0, 0.065, 0.15, 0xc8b27a, 'white', 'metal');
    pole(0, 0.155, 0, 0.067, 0.012, 0x8e2a22, 'white', 'metal');
    slip('cfDogs', 0, 0.075, 0.066, 0.075, 0xf4ecd6, 0, 0, 0, 1.0);
  });
  // The tab book, open, with its pencil.
  group(-2.9, t, -4.98, 0.2, () => {
    box(0, 0.004, 0, 0.16, 0.008, 0.21, 0x6b2a22);
    flatSlip('cfTabs', 0, 0.0085, 0, 0.145, 0xf2ead3);
    line(-0.05, 0.012, 0.09, 0.06, 0.012, 0.05, 0.003, 0xe0b23a);
  });
  // Four paper cups on the pass, each with a name.
  [-2.24, -2.35, -2.46, -2.88].forEach((z, i) => {
    group(-2.02, t, z, pi / 2 + 0.2 * Math.sin(i * 3), () => {
      add(
        loft('toGoCup', [
          [0, 0],
          [0, 0.032],
          [0.11, 0.041],
          [0.11, 0.039],
          [0.006, 0.03],
          [0.006, 0],
        ]),
        0,
        0,
        0,
        1,
        1,
        1,
        0xf4efe4,
      );
      ring(0, 0.11, 0, 0.041, 0.002, 0xf4efe4, pi / 2);
      add('round', 0, 0.096, 0, 0.076, 0.001, 0.076, 0x553222);
      add(
        loft('cupBand', [
          [0.018, 0.034],
          [0.081, 0.039],
        ]),
        0,
        0,
        0,
        1,
        1,
        1,
        0xd6b384,
      );
      tag('cfCup' + i, 0, 0.05, 0.0385, 0.049);
    });
  });
}
export function coffeeBar() {
  machineWorks();
  fridge();
  samples();
  sink();
  mugShelves();
  lostBox();
  counter();
}
