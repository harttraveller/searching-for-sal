// Under the listening desk, on the floor: the tank Theo and Clara made for
// the Pelham Bay Hour out of a box that model trees came in. A window in
// the lid, midnight-blue paper inside, eight fish of pink and gold paper
// hung at three depths, each with a fold at the mouth. From behind, a
// finger works the mouths. The lady with the good teeth still has Nell's
// slip in hers. Seen properly at 34 cm. Built in the shop frame.
import { add, animateParts, box, group, line, pi, plane, point } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';
import { slip, tag } from './sheet.js';
import './words.js';

const card = 0xb48d5b,
  midnight = 0x141c44;
const pink = [0xe58aa1, 0xf0a7b4, 0xd76f8e],
  gold = [0xd9a93a, 0xe8c15a, 0xc79a2e];

export function paperFish() {
  const jaws = [],
    talk = { until: 0 };
  // Lid to the aisle (shop -x), under the left end of the desk.
  group(1.79, 0, -2.38, -pi / 2, () => {
    const W = 0.5,
      H = 0.3,
      D = 0.28;
    box(0, 0.004, 0, W, 0.008, D, card);
    box(0, H - 0.004, 0, W, 0.008, D, card);
    box(0, H / 2, -D / 2, W, H, 0.006, card);
    for (const s of [-1, 1]) box((s * W) / 2, H / 2, 0, 0.006, H, D, card);
    // The lid with its window, and the printing on its flap.
    box(0, 0.03, D / 2, W, 0.06, 0.006, card);
    box(0, H - 0.025, D / 2, W, 0.05, 0.006, card);
    for (const s of [-1, 1]) box(s * (W / 2 - 0.035), H / 2, D / 2, 0.07, H, 0.006, card);
    tag('sbTrees', 0, 0.03, D / 2 + 0.0035, 0.22, 0, 0, 0);
    // Midnight-blue paper inside, a little loose at one corner.
    plane(0, H / 2, -D / 2 + 0.004, W - 0.014, H - 0.014, midnight);
    for (const s of [-1, 1]) plane(s * (W / 2 - 0.004), H / 2, 0, D - 0.01, H - 0.014, midnight, (-s * pi) / 2);
    plane(0, 0.009, 0, W - 0.014, D - 0.01, midnight, 0, -pi / 2);
    plane(0, H - 0.009, 0, W - 0.014, D - 0.01, midnight, 0, pi / 2);
    box(-0.2, 0.27, -0.12, 0.05, 0.04, 0.001, midnight, 'white', 0.4, 0.3);
    // A crescent of foil stars pasted on the back for the sky.
    for (let k = 0; k < 9; k++)
      box(-0.2 + k * 0.05, 0.2 + 0.05 * Math.sin(k * 1.9), -D / 2 + 0.006, 0.006, 0.006, 0.001, 0xe9e4d0, 'white', 0, 0, k);
    // Eight fish: [x, y, depth, size, paper]
    const school = [
      [-0.16, 0.2, -0.07, 1, pink[0]],
      [-0.05, 0.12, 0.04, 0.9, gold[0]],
      [0.08, 0.21, -0.02, 1.1, pink[1]],
      [0.17, 0.1, -0.08, 0.85, gold[1]],
      [-0.12, 0.08, 0.07, 0.8, gold[2]],
      [0.03, 0.15, 0.08, 1.45, pink[2]],
      [0.18, 0.2, 0.05, 0.9, gold[0]],
      [-0.19, 0.14, 0.0, 0.85, pink[1]],
    ];
    school.forEach(([x, y, z, s, c], k) => {
      const dir = k % 2 ? 1 : -1,
        L = 0.07 * s,
        T = 0.034 * s;
      line(x, H - 0.008, z, x, y + T / 2, z, 0.0004, 0xe9e2cf, 'pole', 'white', 'petal');
      group(x, y, z, 0.12 * Math.sin(k * 2.7), () => {
        // Body, tail, a pencilled eye; the scored fold at the mouth.
        box(0, 0, 0, L, T, 0.0012, c, 'white', 0, 0, 0, 'petal');
        box((-dir * L) / 2 - dir * 0.012 * s, 0, 0, 0.024 * s, T * 0.9, 0.0012, c, 'white', 0, 0, pi / 4, 'petal');
        box(dir * L * 0.28, T * 0.18, 0.0008, 0.005 * s, 0.005 * s, 0.0004, 0x1b1a22);
        box(-dir * L * 0.05, -T * 0.1, 0.0008, L * 0.4, 0.0008, 0.0004, 0x9a4a5a);
        const lady = k === 5;
        jaws.push(
          animateParts(
            dir * (L / 2 - 0.012 * s),
            -T * 0.12,
            0,
            (m) => {
              const t = performance.now() / 1000;
              if (t > talk.until) {
                m.identity();
                return true;
              }
              m.makeRotationZ(-dir * 0.45 * Math.abs(Math.sin(t * (9 + k) + k)));
            },
            () => {
              box(dir * (L / 2 - 0.004 * s), -T * 0.22, 0.0006, 0.017 * s, T * 0.22, 0.0012, c, 'white', 0, 0, 0, 'petal');
              if (lady)
                for (let j = 0; j < 6; j++)
                  box(dir * (L / 2 - 0.012 + j * 0.003), -T * 0.12, 0.0012, 0.0016, 0.003, 0.0006, 0xfbfaf2, 'white', 0, 0, 0, 'petal');
            },
            3,
          ),
        );
        if (lady) {
          // The small piece of the moon she swallowed, in foil, and the slip.
          add('round', -dir * 0.005, 0.002, 0.0012, 0.016, 0.0004, 0.016, 0xdedfd8, 'white', pi / 2, 0, 0, 'metal');
          group(dir * (L / 2 + 0.012), -T * 0.08, 0.002, 0, () => slip('sbFishSlip', 0, 0, 0, 0.034, 0xf6f1e4, 0, 0, dir * 0.3));
        }
      });
    });
  });
  // Behind the box, a finger's width from the floor.
  const behind = point(1.79 + 0.16, 0.18, -2.38);
  let found = false;
  touch(behind.x, behind.y, behind.z, 0.16, 1.6, 'Work the mouths from behind', (audio) => {
    talk.until = performance.now() / 1000 + 2.8;
    for (const j of jaws) j.asleep = false;
    audio.sideB?.('fish');
    if (!found) {
      found = true;
      worked.listen?.('egg', {
        id: 'sideb-fish',
        name: 'Eight speaking parts',
        line: 'Reached behind the paper fish tank under the listening desk at Side B and worked the mouths.',
      });
    }
  }).arm = true;
}
