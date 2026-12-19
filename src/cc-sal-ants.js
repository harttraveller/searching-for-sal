import { mm, sweep, oval, sectioned } from './assets/wildlife.js';
// Sal pulls the soft inside out of his roll for the pigeons, and some of
// it went out of the driver's window onto the bike lane buffer beside his
// cab. The pigeons took the big pieces. What is left, a scatter of crumbs
// no bigger than a grain of rice, is being carried off by pavement ants
// from a crack in the asphalt a hand's width away: a thin line of them,
// out empty on one side and back loaded on the other, each pausing at the
// pile to pick a crumb and turn. At full height it is a smudge on the
// paint. At 8 mm it is a procession.
import * as T from 'three';
import { add, ball, line, animateParts, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { lens } from './lens.js';

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const { sin, cos, atan2, hypot, min, max, floor } = Math;
const road = -0.12 + 0.0004;
const chitin = 0x2b1e18,
  gloss = 0x3a2a22,
  crumb = 0xf1e7d2,
  crust = 0xc58844;

// The trail from the nest hole to the crumbs. It crosses one of the white
// diagonals of the buffer hatching square on, and bends round a grit stone.
const hole = [2.972, -4.156],
  food = [3.187, -3.97];
const bend = (t, o) => [
  hole[0] + (food[0] - hole[0]) * t - 0.655 * o,
  hole[1] + (food[1] - hole[1]) * t + 0.757 * o,
];
const way = [hole, bend(0.2, 0.006), bend(0.4, 0.012), bend(0.6, 0.008), bend(0.8, 0.002), bend(0.93, 0)];
const grit = bend(0.42, -0.003);
const lengths = [0];
for (let i = 1; i < way.length; i++)
  lengths.push(lengths[i - 1] + hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
const L = lengths[lengths.length - 1];
function along(s) {
  s = max(0, min(L, s));
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < s) i++;
  const u = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]),
    [ax, az] = way[i - 1],
    [bx, bz] = way[i];
  const dx = bx - ax,
    dz = bz - az,
    d = hypot(dx, dz);
  return { x: ax + dx * u, z: az + dz * u, tx: dx / d, tz: dz / d };
}

// One ant, about 3 mm, facing +z, built at the pivot. Legs come separately.
function body(px, pz) {
  mm(
    () => {
      sweep(
        'antGaster',
        [
          [0, 0.77, -1.66, 0],
          [0, 0.74, -1.39, 0.43],
          [0, 0.7, -1, 0.55],
          [0, 0.67, -0.6, 0.45],
          [0, 0.64, -0.36, 0.17],
        ],
        gloss,
        'white',
        9,
        10,
      );
      sweep(
        'antThorax',
        [
          [0, 0.63, -0.42, 0.15],
          [0, 0.69, -0.19, 0.2],
          [0, 0.61, 0.04, 0.15],
          [0, 0.69, 0.37, 0.31],
          [0, 0.71, 0.73, 0.35],
          [0, 0.69, 1.17, 0.18],
        ],
        chitin,
        'white',
        8,
        10,
      );
      sectioned(
        'antHead',
        [
          [0.34, 0, 0, 1.4],
          [0.47, 0.34, 0.34, 1.4],
          [0.72, 0.5, 0.54, 1.38],
          [1, 0.41, 0.39, 1.38],
          [1.17, 0, 0, 1.38],
        ],
        gloss,
        'white',
        10,
      );
      for (const s of [-1, 1]) {
        sweep(
          'antFeel' + s,
          [
            [0.2 * s, 0.96, 1.62, 0.065],
            [0.55 * s, 1.24, 2.12, 0.046],
            [0.59 * s, 1.19, 2.2, 0.054],
            [0.64 * s, 0.9, 2.43, 0.04],
            [0.7 * s, 0.61, 2.74, 0.065],
            [0.7 * s, 0.6, 2.8, 0],
          ],
          chitin,
          'white',
          5,
          10,
        );
        sweep(
          'antBite' + s,
          [
            [s * 0.26, 0.62, 1.68, 0.135],
            [s * 0.21, 0.59, 1.94, 0.095],
            [s * 0.02, 0.59, 2.04, 0],
          ],
          0x251409,
          'white',
          6,
          5,
        );
        sweep(
          'antEye' + s,
          [
            [0.4 * s, 0.79, 1.43, 0.04],
            [0.43 * s, 0.86, 1.5, 0.105],
            [0.41 * s, 0.89, 1.59, 0],
          ],
          0x160d08,
          'white',
          7,
          5,
        );
      }
    },
    px,
    road,
    pz,
  );
}
function tripod(px, pz, side) {
  mm(
    () => {
      for (const [s, z, d] of [
        [side, 0.86, 0.97],
        [-side, 0.58, -0.06],
        [side, 0.26, -1.16],
      ]) {
        sweep(
          'antTripod' + s + z,
          [
            [0.12 * s, 0.63, z, 0.079],
            [0.46 * s, 0.72, z + 0.1 * d, 0.082],
            [0.79 * s, 0.94, z + 0.37 * d, 0.065],
            [0.86 * s, 0.88, z + 0.45 * d, 0.061],
            [1.14 * s, 0.12, z + 0.9 * d, 0.044],
            [1.18 * s, 0.042, z + d, 0.04],
            [1.37 * s, 0.02, z + 1.09 * d, 0],
          ],
          chitin,
          'white',
          5,
          11,
        );
      }
    },
    px,
    road,
    pz,
  );
}

