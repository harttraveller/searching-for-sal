import { loft, pipe } from '../assets/profiles.js';
// 45, third floor, the twins' room: a birthday balloon gone soft, at 8 mm.
// One of the two from Lou and Robin's birthday has come down off the
// ceiling and rests on the boards against the wall, a week slack, its
// ribbon curled under it. It was rubbed on a sweater for a trick and still
// holds the charge: the fluff of the floor stands up toward it, a hair is
// drawn up off the boards to its skin, and the lightest fibres tremble.
// Built in the storey's frame; the balloon rests at (x, z) against a wall
// behind it at local -z after 'yaw'.
import { add, animateParts, ball, group, line } from '../render.js';
import { around, found, pi } from './kit-45-47.js';

export function balloon45(x, z, yaw, color = 0xc02a2a) {
  group(x, 0, z, yaw, () => {
    const R = 0.105;
    // Slack: a little flattened where it sits, wrinkled at the neck.
    const skin = loft(
      'rubberBalloon',
      [
        [0, 0],
        [0, 0.028],
        [0.006, 0.047],
        [0.021, 0.072],
        [0.048, 0.092],
        [0.089, 0.105],
        [0.126, 0.101],
        [0.153, 0.085],
        [0.176, 0.058],
        [0.19, 0.029],
        [0.193, 0],
      ],
      32,
    );
    add(skin, 0, 0, 0, 1, 1, 1, color);
    const neck = loft('latexNeck', [
      [0, 0.034],
      [0.021, 0.021],
      [0.038, 0.011],
      [0.053, 0.004],
      [0.056, 0.006],
      [0.059, 0.006],
      [0.062, 0.004],
      [0.067, 0.01],
      [0.068, 0.01],
      [0.07, 0.008],
      [0.064, 0.004],
      [0.063, 0],
    ]);
    add(neck, 0, 0.044, -0.068, 1, 1, 1, color, 'white', -2.26);
    const cord = [
      [0, 0.006, -0.111],
      [0.013, 0.002, -0.107],
      [0.027, 0.001, -0.111],
    ];
    for (let k = 0; k < 50; k++) {
      const a = k * 0.25,
        r = 0.012 + k * 0.00045;
      cord.push([0.02 + r * Math.cos(a), 0.00083, -0.12 + r * Math.sin(a) - k * 0.00168]);
    }
    add(pipe('birthdayRibbon', cord, 0.0007, 90), 0, 0, 0, 1, 1, 1, 0xe8c040);
    // The floor's fluff, standing toward the skin: fibres from a sweater,
    // grey and blue, rooted in the dust, their free ends lifted.
    const fibres = [];
    for (let k = 0; k < 26; k++) {
      const a = -1.1 + (k / 25) * 2.2,
        d = R + 0.012 + ((k * 37) % 11) * 0.0024,
        fx = Math.sin(a) * d,
        fz = Math.cos(a) * d,
        len = 0.006 + ((k * 13) % 7) * 0.0018;
      fibres.push([fx, fz, len, a, k]);
    }
    for (const [fx, fz, len, a, k] of fibres) {
      const tip = [fx - Math.sin(a) * len * 0.6, len * 0.75, fz - Math.cos(a) * len * 0.6];
      if (k % 3) line(fx, 0.0003, fz, tip[0], tip[1], tip[2], 0.00008, k % 2 ? 0x8a8e98 : 0x4a5a7a);
      else
        animateParts(
          fx,
          0,
          fz,
          (m) => {
            const t = performance.now() / 1000;
            m.makeRotationAxis(axisOf(a), 0.08 * Math.sin(t * (5 + k * 0.7)) + 0.04 * Math.sin(t * 13.1 + k));
          },
          () => line(fx, 0.0003, fz, tip[0], tip[1], tip[2], 0.00008, 0xa0a4ac),
          0.6,
        );
      // The dust it rose from.
      ball(fx, 0.0002, fz, 0.0012, 0.0003, 0.001, 0x9a9284);
    }
    // A hair, one end on the boards, the other lifted to the balloon.
    const hx = Math.sin(0.35) * (R + 0.03),
      hz = Math.cos(0.35) * (R + 0.03);
    let prev = [hx, 0.0002, hz];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10,
        p = [hx * (1 - 0.32 * t), 0.0002 + 0.07 * t * t, hz * (1 - 0.32 * t) + 0.004 * Math.sin(t * 5)];
      line(prev[0], prev[1], prev[2], p[0], p[1], p[2], 0.00004, 0x1a1210);
      prev = p;
    }
    // Specks of dust caught on the skin low down.
    for (let k = 0; k < 18; k++) {
      const a = -0.9 + k * 0.1,
        y = 0.01 + (k % 5) * 0.008,
        r = Math.sqrt(Math.max(0, R * R - (y - R * 0.92) ** 2)) * 1.0;
      ball(Math.sin(a) * r, y, Math.cos(a) * r, 0.0015, 0.0012, 0.0008, 0xb8b0a0, 'white', 'petal');
    }
  });
  found(
    around(x, z, 0.16, [0.008], 0.03),
    '45-3-balloon',
    'The charge',
    'You walked up to the twins’ old birthday balloon at 8 mm and saw the fluff of the floor stand up toward it.',
  );
}
import * as T from 'three';
const axes = new Map();
function axisOf(a) {
  if (!axes.has(a)) axes.set(a, new T.Vector3(Math.cos(a), 0, -Math.sin(a)));
  return axes.get(a);
}
void pi;
