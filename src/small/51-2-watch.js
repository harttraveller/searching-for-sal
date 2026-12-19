import { loft } from '../assets/profiles.js';
// 51 Hudson, second floor, Ed Vega's: against the skirting behind his
// desk, the short lease keep a repeater of the despatch clock at Stop 8
// under this house: a railroad watch that came through the grate outside
// 49 in 1972 and was never claimed, its bow gone, stood in the lid of a
// tin of typewriter ribbon. It is set from the five o'clock capsule. The
// card under it is the pressman's: the hour going back on Sunday, in what
// order. Ed's train orders go in his bag above; nobody has told him.
import { add, animateParts, ball, box, group, pi, plane, pole } from '../render.js';
import { hands } from '../time.js';
import { mover } from '../works.js';
import { found, hoop, lamp, mouth, note, pool, printed, slip, tag, wash, worn } from './kit-49-51.js';

note(
  'p51setback',
  'dunne pressman',
  'SET BACK ONE HOUR|2 a.m. Sun 1 Nov|first the Exchange, then|Stop 8, then this, then|the lamp clocks at 47, 45|Not before the last capsule.|T. Dunne',
  0.72,
  22,
);
printed('p51dial', '*HAMILTON|RAILWAY SPECIAL|992B', 1, 30, 'Georgia', 'bold');
// Behind the desk: the party wall's face at u -4.785, between the desk's
// legs and the west window's stool.
export const watchAt = [-4.725, -2.95];

export function railroadWatch() {
  const [x, z] = watchAt;
  // The tin lid, on edge against the skirting, the watch in it, facing
  // the room (+u).
  group(x + 0.004, 0, z, pi / 2, () => {
    add('pole', 0, 0.031, -0.004, 0.062, 0.006, 0.062, 0x8a2a24, 'white', pi / 2, 0, 0, 'alloy');
    hoop(0, 0.031, 0, 0.026, 0xd8c890, 0, 0, 'alloy');
    // The case and the enamel dial.
    add('pole', 0, 0.031, 0.003, 0.05, 0.008, 0.05, 0xd9c27a, 'white', pi / 2, 0, 0, 'alloy');
    add(
      loft(
        'watchFace',
        [
          [0, 1],
          [0, 0],
        ],
        48,
      ),
      0,
      0.031,
      0.0072,
      0.022,
      1,
      0.022,
      0xf4efe2,
      'white',
      pi / 2,
      0,
      0,
      'porcelain',
    );
    add('pole', 0, 0.031, 0.0081, 0.0018, 0.0008, 0.0018, 0xc59843, 'white', pi / 2, 0, 0, 'alloy');
    tag('p51dial', 0, 0.0385, 0.0074, 0.013);
    // The minute track and the five-minute marks.
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * 2 * pi,
        r = 0.0195,
        l = k % 5 ? 0.0012 : 0.003;
      box(
        Math.sin(a) * (r - l / 2),
        0.031 + Math.cos(a) * (r - l / 2),
        0.0075,
        k % 5 ? 0.0003 : 0.0007,
        l,
        0.0002,
        0x1a1a1a,
        'white',
        0,
        0,
        -a,
        'porcelain',
      );
    }
    // The pendant, its bow gone, and the crown.
    pole(0, 0.0585, 0.003, 0.0032, 0.006, 0xd9c27a, 'white', 'alloy');
    // The hands, on the hour of the city's clock; the seconds round the
    // small dial at six.
    for (const [period, len, wide] of [
      [43200, 0.011, 0.0011],
      [3600, 0.0165, 0.0008],
    ])
      animateParts(
        0,
        0.031,
        0.0078,
        (m, t) => hands(m, t, period),
        () =>
          box(
            0,
            0.031 + len / 2 - 0.002,
            0.0078 + (period === 3600 ? 0.0002 : 0),
            wide,
            len,
            0.0003,
            0x101012,
            'white',
            0,
            0,
            0,
            'porcelain',
          ),
      );
    hoop(0, 0.0215, 0.0076, 0.0045, 0x3a3a3a, 0, 0, 'porcelain');
    animateParts(
      0,
      0.0215,
      0.0079,
      (m, t) => hands(m, t, 60),
      () => box(0, 0.0215 + 0.0018, 0.0079, 0.0003, 0.0042, 0.0002, 0x101012, 'white', 0, 0, 0, 'porcelain'),
    );
    // The glass, a watch crystal, over all.
  });
  // The crown can be wound: a turn of the knurled pendant.
  mover(
    x + 0.004,
    0.0585,
    z,
    (m, s) => m.makeRotationY(s * pi * 6),
    {
      title: ['Wind the watch', 'Wind the watch'],
      sound: 'key',
      time: 1.2,
      reach: 0.4,
      kind: 'crown',
    },
    () => group(x + 0.004, 0, z, pi / 2, () => pole(0, 0.0628, 0.003, 0.0042, 0.0032, 0xc9b26a, 'white', 'alloy')),
  );
  // The pressman's card, pinned below.
  slip('p51setback', -4.78, 0.012, z + 0.06, 0.04, 0xf0e8d4, pi / 2, -0.03);
  lamp(-4.735, 0, z + 0.075);
  pool(-4.715, z + 0.05, 0.12);
  wash(-4.782, 0.05, z + 0.06, 0.08, undefined, pi / 2);
  // Under the window to the north, the way up from Stop 8: a hole round
  // the old gas pipe, and the path worn from it.
  mouth(-4.78, z - 0.42, 0.034, 0.03, pi / 2);
  worn(-4.715, z - 0.42, -4.715, z - 0.05);
  found(
    x + 0.05,
    0,
    z,
    0.2,
    0.071,
    'small-51-2-watch',
    'The repeater',
    'Found the railroad watch the short lease keep behind Ed Vega’s desk as a repeater of their despatch clock, and the card that says when to set it back.',
  );
}
