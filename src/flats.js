import { vessel } from './assets/miniatures.js';
import { loft } from './assets/profiles.js';
import { bathroom, bathtub } from './homes/plumbing.js';
import { flatWashroom } from './homes/washroom.js';
import { galleyDetails, headboard } from './homes/supper.js';
import { second } from './homes/editions.js';
import { box, wall, add, plane, pole, ring, line, group, pi, ball, canvas, solid } from './render.js';
import { baseUnit, icebox, kettleSteam, range, taps, wallUnit } from './homes/fixtures.js';
import { carcass, drawer, lost, spot } from './homes/handy.js';
import { larder, stand } from './homes/larder.js';
import { mover, swing, lightSwitch } from './works.js';
import { brass, iron, cream, label, glow, green } from './block.js';
import { volume } from './reading.js';
import { smallFlat4446 } from './small/44-46.js';
import { wallsInFlat } from './walls-in/flats.js';

const oak = 0xbe8652,
  tin = 0xb4b6b3,
  ink = 0x292527;
const china = 0xf7e4c8,
  blue = 0x1b455e;
const half = pi / 2;
// Each resident has a place to work, and
// somewhere to sit. Angles are measured relative to the window wall.
export const studios = [
  // desk x,z,yaw   equipment x,z,yaw   seating x,z,yaw,scale
  [3.91, -2.01, half, -3.51, -1.34, half, -1.92, -2.15, pi, 0.71],
  [-2.6, -1.125, 0, -4.31, -3.03, half, 2.62, -2.2, -half, 0.92],
  [-2.71, -1.64, 0, -4.19, -3.49, 1.25, 3.26, -1.06, pi, 0.81],
  [-3.97, -2.04, -half, -2.31, -0.88, pi, 3.89, -2.21, -half, 0.86],
  [2.39, -1.59, 0, -4.313, -1.86, half, -2.26, -3.95, 0, 0.86],
  [-2.22, -1.38, 0, -4.43, -2.83, half, 2.66, -3.93, 0, 0.77],
  [3.98, -2.06, half, -4.33, -1.95, half, -2.06, -1.054, pi, 0.83],
  [-1.32, -1.298, 0, -4.36, -2.28, half, 3.93, -2.73, -half, 0.77],
];
export function workroom(id, build) {
  const [x, z, yaw] = studios[id];
  group(x, 0, z, yaw, () => group(2.71, 0, 1.64, 0, build));
}
function cup(x, y, z, c) {
  vessel(x, y, z, 0.046, 0.1, c, 'mug', 'porcelain');
  pole(x, y + 0.085, z, 0.041, 0.003, 0x502c17);
  ring(x + 0.048, y + 0.06, z, 0.029, 0.005, c);
}
function galley(id, s, accent) {
  // Wet services share a wall. The galley faces the living room and the
  // bathroom opens onto the entrance hall alongside the kitchen.
  const edge = [1.57, 1.32, 1.625, 1.745, 1.246, 1.64, 1.52, 1.37][id];
  const len = 4.85 - edge,
    mid = edge + len / 2;
  const z = [-5.694, -5.463, -5.804, -5.481, -5.77, -5.745, -5.6, -5.84][id];
  const d = 7.88 + z;
  const trim = id % 3 === 0 ? 0x8c4d32 : id % 3 === 1 ? 0x3d5247 : 0xc5ad87;
  wall(mid * s, 1.5, z, len, 3, 0.126, 0xd7c4a5);
  wall(edge * s, 1.5, z - 0.293, 0.117, 3, 0.605, 0xb99c76);
  wall(edge * s, 1.5, z - d + 0.23, 0.117, 3, 0.477, 0xb99c76);
  box(edge * s, 2.69, z - d / 2, 0.127, 0.62, d, 0xb99c76);
  for (const a of [0.608, d - 0.469]) box(s * edge, 1.21, z - a, 0.165, 2.42, 0.071, trim);
  // The bathroom door stands open against the bath side; its switch is
  // inside by the latch.
  const gap = d - 1.077;
  swing(
    s * edge,
    0,
    z - 0.645,
    -s * 1.55,
    {
      open: true,
      title: ['Open the door', 'Close the door'],
      kind: 'door',
      time: 0.6,
      range: 12,
      shut: [s * edge, 1.17, z - 0.645 - gap / 2, 0.05, 2.34, gap],
    },
    () => {
      box(s * edge, 1.17, z - 0.645 - gap / 2, 0.038, 2.34, gap - 0.006, trim);
      for (const f of [-1, 1]) {
        for (const [y, ph] of [
          [1.66, 0.82],
          [0.62, 0.8],
        ])
          box(s * edge + f * 0.021, y, z - 0.645 - gap / 2, 0.006, ph, gap * 0.7, trim);
        line(s * edge + f * 0.02, 1.0, z - 0.645 - gap + 0.075, s * edge + f * 0.05, 1.0, z - 0.645 - gap + 0.075, 0.013, brass);
        ball(s * edge + f * 0.055, 1.0, z - 0.645 - gap + 0.075, 0.05, 0.05, 0.05, brass);
      }
    },
  );
  lightSwitch(s * (edge + 0.0585), 1.32, z - d + 0.24, (s * pi) / 2, { into: 1.2, within: 1.4 });
  const tubX = (4.85 - 0.51) * s;
  bathroom(second[id], s, (mid - 0.623) * s, (mid + 0.141) * s, tubX, mid * s, z - d / 2, len, d, true);
  flatWashroom((mid - 0.623) * s, tubX, s, accent, second[id]);
  // Exposed copper riser and ceramic cross handles above the bath.
  const { outlet, basin } = bathtub(tubX, z - d / 2, s, d - 0.277, 1, id);
  line(tubX, 0.47, -7.77, tubX, 2.211, -7.77, 0.014, tin);
  line(tubX, 2.211, -7.77, tubX, 2.211, -7.458, 0.014, tin);
  add('cap', tubX, 2.166, -7.431, 0.19, 0.088, 0.19, tin, 'white', -0.301);
  for (const a of [-1, 1]) line(tubX + s * a * 0.161, 0.717, -7.83, tubX + s * a * 0.161, 0.717, -7.689, 0.023, tin);
  taps(
    tubX,
    0.585,
    outlet,
    0.585 - basin,
    [-1, 1].map((a) => [
      tubX + s * a * 0.161,
      0.717,
      -7.668,
      () => {
        for (let j = 0; j < 2; j++)
          box(tubX + s * a * 0.161, 0.717, -7.668, j ? 0.016 : 0.092, j ? 0.092 : 0.016, 0.032, china);
        ball(tubX + s * a * 0.161, 0.717, -7.648, 0.021, 0.021, 0.022, a < 0 ? 0x9a3429 : blue);
      },
      a * s < 0 ? 'hot tap' : 'cold tap',
      1.6,
      'z',
    ]),
    'bath',
    0.011,
  );
  line(tubX, 0.59, -7.764, tubX, 0.59, outlet, 0.024, tin);
  pole(tubX, 0.584, outlet, 0.024, 0.046, tin);
  // The curtain runs the length of the bath on its rings.
  const rail = spot(tubX - s * 0.454, 2.42, z - d / 2);
  mover(
    tubX - s * 0.454,
    1.433,
    z - 0.15,
    (m, k) => m.makeScale(1, 1, 1 + k * ((d - 0.42) / 0.53 - 1)),
    {
      title: ['Draw the curtain', 'Pull the curtain back'],
      kind: 'curtain',
      sound: 'cloth',
      time: 0.7,
      range: 9,
      then: (on, audio) => audio.fixture('rings', on, rail),
    },
    () => {
      for (let k = 0; k < 9; k++) {
        const u = 0.187 + k * 0.059;
        add('drape', tubX - s * 0.454, 1.433, z - u, 0.19, 1.965, 0.102, accent, 'velvet', 0, half);
        ring(tubX - s * 0.454, 2.421, z - u, 0.044, 0.006, tin, 0, 0);
      }
    },
  );
  line(tubX - s * 0.454, 2.44, z, tubX - s * 0.454, 2.44, -7.87, 0.023, brass);
  for (let k = 0; k < 3; k++) {
    const h = 0.166 + 0.072 * Math.cos(k * 5);
    pole(
      tubX + 0.263 * s,
      0.433 + h / 2,
      z - d / 2 + (d - 0.277) * 0.286 + (0.13 - k * 0.13),
      0.048,
      h,
      [green, blue, 0xac6642][k],
    );
    pole(
      tubX + 0.263 * s,
      0.448 + h,
      z - d / 2 + (d - 0.277) * 0.286 + (0.13 - k * 0.13),
      0.024,
      0.034,
      china,
    );
  }
  ball(mid * s, 2.836, z - d / 2, 0.389, 0.22, 0.389, cream, 'white', 'glow');
  const c = trim;
  const key = second[id];
  const fridge = (4.85 - 0.343) * s;
  solid(fridge, 0.971, z + 0.417, 0.642, 1.94, 0.664);
  icebox(
    key,
    fridge,
    z + 0.417,
    0.642,
    0.664,
    s,
    c,
    [
      [0.684, 1.26],
      [1.638, 0.59],
    ],
    (k, front) => {
      const [y, h] = k ? [1.638, 0.59] : [0.684, 1.26];
      add('appliance', fridge, y, front + 0.03, 0.642, h - 0.012, 0.06, china);
      box(fridge - s * 0.219, y + 0.053, front + 0.074, 0.028, h * 0.436, 0.03, tin);
      if (!k) return;
      for (let j = 0; j < 3; j++) {
        const x = fridge + 0.081 * s * j,
          y = 1.734 - 0.138 * j;
        plane(x, y, front + 0.061, 0.096, 0.115, cream, 'print' + ((id + 2 * j) % 8), 0, 0, (j - 1) * 0.109, 'sign');
        ball(x, y + 0.041, front + 0.064, 0.023, 0.024, 0.018, accent);
      }
    },
    1.45,
    id * 5,
  );
  const g = (len - 0.719) / 4;
  galleyDetails(id, s, edge, z, g);
  headboard(id, second[id], accent);
  // Four cabinets under the worktop: drawers, the range, the sink and a
  // cupboard of pans. Each keeps the solid of the old block.
  const front = z + 0.7;
  const pull = (x, y, z, door) =>
    door ? box(x, y, z + 0.012, 0.022, 0.12, 0.024, brass) : box(x, y, z + 0.012, 0.17, 0.018, 0.024, brass);
  for (let j = 0; j < 4; j++) {
    const x = s * (edge + (j + 0.5) * g);
    solid(x, 0.452, z + 0.398, g - 0.012, 0.894, 0.608);
    if (j === 1) {
      carcass(x, 0.452, z + 0.398, g - 0.012, 0.894, 0.608, c, 'wood');
      // The range: a strip of knobs over a door that falls open.
      box(x, 0.777, z + 0.726, g, 0.11, 0.049, iron);
      box(x, 0.09, z + 0.726, g, 0.03, 0.049, iron);
      for (const a of [-1, 1]) box(x + a * (g / 2 - 0.022), 0.41, z + 0.726, 0.044, 0.62, 0.049, iron);
      const pot = [x + g * 0.244, z + 0.541];
      range(
        key,
        x,
        0.452,
        z + 0.398,
        g - 0.012,
        0.894,
        0.608,
        z + 0.751,
        0.105,
        0.722,
        [pot, [x - g * 0.244, z + 0.541], [x - g * 0.244, z + 0.261]],
        0.965,
        [1, -1, 0].map((k) => [x + 0.123 * k, 0.784]),
        (f) => {
          box(x, 0.4135, f - 0.022, g - 0.088, 0.615, 0.044, iron);
          box(x, 0.43, f + 0.002, g - 0.15, 0.3, 0.006, ink);
          box(x, 0.66, f + 0.04, g - 0.146, 0.026, 0.03, tin);
          for (const a of [-1, 1]) box(x + a * (g / 2 - 0.12), 0.66, f + 0.018, 0.02, 0.02, 0.03, tin);
        },
        (kx, ky, f) => {
          ball(kx, ky, f + 0.012, 0.053, 0.051, 0.043, tin);
          box(kx, ky + 0.016, f + 0.034, 0.006, 0.018, 0.004, ink);
        },
        kettleSteam(pot[0], 1.03, pot[1]),
        id,
      );
    } else
      baseUnit(
        key,
        j === 0 ? 'drawers' : j === 2 ? 'sink' : 'door',
        x,
        // The bowl hangs inside the sink's cabinet, so its carcass stops beneath it.
        j === 2 ? 0.38 : 0.452,
        z + 0.398,
        g - 0.012,
        j === 2 ? 0.76 : 0.894,
        0.608,
        c,
        'wood',
        front,
        0.075,
        0.826,
        g - 0.054,
        c,
        j === 2 ? -s : s,
        pull,
        id * 4 + j,
      );
    if (j === 2) galleySink(x, z, g, c);
    else box(x, 0.913, z + 0.399, g, 0.067, 0.688, china, 'stone');
    if (j === 1) {
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          pole(x + a * g * 0.244, 0.957, z + 0.401 + b * 0.14, g * 0.191, 0.014, iron);
          ring(x + a * g * 0.244, 0.965, z + 0.401 + b * 0.14, g * 0.127, 0.006, tin, half);
        }
      pole(x + g * 0.244, 0.995, z + 0.541, 0.128, 0.061, iron);
      box(x + g * 0.244, 0.999, z + 0.741, 0.033, 0.029, 0.219, oak);
    }
    if (j === 2) {
      // The tap stands at the back of the worktop and its spout ends over
      // the middle of the bowl. One cross-head valve beside the swan neck.
      const sz = z + 0.4;
      pole(x, 0.958, z + 0.157, 0.021, 0.024, tin, 'white', 'metal');
      line(x, 0.951, z + 0.157, x, 1.218, z + 0.157, 0.011, tin, 'pole', 'white', 'metal');
      line(x, 1.218, z + 0.157, x, 1.262, z + 0.2, 0.011, tin, 'pole', 'white', 'metal');
      line(x, 1.262, z + 0.2, x, 1.262, sz - 0.043, 0.011, tin, 'pole', 'white', 'metal');
      line(x, 1.262, sz - 0.043, x, 1.218, sz, 0.011, tin, 'pole', 'white', 'metal');
      line(x, 1.218, sz, x, 1.163, sz, 0.011, tin, 'pole', 'white', 'metal');
      pole(x, 1.158, sz, 0.0135, 0.014, tin, 'white', 'metal');
      for (const [jy, jz] of [[1.218, z + 0.157], [1.262, z + 0.2], [1.262, sz - 0.043], [1.218, sz]])
        ball(x, jy, jz, 0.0225, 0.0225, 0.0225, tin, 'white', 'metal');
      const vx = x - 0.09 * s;
      pole(vx, 0.972, z + 0.157, 0.013, 0.03, tin);
      taps(x, 1.15, sz, 1.15 - galleyBowl.floor, [
        [
          vx,
          0.99,
          z + 0.157,
          () => {
            pole(vx, 0.995, z + 0.157, 0.009, 0.02, tin);
            for (const r of [0, half]) box(vx, 1.006, z + 0.157, 0.075, 0.012, 0.012, china, 'white', r);
          },
        ],
      ]);
    }
    if (j === 0) cup(x, 0.946, z + 0.426, accent);
    if (j === 3) {
      box(x, 0.963, z + 0.413, g * 0.804, 0.044, 0.371, oak, 'wood', 0.044);
      for (let k = 0; k < 3; k++)
        ball(
          x + 0.093 * (k - 1),
          1.047,
          z + 0.39 + 0.067 * Math.cos(k * 3),
          0.119,
          0.121,
          0.102,
          id % 2 ? 0xc6a43e : 0xab3924,
        );
    }
    if (j % 2 || id % 2)
      wallUnit(
        key,
        j < 2 ? 'dishes' : 'dry',
        x,
        1.948,
        z + 0.228,
        g - 0.014,
        0.696,
        0.336,
        c,
        'white',
        z + 0.392,
        g - 0.055,
        0.611,
        c,
        -1,
        (x, y, z) => ball(x, y, z, 0.038, 0.038, 0.033, brass),
        id * 4 + j,
      );
    else
      for (let row = 0; row < 2; row++) {
        const y = 1.656 + row * 0.342;
        box(x, y, z + 0.216, g, 0.034, 0.273, oak, 'wood');
        for (let k = -1; k <= 1; k++) {
          const h = 0.159 + 0.067 * Math.cos(id + k);
          pole(x + k * 0.145, y + h / 2 + 0.017, z + 0.215, 0.061, h, [blue, 0xc26934, green][k + 1]);
          pole(x + k * 0.145, y + h + 0.028, z + 0.215, 0.062, 0.021, tin);
        }
      }
  }
}
function newel(x, z, id) {
  solid(x, 0.279, z, 0.494, 0.553, 0.546);
  carcass(x, 0.279, z, 0.494, 0.553, 0.546, oak, 'wood');
  // Four drawers: the top one keeps letters and photographs, the rest clothes.
  const stock = larder(second[id]).chest;
  for (let k = 0; k < 4; k++)
    drawer(
      x,
      0.084 + 0.129 * k,
      z + 0.267,
      0.457,
      0.113,
      0.48,
      0xa16c42,
      'wood',
      { kind: 'drawer', title: ['Open the drawer', 'Close the drawer'], front: 0.028 },
      (w, d) => stand(stock[k] ?? [], w, d, id * 5 + k),
      (px, py, pz) => ball(px, py, pz + 0.016, 0.04, 0.04, 0.027, brass),
    );
  lost(x, z - 0.36, 0.4, 0.1, id * 19 + 3, 2);
  pole(x, 0.711, z, 0.018, 0.322, brass);
  const foot = loft('newelFoot', [
    [0, 0],
    [0, 0.117],
    [0.012, 0.122],
    [0.022, 0.107],
    [0.03, 0.067],
    [0.051, 0.026],
    [0.058, 0.018],
    [0.058, 0],
  ]);
  add(foot, x, 0.556, z, 1, 1, 1, brass);
  const shade = loft(
    'bedside',
    [
      [0, 0.178],
      [0.009, 0.18],
      [0.234, 0.096],
      [0.246, 0.096],
      [0.246, 0.092],
      [0.234, 0.092],
      [0.009, 0.176],
      [0, 0.174],
      [0, 0.178],
    ],
    32,
  );
  add(shade, x, 0.779, z, 1, 1, 1, id % 3 ? china : green);
  ring(x, 0.781, z, 0.177, 0.004, brass, pi / 2);
  for (let j = 0; j < 3; j++) {
    const a = (2 * pi * j) / 3;
    line(x, 0.846, z, x + 0.17 * Math.cos(a), 0.789, z + 0.17 * Math.sin(a), 0.003, brass);
  }
  ball(x, 0.784, z, 0.094, 0.081, 0.094, cream, 'white', 'glow');
  glow(x, 0.771, z, 0.431);
}
export function flat(id, accent, plaster) {
  smallFlat4446(id, 1);
  wallsInFlat(id, 1);
  const s = id % 2 ? -1 : 1;
  galley(id, s, accent);
  // Each bed has its own relationship to the living space. Full walls
  // have hall entrances, the slatted screens can be approached on both sides.
  const x = -s * 3.058;
  const w = [3.67, 2.626, 2.9, 3.746, 2.74, 3.312, 3.521, 2.851][id];
  if ([0, 3, 5, 6].includes(id)) {
    wall(-s * (4.84 - w / 2), 1.493, -4.737, w, 2.986, 0.13, plaster);
    if (id === 0) {
      box(x, 1.591, -4.647, 2.649, 1.61, 0.105, ink);
      plane(x, 1.594, -4.589, 2.544, 1.501, 0xffffff, 'neighbours', 0, 0, 0, 'cinema');
      for (const k of [-1, 1])
        add('drape', x + k * 1.431, 1.43, -4.533, 0.396, 2.85, 0.342, accent, 'velvet');
    } else {
      box(x, 1.681, -4.654, 1.183, 1.456, 0.059, oak, 'wood');
      plane(x, 1.681, -4.621, 1.06, 1.341, cream, 'print' + id, 0, 0, 0, 'sign');
    }
  } else if (id === 1 || id === 7) {
    for (let k = 0; k < 15; k++)
      wall(-s * (4.831 - k * 0.176), 1.436, -4.773, 0.073, 2.872, 0.14, oak, 'wood');
    box(-s * 3.559, 2.866, -4.773, 2.679, 0.116, 0.178, oak, 'wood');
  } else {
    wall(x, 0.514, -4.811, 2.564, 1.023, 0.296, oak, 'wood');
    for (let k = 0; k < 19; k++)
      volume(
        108 + (id === 4 ? 19 : 0) + k,
        x - 0.978 + 0.106 * k,
        1.026,
        -4.667,
        0.101,
        0.254 + 0.05 * Math.sin(k),
        0.22,
      );
  }
  newel(-s * 1.633, -7.037, id);
  const a = id % 4 === 2 || id === 4;
  if (a || id === 5) {
    // Paint stool, draped cutting table, or piano bench.
    const [, , , ex, ez, ey] = studios[id];
    group(ex, 0, ez, ey, () => {
      if (id === 4) {
        wall(0, 0.796, 1.319, 1.994, 0.084, 0.709, oak, 'wood');
        for (let k of [-1, 1]) wall(k * 0.894, 0.388, 1.319, 0.129, 0.778, 0.676, oak, 'wood');
        plane(-0.16, 0.843, 1.319, 1.469, 0.659, china, 'woven4', 0, -half);
        for (let k = 0; k < 4; k++) {
          add(
            'pole',
            0.28,
            0.903,
            1.077 + k * 0.134,
            0.116,
            0.81,
            0.116,
            [accent, green, china, blue][k],
            'velvet',
            0,
            0,
            half,
          );
        }
        return;
      }
      const width = id === 5 ? 0.866 : 0.458;
      for (const k of [-1, 1])
        for (const p of [-1, 1])
          line(k * width * 0.427, 0, 0.881 + p * 0.2, k * width * 0.376, 0.49, 0.881 + p * 0.16, 0.028, oak);
      add('cushion', 0, 0.528, 0.881, width, 0.106, 0.437, accent, 'velvet');
      // A stool is empty between its legs at mouse scale.
      for (const k of [-1, 1])
        for (const p of [-1, 1])
          wall(k * width * 0.403, 0.251, 0.881 + p * 0.18, 0.048, 0.49, 0.047, oak, 'wood');
      wall(0, 0.49, 0.881, width, 0.048, 0.392, oak, 'wood');
    });
  }
}


