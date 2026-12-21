import { baysFor, divisions, roofRun, units, dressing, hung, romanSpacing } from './addresses.js';
import { add, box, line, plane, solid, group, pi, ring, ball, pole, point } from './render.js';
import { touch, touchAt } from './touch.js';
import { slide } from './works.js';
import { footing } from './homes/answers.js';

const brass = 0xb38851,
  coal = 0x302e2c;
function airConditioner(id) {
  const enamel = [0xede0bd, 0xbbbcb4, 0xe8e8dc, 0xd3c9b6][id % 4];
  const w = 0.762;
  // Galvanized case, side vents and a pair of street brackets bolted
  // to the stone. The room end projects just past the window stool.
  box(0, 0.679, 0.096, w - 0.064, 0.395, 0.672, 0x343837);
  for (const s of [-1, 1]) {
    box(0, 0.679 + s * 0.152, 0.096, w, 0.096, 0.677, 0xa4a29b);
    box(s * 0.375, 0.679, -0.036, 0.012, 0.21, 0.413, 0xa4a29b);
    box(s * 0.375, 0.679, 0.416, 0.012, 0.21, 0.037, 0xa4a29b);
    for (let j = 0; j < 10; j++)
      box(s * 0.372, 0.68, 0.17 + 0.025 * j, 0.026, 0.213, 0.012, 0x999991, 'white', s * 0.42);
    line(0.276 * s, 0.221, 0.028, 0.276 * s, 0.479, 0.381, 0.014, coal);
    box(0.276 * s, 0.472, 0.251, 0.038, 0.013, 0.397, coal);
    const x = 0.511 * s;
    box(x, 0.682, 0, 0.261, 0.413, 0.034, 0x817a69);
    for (let k = -5; k <= 5; k++) {
      box(x + k * 0.022, 0.685, -0.015, 0.009, 0.39, 0.036, 0xc2b9a2);
    }
    for (const a of [-1, 1]) box(x, 0.683 + a * 0.19, -0.025, 0.279, 0.026, 0.04, enamel);
  }
  box(0, 0.688, 0.438, 0.69, 0.334, 0.015, coal);
  for (let k = -7; k <= 7; k++) box(0, 0.686 + k * 0.022, 0.451, 0.713, 0.009, 0.021, 0xbcb8aa, 'white', 0, -0.25);
  box(0, 0.68, -0.243, w + 0.013, 0.405, 0.076, enamel);
  box(0, 0.686, -0.284, 0.711, 0.327, 0.013, 0x514f46);
  for (let k = 0; k < 10; k++) {
    box(0.071, 0.543 + 0.018 * k, -0.296, 0.551, 0.01, 0.013, enamel);
  }
  for (let k = 0; k < 5; k++) box(0, 0.744 + 0.02 * k, -0.3, 0.695, 0.009, 0.027, enamel, 'white', 0, 0.37);
  for (const x of [-0.203, 0.068]) box(x, 0.784, -0.301, 0.008, 0.104, 0.024, enamel);
  box(-0.286, 0.625, -0.296, 0.138, 0.193, 0.019, 0xb7ad96);
  for (let k = 0; k < 2; k++) {
    const y = 0.582 + 0.085 * k;
    ring(-0.285, y, -0.31, 0.034, 0.002, coal);
    add('pole', -0.285, y, -0.321, 0.054, 0.033, 0.054, enamel, 'white', pi / 2);
    box(-0.285, y, -0.339, 0.01, 0.045, 0.003, coal, 'white', 0, 0, 0.77 - k * 1.61);
  }
  box(0.247, 0.564, -0.304, 0.091, 0.021, 0.005, 0x50493b);
  box(0.27, 0.564, -0.308, 0.036, 0.008, 0.002, 0xa6945d);
  // Duplex outlet and a loop of cloth covered flex passing under the stool.
  box(-0.464, 0.242, -0.149, 0.087, 0.122, 0.029, 0xd3c6ae);
  for (const y of [0.216, 0.269]) {
    ball(-0.464, y, -0.164, 0.051, 0.047, 0.007, enamel);
    for (const s of [-1, 1]) box(-0.464 + 0.009 * s, y, -0.169, 0.004, 0.012, 0.004, coal);
  }
  box(-0.464, 0.216, -0.187, 0.055, 0.039, 0.049, 0x5b5243);
  const cable = [
    [-0.326, 0.52, -0.276],
    [-0.33, 0.489, -0.38],
    [-0.344, 0.419, -0.4],
    [-0.359, 0.25, -0.354],
    [-0.383, 0.133, -0.303],
    [-0.416, 0.095, -0.266],
    [-0.457, 0.092, -0.234],
    [-0.475, 0.147, -0.219],
    [-0.464, 0.216, -0.204],
  ];
  for (let j = 1; j < cable.length; j++) line(...cable[j - 1], ...cable[j], 0.006, 0x423c35);
  solid(0, 0.681, -0.17, 0.775, 0.411, 0.329);
}
function hangings(key, tint, k, id) {
  const light = key === 'linen';
  if (key === 'curtain' || light) {
    for (const s of [-1, 1]) {
      const x = s * (0.707 + (k % 2 === 0 ? 0.033 : 0));
      add(
        'drape',
        x,
        light ? 1.499 : 1.431,
        -0.478,
        light ? 0.278 : 0.392,
        light ? 2.32 : 2.58,
        0.46,
        light ? 0xf6e0be : tint,
        'velvet',
      );
      for (let j = -2; j <= 2; j++) ring(x + 0.057 * j, 2.735, -0.478, 0.041, 0.006, brass, 0, pi / 2);
      ball(s * 0.909, 2.735, -0.478, 0.089, 0.062, 0.062, brass);
      box(s * 0.822, 2.73, -0.298, 0.023, 0.034, 0.37, brass);
    }
    line(-0.926, 2.735, -0.478, 0.926, 2.735, -0.478, 0.019, coal);
  } else if (key !== 'bare') {
    const slats = key === 'blind',
      roll = key === 'roller';
    const count = hung(id, k),
      height = count * 0.031;
    const col = slats ? (id % 2 ? 0xe4d9bf : 0x957258) : roll ? 0xf2ddac : tint;
    box(0, 2.566, -0.242, 1.406, 0.075, 0.092, col);
    for (const s of [-1, 1]) {
      box(s * 0.689, 2.566, -0.242, 0.031, 0.08, 0.098, 0x766554);
      line(s * 0.689, 2.565, -0.292, s * 0.689, 2.565, -0.296, 0.007, brass);
    }
    if (roll) {
      box(0, 2.519 - height * 0.5, -0.223, 1.247, height, 0.009, col, 'velvet');
      box(0, 2.509 - height, -0.223, 1.269, 0.025, 0.02, 0x967457);
      line(0, 2.5 - height, -0.223, 0, 2.383 - height, -0.223, 0.004, brass);
      ring(0, 2.359 - height, -0.223, 0.023, 0.004, brass);
    } else if (slats) {
      for (let j = 0; j < count; j++)
        box(0, 2.5 - j * 0.031, -0.225, 1.241, 0.008, 0.049, col, 'white', 0, 0.53);
      box(0, 2.5 - height, -0.225, 1.242, 0.031, 0.046, col);
      // Tapes straddle the slats so both faces of the blind are supported.
      for (const x of [-0.465, 0.465])
        for (const z of [-0.251, -0.199])
          box(x, 2.506 - height * 0.5, z, 0.018, height + 0.043, 0.006, 0xb99a70);
    } else {
      const spacing = romanSpacing(id, k);
      for (let j = 0; j < 3 + Math.floor(count / 6); j++) {
        box(0, 2.52 - spacing * j, -0.215 + j * 0.011, 1.264, 0.131, 0.024, col, 'velvet', 0, -0.13);
        line(
          -0.632,
          2.46 - spacing * j,
          -0.212 + j * 0.011,
          0.632,
          2.46 - spacing * j,
          -0.212 + j * 0.011,
          0.015,
          col,
        );
      }
    }
    const y = 1.747 - (k % 2) * 0.254;
    line(0.6, 2.55, -0.244, 0.595, y, -0.252, 0.0035, 0xb2a993);
    add('cap', 0.595, y, -0.252, 0.026, 0.063, 0.026, brass);
  }
}
// The facade stays solid for walking. From the room, reach out through a
// raised sash for objects on the outer sill or the fire escape beside it.
const openingsByBay = new Map();
export function windowReach(id, level, bay, ...args) {
  const item = touch(...args);
  const opening = openingsByBay.get([id, level, bay].join('/'));
  if (!opening) return item;
  const { at, state } = opening;
  // Bias the prompt toward the side the object is on, inside the jamb.
  const hand = at.clone();
  hand.z += Math.max(-0.43, Math.min(0.43, item.at.z - at.z));
  touchAt(hand, 0.19, 1.65, () => item.title, item.use,
    () => state.s > 0.9 && (!item.available || item.available()));
  return item;
}