function ant(k) {
  const r = seeded(331 + k * 97);
  const v = 0.011 + r() * 0.004,
    pause = 1.2 + r() * 1.4,
    below = 2 + r() * 5,
    cycle = (2 * L) / v + pause + below,
    offset = r() * cycle,
    wobble = r() * 6,
    stride = 0.0013;
  const M = new T.Matrix4(),
    R = new T.Matrix4(),
    S = new T.Matrix4();
  let last = -1,
    yaw = 0,
    x = 0,
    z = 0,
    hidden = false,
    loaded = false,
    walked = 0;
  function think(t) {
    if (t === last) return;
    last = t;
    const u = (t + offset) % cycle,
      go = L / v;
    let s,
      dir = 1,
      turn = 0;
    hidden = false;
    loaded = false;
    if (u < go) s = u * v;
    else if (u < go + pause) {
      s = L;
      turn = min(1, max(0, (u - go - pause + 0.5) / 0.5));
      loaded = turn > 0.5;
    } else if (u < 2 * go + pause) {
      s = L - (u - go - pause) * v;
      dir = -1;
      loaded = true;
    } else {
      s = 0;
      hidden = true;
    }
    const p = along(s);
    // Keep to the right of the trail, and wander a little from it.
    const nx = -p.tz,
      nz = p.tx,
      side = (dir > 0 ? 0.0011 : -0.0011) + 0.0004 * sin(s * 90 + wobble);
    x = p.x + nx * side - hole[0];
    z = p.z + nz * side - hole[1];
    const heading = dir > 0 ? atan2(p.tx, p.tz) : atan2(-p.tx, -p.tz);
    yaw = heading + turn * pi + 0.15 * sin(s * 140 + wobble);
    // At the pile, a little shuffle while it chooses.
    walked = u < go ? s : u < go + pause ? L + (u - go) * 0.004 : L + pause * 0.004 + (L - s);
    // Going down the hole, it sinks out of sight in the last millimetres.
    if (dir < 0 && s < 0.003) hidden = true;
  }
  const place = (m) => m.makeTranslation(x, 0, z).multiply(R.makeRotationY(yaw));
  const pivot = [hole[0], road, hole[1]];
  animateParts(
    ...pivot,
    (m, t) => {
      think(t);
      if (hidden) m.makeScale(1e-4, 1e-4, 1e-4);
      else place(m);
      return false;
    },
    () => body(hole[0], hole[1]),
    1.6,
  );
  for (const side of [-1, 1])
    animateParts(
      ...pivot,
      (m, t) => {
        think(t);
        if (hidden) return m.makeScale(1e-4, 1e-4, 1e-4), false;
        const phase = (walked / stride) * 2 * pi + (side > 0 ? 0 : pi);
        place(m).multiply(S.makeTranslation(0, 0.00018 * max(0, cos(phase)), 0.00032 * sin(phase)));
        return false;
      },
      () => tripod(hole[0], hole[1], side),
      1.6,
    );
  // What it carries, held up in the jaws.
  const bit = r();
  animateParts(
    ...pivot,
    (m, t) => {
      think(t);
      if (hidden || !loaded) m.makeScale(1e-4, 1e-4, 1e-4).setPosition(hidden ? 0 : x, 0, hidden ? 0 : z);
      else place(m);
      return false;
    },
    () =>
      add(
        'pebble',
        hole[0],
        road + 0.0011,
        hole[1] + 0.0024,
        0.0014 + bit * 0.0008,
        0.0011,
        0.0013 + bit * 0.0006,
        bit > 0.8 ? crust : crumb,
        'white',
        0.3,
        bit * 6,
        0,
        'velvet',
      ),
    1.6,
  );
}