// The galley's sink: a steel bowl let into the stone. The worktop is laid
// as four pieces round the opening, the bowl hangs below it with a waste
// at the bottom, and cheeks close the cabinet between the lowered carcass
// and the stone. 'x' is the middle of the cabinet, 'z' the wall behind the
// run, 'g' the cabinet's width, 'c' the colour of the joinery.
const galleyBowl = { top: 0.9465, deep: 0.165, floor: 0.9465 - 0.165, depth: 0.33, mid: 0.435 };
function galleySink(x, z, g, c) {
  const { top, deep, floor, depth: bd } = galleyBowl,
    bw = Math.min(g - 0.13, 0.46),
    zc = z + galleyBowl.mid,
    back = z + 0.055,
    front = z + 0.743,
    steel = 0x8b9aa3;
  const stone = (cx, cz, sx, sz) => box(cx, 0.913, cz, sx, 0.067, sz, china, 'stone');
  stone(x, (back + zc - bd / 2) / 2, g, zc - bd / 2 - back);
  stone(x, (front + zc + bd / 2) / 2, g, front - zc - bd / 2);
  for (const a of [-1, 1]) stone(x + (a * (g + bw)) / 4, zc, (g - bw) / 2, bd);
  // Cheeks beside and behind the bowl, and a rail over the door.
  const cheek = (cx, cz, sx, sz) => box(cx, 0.82, cz, sx, 0.12, sz, c, 'wood');
  for (const a of [-1, 1]) cheek(x + (a * (g + bw)) / 4, zc, (g - bw) / 2 - 0.006, bd);
  cheek(x, (z + 0.094 + zc - bd / 2) / 2, g - 0.012, zc - bd / 2 - z - 0.094);
  cheek(x, (z + 0.702 + zc + bd / 2) / 2, g - 0.012, z + 0.702 - zc - bd / 2);
  // The bowl: a floor and four walls.
  box(x, floor - 0.006, zc, bw, 0.012, bd, steel, 'white', 0, 0, 0, 'metal');
  for (const a of [-1, 1]) {
    box(x + (a * (bw - 0.009)) / 2, floor + deep / 2 - 0.002, zc, 0.009, deep - 0.004, bd, steel, 'white', 0, 0, 0, 'metal');
    box(x, floor + deep / 2 - 0.002, zc + (a * (bd - 0.009)) / 2, bw, deep - 0.004, 0.009, steel, 'white', 0, 0, 0, 'metal');
  }
  // A rolled rim laps the cut edge of the stone.
  for (const a of [-1, 1]) {
    box(x + (a * bw) / 2, top + 0.002, zc, 0.022, 0.005, bd + 0.022, tin, 'white', 0, 0, 0, 'metal');
    box(x, top + 0.002, zc + (a * bd) / 2, bw + 0.022, 0.005, 0.022, tin, 'white', 0, 0, 0, 'metal');
  }
  // Waste and strainer, under where the water falls.
  const wz = z + 0.4;
  pole(x, floor + 0.001, wz, 0.036, 0.002, tin, 'white', 'metal');
  pole(x, floor + 0.002, wz, 0.027, 0.002, 0x1b1c1d);
  ring(x, floor + 0.003, wz, 0.031, 0.004, tin, half, 0, 'metal');
  for (let i = 0; i < 3; i++) box(x, floor + 0.004, wz, 0.05, 0.002, 0.004, tin, 'white', (i * pi) / 3);
  pole(x, floor + 0.007, wz, 0.006, 0.008, tin, 'white', 'metal');
}