export function apartmentWindows(id, level, accent) {
  const color = [0xf1e4ca, 0xc3b299, 0xf8ebd5, 0xf2e7d6, 0xf3dec0, 0x584436, 0xf5e8d7, 0xe1d6bd][
    (id + level - 1) % 8
  ];
  const style = dressing[level - 1][id];
  const openings = baysFor(id, level),
    attic = level === 3 && roofRun(id);
  // Stepped baseboard, quarter-round and a thin picture rail.
  for (const [y, h, d] of [
    [0.09, 0.18, 0.046],
    [0.027, 0.052, 0.076],
    [0.163, 0.032, 0.06],
    [0.186, 0.012, 0.037],
    [2.91, 0.104, 0.097],
    [2.842, 0.033, 0.062],
  ])
    if (!attic || y < 2) {
      box(0, y, -0.129 - d / 2, 9.77, h, d, color);
      if (y < 1) solid(0, y, -0.129 - d / 2, 9.77, h, d);
    }

  for (const [k, x] of openings.entries())
    group(x, 0, 0, 0, () => {
      const ac = !!(units[id][level - 1] & (1 << k));
      const bottom = ac ? 0.882 : 0.441,
        center = 1.48;
      const [upper, lower] = divisions(id, level, k);
      const top = 2.52;
      for (const s of [-1, 1]) {
        box(s * 0.66, center, 0.018, 0.083, 2.128, 0.237, coal);
        box(s * 0.654, center, -0.076, 0.076, 2.064, 0.084, color);
        box(s * 0.696, center, -0.167, 0.097, 2.216, 0.098, color);
        box(s * 0.725, center, -0.217, 0.028, 2.246, 0.038, color);
        box(s * 0.662, center, -0.212, 0.024, 2.139, 0.019, color);
      }
      box(0, 2.563, -0.16, 1.468, 0.109, 0.126, color);
      box(0, 2.625, -0.184, 1.532, 0.032, 0.139, color);
      box(0, 0.379, -0.164, 1.384, 0.102, 0.091, color);
      box(0, 0.432, -0.13, 1.521, 0.058, 0.458, color);
      box(0, 0.458, -0.345, 1.534, 0.027, 0.039, color);
      solid(0, 0.424, -0.221, 1.531, 0.098, 0.286);
      // Double-hung. The upper sash is the outer one and keeps the outer
      // half of the meeting rail; the lower one carries the inner half, the
      // catch and the two lifts, and goes up inside it on its cords. Where
      // a summer unit sits in the opening the lower sash stays put on it.
      const rail = (y, h, outer = true, inner = true) => {
        if (outer) box(0, y, 0.054, 1.266, h, 0.064, coal);
        if (inner) box(0, y, -0.045, 1.268, h, 0.106, color);
      };
      const bars = (n, y, Y) => {
        for (const u of n === 6 ? [-0.205, 0.205] : n === 2 ? [0] : [])
          box(u, (y + Y) * 0.5, 0.018, 0.026, Y - y, 0.074, color);
        if (n === 6) box(0, (y + Y) * 0.5, 0.022, 1.264, 0.031, 0.076, color);
      };
      const glass = (y, Y) => plane(0, (y + Y) * 0.5, 0, 1.278, Y - y, 0xffffff, 'white', pi, 0, 0, 'frontage');
      const lifts = () => {
        for (const s of [-1, 1]) {
          box(0.416 * s, bottom + 0.073, -0.108, 0.092, 0.018, 0.042, brass);
          box(0.416 * s, bottom + 0.08, -0.13, 0.098, 0.018, 0.006, brass);
        }
      };
      rail(top, 0.057);
      bars(upper, center, top);
      if (ac) {
        rail(center, 0.063);
        rail(bottom + 0.032, 0.062);
        glass(bottom, top);
        bars(lower, bottom, center);
        box(0, 1.911, -0.065, 1.248, 0.054, 0.076, color);
        airConditioner(id);
        lifts();
      } else {
        rail(center, 0.063, true, false);
        glass(center, top);
        // Where the street comes in when it stands open (sound.js, 'air').
        const mouth = point(0, 0.9, -0.2);
        // A part that moves casts no soft shade where it rests, so the
        // shut sash's rails are entered by hand: the sill keeps its dark line.
        footing(0, center, -0.045, 1.268, 0.063, 0.106);
        footing(0, bottom + 0.032, 0.054, 1.266, 0.062, 0.064);
        footing(0, bottom + 0.032, -0.045, 1.268, 0.062, 0.106);
        const sash = slide(
          0,
          bottom,
          0,
          [0, 0.62, -0.012],
          {
            title: ['Raise the sash', 'Lower the sash'],
            sound: 'none',
            kind: 'sash',
            time: 0.9,
            reach: 1.7,
            range: 12,
            then: (up, audio) => {
              audio.fixture('sash', up);
              audio.fixture('air', up, [mouth.x, mouth.y, mouth.z]);
            },
          },
          () => {
            rail(center, 0.063, false, true);
            rail(bottom + 0.032, 0.062);
            glass(bottom, center);
            bars(lower, bottom, center);
            box(0, 1.522, -0.066, 0.082, 0.022, 0.04, brass);
            box(0.029, 1.541, -0.063, 0.086, 0.018, 0.023, brass, 'white', 0.259);
            lifts();
          },
        );
        openingsByBay.set([id, level, k].join('/'), { at: point(0, 0.76, -0.15), state: sash.state });
      }
      if (!attic) hangings(style, accent, k, id);
    });
}
