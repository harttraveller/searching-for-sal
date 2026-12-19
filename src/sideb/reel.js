// Theo's reel-to-reel on the hi-fi cabinet, with a tape still threaded:
// No. 31 of the Pelham Bay Hour, recorded at the Battery before light.
// The play key starts the reels (the full one slower), the heads take the
// tape and the shop hears the harbour. Built in the shop frame.
import { perforated } from '../assets/perforated.js';
import { add, animateParts, box, group, line, pi, point, pole } from '../render.js';
import { touch } from '../touch.js';
import { slip, tag } from './sheet.js';
import './words.js';

const face = 0x2c2a27,
  alloy = 0xb7b8b0,
  oxide = 0x5a3220;

export function reelDeck() {
  const run = { on: false, reels: [0, 1].map(() => ({ last: 0, w: 0, a: 0 })) };
  const motions = [];
  group(2.84, 1.04, -6.86, 0, () => {
    // The case, upright, its face to the room.
    box(0, 0.235, 0, 0.44, 0.47, 0.17, 0x3d2b20, 'wood');
    box(0, 0.24, 0.0865, 0.42, 0.45, 0.003, face, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) pole(s * 0.11, 0.31, 0.09, 0.008, 0.012, alloy, 'white', 'metal');
    // Reels: [x, radius of the tape on it, turns a second per unit]
    const reels = [
      [-0.11, 0.072, 0.8],
      [0.11, 0.046, 1.25],
    ];
    reels.forEach(([x, pack, rate], k) => {
      motions.push(
        animateParts(
          x,
          0.31,
          0.1,
          (m) => {
            const r = run.reels[k],
              t = performance.now() / 1000,
              dt = Math.min(0.05, Math.max(0, t - r.last));
            r.last = t;
            r.w += ((run.on ? 1 : 0) - r.w) * Math.min(1, dt * 4);
            r.a = (r.a + r.w * rate * 4.2 * dt) % (2 * pi);
            m.makeRotationZ(r.a);
            if (!run.on && r.w < 0.01) return true;
          },
          () => {
            // Two pierced flanges, the hub, the pack of tape between.
            const holes = Array.from({ length: 3 }, (_, j) => [
              0.055 * Math.sin((j * 2 * pi) / 3),
              0.055 * Math.cos((j * 2 * pi) / 3),
              0.022,
            ]);
            const flange = perforated('tapeFlange', 0.178, 0, 0.0015, holes);
            for (const z of [0.09325, 0.11125])
              add(flange, x, 0.31, z, 1, 1, 1, 0x8d9095, 'white', pi / 2, 0, 0, 'metal');
            add('round', x, 0.31, 0.103, pack * 2, 0.016, pack * 2, oxide, 'white', pi / 2);
            add('round', x, 0.31, 0.104, 0.05, 0.02, 0.05, 0x9a9da2, 'white', pi / 2, 0, 0, 'metal');
            if (k === 0) tag('sbFlange', x, 0.31 + 0.075, 0.1138, 0.05, 0, 0, 0);
            if (k === 0) box(x, 0.31 + 0.075, 0.1136, 0.054, 0.019, 0.0005, 0xe6dcb8);
          },
          5,
        ),
      );
    });
    // The tape's path: off the left reel, round a guide, across the heads,
    // between the capstan and the pinch roller, round a guide, onto the right.
    const path = [
      [-0.11 - 0.072, 0.31],
      [-0.165, 0.16],
      [-0.06, 0.125],
      [0.06, 0.125],
      [0.15, 0.16],
      [0.11 + 0.046, 0.31],
    ];
    for (let i = 0; i + 1 < path.length; i++)
      line(
        path[i][0],
        path[i][1],
        0.103,
        path[i + 1][0],
        path[i + 1][1],
        0.103,
        0.0012,
        oxide,
        'pole',
        'white',
        'petal',
      );
    for (const x of [-0.165, 0.15]) pole(x, 0.16, 0.1, 0.006, 0.03, alloy, 'white', 'metal');
    box(0, 0.12, 0.105, 0.13, 0.05, 0.03, 0x1d1c1b, 'white', 0, 0, 0, 'metal');
    for (const x of [-0.04, 0, 0.04]) box(x, 0.125, 0.122, 0.018, 0.022, 0.006, alloy, 'white', 0, 0, 0, 'metal');
    add('round', 0.085, 0.125, 0.108, 0.024, 0.03, 0.024, 0x161515, 'white', pi / 2);
    add('round', 0.085, 0.145, 0.108, 0.006, 0.03, 0.006, alloy, 'white', pi / 2, 0, 0, 'metal');
    // Keys along the foot, two meters, the counter.
    for (let j = 0; j < 5; j++)
      box(-0.12 + j * 0.05, 0.035, 0.1, 0.04, 0.022, 0.025, j === 2 ? 0xd9d6ca : 0x2a2928, 'white', 0, 0, 0, 'metal');
    for (const s of [-1, 1]) {
      box(s * 0.15, 0.07, 0.09, 0.07, 0.035, 0.004, 0xe8c87a, 'white', 0, 0, 0, 'glow');
      line(s * 0.15, 0.056, 0.093, s * 0.15 + 0.012, 0.083, 0.093, 0.0006, 0x1a1615);
    }
    box(0, 0.07, 0.09, 0.05, 0.016, 0.004, 0x151413);
    // The box it came in, leaning against the cabinet's side.
    group(0.3, 0, 0.02, -0.25, () => {
      box(0, 0.095, 0, 0.19, 0.19, 0.022, 0xd8cdb3, 'white', 0, 0, 0.08);
      slip('sbReelBox', 0.0, 0.098, 0.0115, 0.13, 0xf3ecd6, 0, 0, 0.08, 1.02);
    });
  });
  const key = point(2.84, 1.075, -6.75);
  touch(
    2.84,
    1.075,
    -6.75,
    0.06,
    1.6,
    () => (run.on ? 'Stop the tape' : 'Play the tape'),
    (audio) => {
      run.on = !run.on;
      for (const m of motions) m.asleep = false;
      audio.sideB?.('reel', run.on);
      audio.sideB?.('tape', run.on, [key.x, key.y + 0.2, key.z]);
    },
  ).arm = true;
}
