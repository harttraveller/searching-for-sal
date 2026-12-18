// The back of Side B: the door in the back wall to the cellar stair, kept
// locked, with the light left on below showing under it and a keyhole to
// put an eye to; and the musicians' cards pinned round June's notice.
// Built in the shop frame.
import { box, group, pole, ring } from '../render.js';
import { swing } from '../works.js';
import { scope } from '../peephole.js';
import { brass } from '../block.js';
import { slip } from './sheet.js';
import { cards } from './words.js';

const paint = 0x34505e;

export function cellarDoor() {
  const x = -2.68,
    z = -7.885,
    w = 0.78,
    h = 2.02;
  // Frame and lintel.
  for (const s of [-1, 1]) box(x + s * (w / 2 + 0.03), h / 2, z, 0.06, h, 0.05, 0x2a3e49, 'wood');
  box(x, h + 0.03, z, w + 0.12, 0.06, 0.05, 0x2a3e49, 'wood');
  swing(
    x - w / 2,
    0,
    z + 0.012,
    -0.9,
    {
      title: ['Open the door', 'Close the door'],
      sound: 'door',
      locked: true,
      reach: 1.6,
      kind: 'door',
    },
    () => {
      box(x, h / 2 + 0.006, z + 0.012, w, h - 0.012, 0.04, paint, 'wood');
      // Four sunk panels and a brass knob, rim lock and keyhole.
      for (const [u, v, ph] of [
        [-0.17, 1.5, 0.66],
        [0.17, 1.5, 0.66],
        [-0.17, 0.5, 0.7],
        [0.17, 0.5, 0.7],
      ])
        box(x + u, v, z + 0.033, 0.27, ph, 0.006, 0x2e4955, 'wood');
      box(x + 0.3, 1.0, z + 0.04, 0.09, 0.13, 0.02, 0x2b2622, 'white', 0, 0, 0, 'metal');
      pole(x + 0.31, 1.03, z + 0.06, 0.022, 0.03, brass, 'white', 'metal');
      box(x + 0.3, 0.965, z + 0.051, 0.006, 0.016, 0.002, 0x050505);
      ring(x + 0.3, 0.97, z + 0.051, 0.008, 0.0015, brass, 0, 0, 'metal');
    },
  );
  // A light is on below: it shows in the gap under the door.
  box(x, 0.003, z - 0.006, w - 0.04, 0.005, 0.004, 0xffc874, 'white', 0, 0, 0, 'glow');
  scope(x + 0.3, 0.965, z + 0.052, {
    title: ['Put an eye to the keyhole', 'Step back'],
    kind: 'keyhole',
    at: [x + 0.3, 0.965, z - 0.135],
    toward: [x + 0.1, 0.8, z - 2],
    box: [0.03, 0.04, 0.02],
    fine: 0.25,
    reach: 1.2,
    id: 'sideb-keyhole',
  });
}

export function musiciansCards() {
  const at = [
    [3.05, 1.72, -0.06],
    [3.98, 1.86, 0.05],
    [4.02, 1.6, -0.04],
    [2.62, 1.58, 0.07],
    [3.14, 1.52, 0.02],
  ];
  at.forEach(([x, y, r], i) =>
    group(x, y, -7.664 + i * 0.0012, 0, () => {
      slip('sbCard' + i, 0, 0, 0, 0.11, i % 2 ? 0xf2ead2 : 0xe6eef0, 0, 0, r);
      box(0, 0.065, 0.004, 0.006, 0.006, 0.006, [0xc23a2a, 0x2a62a8, 0xe0b832][i % 3]);
    }),
  );
}
