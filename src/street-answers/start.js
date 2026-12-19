import { loft, pipe } from '../assets/profiles.js';
// What answers a hand within a few steps of where the walk begins, outside
// 44: the farm's pumpkin crate on the kerb (its price card on a wire clip,
// a sugar pie off the top), and the market's stacked crates by the window
// (a Seckel pear off the top of the pears, an apple off the Macouns).
import { ball, line, add } from '../render.js';
import { flicked, lifted } from './kit.js';

// The card stands on a spring clip in the crate's top slat: flicked, it
// rocks on the wire and settles. Called from market-day.js in the crate's
// own frame, pivot at the clip.
export function cardClip(x, y, z, build) {
  flicked(
    x,
    y,
    z,
    { title: ['Flick the price card', 'Flick the card again'], axis: 'x', amp: 0.42, swings: 4, time: 1.5, reach: 1.6 },
    build,
  );
}
// The pumpkin on the north side of the top layer, lifted and turned over:
// under it, the pale flat patch where it lay on the field.
export function liftPumpkin(x, y, z, build) {
  lifted(
    x,
    y,
    z,
    {
      title: ['Lift the pumpkin', 'Set the pumpkin back'],
      up: 0.36,
      turn: 2.7,
      lean: 0.3,
      toward: [-0.06, 0, -0.2],
      reach: 1.6,
      sound: 'fruit',
    },
    () => {
      build();
      ball(x, y - 0.064, z, 0.074, 0.012, 0.07, 0xe9d39a);
      ball(x + 0.012, y - 0.067, z - 0.006, 0.03, 0.006, 0.026, 0xc9b57a);
    },
  );
}
// A pear of the kind on the card, set on top of the others.
function pear(x, y, z, c) {
  add(
    loft(
      'seckel',
      [
        [-0.026, 0],
        [-0.034, 0.012],
        [-0.029, 0.024],
        [-0.019, 0.033],
        [0, 0.036],
        [0.022, 0.031],
        [0.041, 0.024],
        [0.059, 0.019, 0.02, 0, -0.002],
        [0.078, 0.015, 0.015, 0, -0.004],
        [0.089, 0.011, 0.011, 0, -0.005],
        [0.087, 0, 0, 0, -0.006],
      ],
      26,
    ),
    x,
    y,
    z,
    1,
    1,
    1,
    c,
  );
  add(
    pipe(
      'seckelStem',
      [
        [-0.006, 0.085, 0],
        [-0.009, 0.103, 0],
        [-0.006, 0.117, 0.004],
      ],
      0.0027,
      8,
      6,
    ),
    x,
    y,
    z,
    1,
    1,
    1,
    0x513919,
  );
  add(
    loft(
      'pearLeaf',
      [
        [0, 0],
        [0.009, 0.006, 0.001],
        [0.018, 0.008, 0.001],
        [0.033, 0, 0, 0.004],
      ],
      8,
    ),
    x - 0.007,
    y + 0.104,
    z,
    1,
    1,
    1,
    0x62733a,
    'white',
    1.21,
    0.89,
    0,
    'petal',
  );
}
export function startAnswers() {
  // The market's top crates stand at x -3.02, z 6.34 (Macoun), 7.33
  // (pears), 8.32 (sugar pie), their fruit at 0.84 m (shops.js produce).
  // A Seckel on top of the pears: under it, the bruise where it sat.
  const px = -2.86,
    py = 0.905,
    pz = 7.22;
  lifted(
    px,
    py,
    pz,
    {
      title: ['Take a pear', 'Put the pear back'],
      up: 0.34,
      turn: 2.5,
      lean: 0.5,
      toward: [0.3, 0, 0.04],
      reach: 1.6,
      sound: 'fruit',
    },
    () => {
      pear(px, py, pz, 0xa98a3c);
      // Russet over the shoulders, and the soft brown bruise underneath.
      for (let i = 0; i < 14; i++) {
        const a = 2.4 * i;
        ball(px + 0.024 * Math.sin(a), py + 0.041, pz + 0.024 * Math.cos(a), 0.0018, 0.0028, 0.0018, 0x8a6a2c);
      }
      ball(px, py - 0.03, pz, 0.028, 0.006, 0.027, 0x6b4a23);
    },
  );
  // A Macoun from the top of the apples, its stalk leaf still on.
  const ax = -2.83,
    ay = 0.9,
    az = 6.3;
  lifted(
    ax,
    ay,
    az,
    {
      title: ['Take an apple', 'Put the apple back'],
      up: 0.32,
      turn: 2.2,
      lean: -0.4,
      toward: [0.3, 0, 0.05],
      reach: 1.6,
      sound: 'fruit',
    },
    () => {
      ball(ax, ay, az, 0.084, 0.076, 0.082, 0x9c1f18);
      ball(ax + 0.02, ay + 0.012, az + 0.02, 0.06, 0.05, 0.058, 0xb8352a);
      // The pale cheek that lay against the next apple.
      ball(ax - 0.006, ay - 0.031, az - 0.004, 0.05, 0.02, 0.05, 0xc8a24a);
      line(ax, ay + 0.035, az, ax - 0.006, ay + 0.06, az + 0.004, 0.005, 0x4d3a22, 'twig');
      add('ball', ax + 0.012, ay + 0.06, az + 0.006, 0.04, 0.005, 0.017, 0x3f5d27, 'white', 0, 0.5, 0.3);
    },
  );
}