export function salAnts() {
  const r = seeded(8821);
  // The crumbs: what the pigeons left.
  for (let k = 0; k < 34; k++) {
    const a = r() * 2 * pi,
      d = Math.pow(r(), 0.6) * 0.022,
      s = 0.0012 + r() * r() * 0.004;
    add('pebble', food[0] + cos(a) * d, road + s * 0.35, food[1] + sin(a) * d, s, s * 0.7, s * 0.9, k % 6 ? crumb : crust, 'white', r(), r() * 6, 0, 'velvet');
  }
  // One piece the pigeons missed, a pinch of bread as big as a pea.
  add('pebble', food[0] + 0.012, road + 0.0028, food[1] - 0.006, 0.009, 0.006, 0.008, crumb, 'white', 0.2, 1.1, 0, 'velvet');
  // The nest: a hole in a crack, ringed with the grains brought up.
  for (let k = 0; k < 40; k++) {
    const a = r() * 2 * pi,
      d = 0.0028 + r() * 0.006,
      s = 0.0006 + r() * 0.0009;
    add('pebble', hole[0] + cos(a) * d, road + s * 0.3, hole[1] + sin(a) * d, s, s * 0.7, s, [0x6d675f, 0x8a8075, 0x524c47][k % 3], 'white', 0, r() * 6, 0);
  }
  ball(hole[0], road - 0.0003, hole[1], 0.0042, 0.0012, 0.0042, 0x0b0908, 'white', 'lit');
  // The crack it opens from, wandering off both ways.
  let [cx, cz] = hole,
    a = 2.2;
  for (const dir of [1, -1]) {
    [cx, cz] = hole;
    a = dir > 0 ? 2.2 : -0.9;
    for (let k = 0; k < 14; k++) {
      a += (r() - 0.5) * 0.9;
      const l = 0.006 + r() * 0.01,
        nx = cx + sin(a) * l,
        nz = cz + cos(a) * l;
      add('box', (cx + nx) / 2, road - 0.0002, (cz + nz) / 2, 0.0012 * (1 - k / 16), 0.0005, l, 0x111010, 'white', 0, a, 0, 'lit');
      cx = nx;
      cz = nz;
    }
  }
  // The grit stone the trail bends round.
  add('pebble', grit[0], road + 0.0012, grit[1], 0.006, 0.004, 0.005, 0x8a847c, 'white', 0.3, 0.7, 0.1);
  for (let k = 0; k < 18; k++) ant(k);
  let found = 0;
  touch(food[0], road + 0.002, food[1], 0.03, 0.05, 'Ants', (audio, notify) => {
    notify?.('Pavement ants, carrying off the last of the bread Sal put out for the pigeons, one crumb each.');
    if (!found++)
      worked.listen?.('egg', {
        id: 'cc-sal-ants',
        name: 'Leftovers',
        line: 'Watched the ants carry off the pigeons’ crumbs by Sal’s cab.',
      });
  }, () => lens.height < 0.05);
}
