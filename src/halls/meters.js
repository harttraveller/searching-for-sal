// The meter cupboard in each ground-floor hall: a painted cupboard on the
// wall that opens on a gas meter and an electric meter for every flat, each
// pair tagged by the super with the flat and the name. The electric discs
// go round, each at the rate its household is drawing; the gas meters'
// test hands creep. At 47 the fourth floor's gas has been off since a leak
// in September, and its hand stands still.
//
// Built facing +z with its back on the wall at z = 0, y up from the floor.
import { add, animateParts, ball, box, line, pi, ring } from '../render.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { entrances } from '../geography.js';
import { egg } from '../eggs/kit.js';
import { tags, write } from './sheets.js';

const paint = [0x614131, 0x41604d, 0x1c5149, 0x47575c, 0x713425, 0x39455d, 0x452d2a, 0x264b43];
const names = [
  ['Ellison', 'Lin', 'Theo', 'Zoe', 'Sato'],
  ['Byrne', 'Park', 'Park'],
  ['Mora', 'Moss', 'Imani', 'Dalton'],
  ['Bell', 'West', 'Low'],
  ['Adler', 'Ari/Luis', 'Lewis'],
  ['Lee', 'Kay', 'Rosie', 'Hal', 'Mel'],
  ['North', 'Bose', 'Ruiz'],
  ['Vega', 'Evans/Cole', 'Rao'],
];
function flatsOf(id) {
  const out = [];
  let k = 0;
  for (let j = 1; j < 4; j++) {
    const doors = entrances[id][j - 1];
    doors.forEach((_, n) => out.push({ label: String(j + 1) + (doors.length > 1 ? 'AB'[n] : ''), name: names[id][k++] }));
  }
  return out;
}
// How fast each household's disc goes, in turns a minute, and what the
// register shows. A darkroom, an amplifier and a kiln of a television run
// fast; the old tenants slow.
const draw = {
  '0:2': [1.2, 30418, 6120.4], '0:3A': [3.1, 18764, 2210.7], '0:3B': [5.2, 22903, 1840.2], '0:4A': [2.0, 9822, 1102.9], '0:4B': [0.6, 41077, 3391.0],
  '1:2': [0.9, 27716, 5014.6], '1:3': [4.4, 51320, 7720.3], '1:4': [2.6, 36611, 6648.1],
  '2:2': [1.8, 20144, 3357.8], '2:3A': [0.7, 14552, 1460.6], '2:3B': [3.6, 17203, 2988.4], '2:4': [2.9, 25630, 1931.5],
  '3:2': [3.3, 44189, 5862.2], '3:3': [2.4, 31007, 6011.9], '3:4': [1.0, 28840, 4210.0],
  '4:2': [4.0, 37552, 2876.3], '4:3': [2.2, 16008, 3304.1], '4:4': [3.4, 22591, 1725.6],
  '5:2': [1.6, 33960, 4430.7], '5:3A': [3.8, 26114, 1288.2], '5:3B': [1.1, 12470, 980.5], '5:4A': [2.7, 19305, 2045.9], '5:4B': [0.8, 11236, 1517.4],
  '6:2': [0.5, 39421, 5521.8], '6:3': [1.9, 24588, 3874.6], '6:4': [6.8, 47702, 2290.1],
  '7:2': [1.4, 21033, 3008.8], '7:3': [3.0, 30876, 2615.3], '7:4': [2.1, 15519, 1950.6],
};
const off = '3:4';
for (let id = 0; id < 8; id++)
  for (const f of flatsOf(id))
    tags.cell('mt' + id + f.label, 1.5, (c, w, h) => {
      write(c, f.label, 14, h * 0.5, { who: 'W. Brannigan, super', px: 58 });
      write(c, f.name, 14, h * 0.88, { who: 'W. Brannigan, super', px: 38, width: w - 20 });
    });
tags.cell('mtOff', 0.7, (c, w) =>
  write(c, 'GAS OFF|9/22 W.B.|range cock|leaks. Con Ed|to restore.', 12, 40, { who: 'W. Brannigan, super', px: 30, leading: 38, width: w - 16 }),
);
// The trim paint in gloss, a coat lighter than on the rails: over the wood
// sheet the darker houses' cupboards (47's slate, 50's brown) stood as black
// boxes on a lit wall.
const blend = (c, to, t) =>
  (Math.round((c >> 16) + (((to >> 16) & 255) - (c >> 16)) * t) << 16) |
  (Math.round(((c >> 8) & 255) + (((to >> 8) & 255) - ((c >> 8) & 255)) * t) << 8) |
  Math.round((c & 255) + ((to & 255) - (c & 255)) * t);
const gloss = (c) => blend(c, 0xd9cfb8, 0.28);
const words = (s) => (s > 4.5 ? 'going round fast' : s > 2.5 ? 'turning steadily' : s > 1 ? 'turning slowly' : 'barely moving');
const read = new Map();
export function meterCupboard(id, W = 0.8) {
  const flats = flatsOf(id),
    n = flats.length;
  const H = 0.86,
    D = 0.24,
    y0 = 1.12,
    yc = y0 + H / 2,
    col = gloss(paint[id]),
    rail = blend(paint[id], 0xd9cfb8, 0.4);
  // The carcass, open at the front, its inside painted the same and gone dim.
  box(0, yc, 0.01, W, H, 0.02, 0x5a5448, 'wood');
  for (const s of [-1, 1]) box((s * (W - 0.02)) / 2, yc, D / 2, 0.02, H, D, col, 'white');
  for (const y of [y0 + 0.01, y0 + H - 0.01]) box(0, y, D / 2, W, 0.02, D, col, 'white');
  box(0, y0 + H + 0.02, D / 2 + 0.01, W + 0.04, 0.03, D + 0.03, col, 'white');
  // The main pipe along the top, and a fuse board's cleat beside it.
  line(-W / 2 + 0.03, y0 + H - 0.06, 0.06, W / 2 - 0.03, y0 + H - 0.06, 0.06, 0.016, 0x6f6a5c);
  const seen = read.get(id) ?? read.set(id, new Set()).get(id);
  const discs = [];
  let leaf;
  const pitch = (W - 0.06) / n;
  flats.forEach((f, k) => {
    const x = -W / 2 + 0.03 + pitch * (k + 0.5),
      [rate, kwh, gas] = draw[id + ':' + f.label] ?? [1, 10000, 1000],
      dead = id + ':' + f.label === off;
    // The electric meter, upper: a black base, the register, and the disc.
    const ey = y0 + 0.6;
    box(x, ey, 0.03, 0.1, 0.17, 0.02, 0x1d1b19);
    add('pole', x, ey + 0.005, 0.06, 0.088, 0.05, 0.088, 0x2a2724, 'white', pi / 2);
    add('pole', x, ey + 0.005, 0.0855, 0.074, 0.002, 0.074, 0xe8e1cf, 'white', pi / 2);
    for (let d = 0; d < 4; d++) {
      const dx = x - 0.024 + d * 0.016;
      add('pole', dx, ey + 0.02, 0.0868, 0.012, 0.0008, 0.012, 0x1d1b19, 'white', pi / 2);
      box(dx, ey + 0.022, 0.0874, 0.0012, 0.005, 0.0006, 0xe8e1cf, 'white', 0, 0, ((kwh / 10 ** d) % 10) * 0.63);
    }
    // The disc lies flat in a slot below the register, its mark showing.
    box(x, ey - 0.022, 0.087, 0.06, 0.012, 0.002, 0x0e0d0c);
    const disc = animateParts(
      x,
      ey - 0.022,
      0.072,
      (m, t) => {
        m.makeRotationY(t * rate * 0.105);
        return !leaf || (leaf.state.goal === 0 && leaf.state.s === 0);
      },
      () => {
        add('pole', x, ey - 0.022, 0.072, 0.07, 0.0025, 0.07, 0xc9ccc8, 'white', 0, 0, 0, 'metal');
        box(x, ey - 0.022, 0.104, 0.008, 0.003, 0.006, 0x0e0d0c);
      },
      6,
    );
    discs.push(disc);
    ring0(x, ey + 0.005, 0.088, 0.046);
    // The gas meter, lower: a tin case with its dial and its test hand.
    const gy = y0 + 0.27;
    box(x, gy, 0.075, 0.12, 0.17, 0.11, 0x80857f, 'oldTin');
    box(x, gy + 0.1, 0.075, 0.13, 0.025, 0.12, 0x6e736d);
    for (const s of [-1, 1]) line(x + s * 0.035, gy + 0.11, 0.075, x + s * 0.035, y0 + H - 0.06, 0.06, 0.009, 0x6f6a5c);
    add('pole', x, gy + 0.02, 0.131, 0.07, 0.002, 0.07, 0xeae3d0, 'white', pi / 2);
    for (let d = 0; d < 3; d++) add('pole', x - 0.018 + d * 0.018, gy + 0.035, 0.1325, 0.013, 0.0007, 0.013, 0x1d1b19, 'white', pi / 2);
    const hand = animateParts(
      x,
      gy + 0.005,
      0.133,
      (m, t) => {
        m.makeRotationZ(dead ? 0.6 : -t * rate * 0.04);
        return dead || !leaf || (leaf.state.goal === 0 && leaf.state.s === 0);
      },
      () => box(x, gy + 0.017, 0.133, 0.0025, 0.026, 0.0012, 0x8a1f1a),
      6,
    );
    discs.push(hand);
    // The tags, on loops of string round the pipes.
    for (const [ty, hang] of [
      [ey - 0.12, 0.05],
      [gy - 0.11, 0.05],
    ]) {
      // A loop carries the tag down from the lower edge of each casing.
      const upper = ty > gy;
      const edge = upper ? ey - 0.08 : gy - 0.08;
      const depth = upper ? 0.039 : 0.13;
      for (const side of [-1, 1])
        line(x + side * 0.008, edge, depth, x + 0.014, ty + 0.013, 0.135, 0.0007, 0xd5c8aa);
      add('plane', x + 0.015, ty, 0.135, hang, hang / 1.5, 1, 0xe9dfc4, 'white', 0, 0, 0.08);
      ball(x + 0.014, ty + 0.013, 0.1354, 0.003, 0.003, 0.001, 0x856c42);
      tags.tag('mt' + id + f.label, x + 0.015, ty, 0.1356, hang, 0, 0, 0.08);
    }
    if (dead) {
      add('plane', x - 0.02, gy - 0.03, 0.137, 0.05, 0.05 / 0.7, 1, 0xf1e9d2, 'white', 0, 0, -0.1);
      tags.tag('mtOff', x - 0.02, gy - 0.03, 0.1376, 0.05, 0, 0, -0.1);
    }
    for (const [kind, y, z] of [
      ['e', ey, 0.09],
      ['g', gy + 0.02, 0.135],
    ])
      touch(
        x,
        y,
        z,
        0.055,
        1.4,
        () => 'Read the meter',
        (audio, notify) => {
          seen.add(kind + f.label);
          audio.hand('tick');
          const line =
            kind === 'e'
              ? f.label + ', ' + f.name + ': ' + kwh.toLocaleString('en-US') + ' kWh, the disc ' + words(rate) + '.'
              : dead
                ? f.label + ', ' + f.name + ': gas ' + gas.toFixed(1) + ' hundred cubic feet. The hand has not moved since September.'
                : f.label + ', ' + f.name + ': gas ' + gas.toFixed(1) + ' hundred cubic feet, the test hand creeping.';
          notify?.(line, 3200);
          if (seen.size === 2 * n) egg('meters-' + id, 'The meter reader', 'Read every gas and electric meter in the cupboard at ' + (44 + id) + ' Hudson.');
        },
        () => leaf && leaf.state.s > 0.85,
      );
  });
  // The leaf, panelled, hinged on the left; a turn button to hold it. The
  // cupboard is no solid: it stands 24 cm off the wall at head height, less
  // than a grown body's half width, and as a solid it shut the 78 cm
  // corridors of the four return-stair houses to anyone full size.
  leaf = swing(
    -W / 2,
    yc,
    D + 0.012,
    -1.95,
    {
      title: ['Open the meter cupboard', 'Close the meter cupboard'],
      sound: 'cupboard',
      kind: 'cupboard',
      time: 0.55,
      reach: 1.8,
      then(open) {
        if (open) for (const d of discs) d.asleep = false;
      },
    },
    () => {
      box(0, yc, D + 0.012, W, H, 0.022, col, 'white');
      for (const s of [-1, 1]) {
        const y = yc + s * 0.279;
        const x = -W / 2;
        line(x, y - 0.049, D + 0.012, x, y + 0.049, D + 0.012, 0.008, 0x987341);
        box(x + 0.018, y, D + 0.024, 0.036, 0.073, 0.003, 0x987341, 'white', 0, 0, 0, 'metal');
        for (const t of [-1, 1])
          ball(x + 0.024, y + t * 0.021, D + 0.026, 0.007, 0.007, 0.002, 0x392d1f);
      }
      // Punched louvres at the top of each panel let hot air escape.
      for (const s of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const y = yc + s * 0.19 + 0.065 + j * 0.022;
          box(0, y, D + 0.023, W * 0.46, 0.01, 0.001, 0x392f26);
          box(0, y + 0.004, D + 0.028, W * 0.47, 0.005, 0.012, rail, 'white', 0, 0.44);
        }
      for (const y of [yc - 0.19, yc + 0.19])
        for (const s of [-1, 1]) {
          box(0, y + s * 0.15, D + 0.026, W - 0.16, 0.022, 0.008, rail, 'white');
        }
      for (const s of [-1, 1]) box(s * (W / 2 - 0.08), yc, D + 0.026, 0.022, H - 0.14, 0.008, rail, 'white');
      box(W / 2 - 0.05, yc, D + 0.03, 0.02, 0.06, 0.012, 0x9a7a3a, 'white', 0, 0, 0, 'metal');
      ball(W / 2 - 0.05, yc, D + 0.04, 0.03, 0.03, 0.025, 0xb08a46, 'white', 'metal');
    },
  );
}
// The rim of the meter's glass.
const ring0 = (x, y, z, r) => ring(x, y, z, r, r * 0.15, 0x3a3631);
