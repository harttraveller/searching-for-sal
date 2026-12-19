import { box, group, plane, solid, pi } from '../../../render.js';
import { swing } from '../../../works.js';
import { tag } from '../../../roofs/kit.js';

export function coldFrame() {
  // Fern's cold frame: four courses of brick, a nine-light sash laid on.
  const x = 2.15,
    z = -4.9,
    w = 1.05,
    d = 0.66;
  for (const s of [-1, 1]) {
    box(x, 0.11, z + (s * d) / 2, w, 0.22, 0.1, 0x9a4a36, 'fieldRed');
    box(x + (s * w) / 2, 0.11, z, 0.1, 0.22, d, 0x9a4a36, 'fieldRed');
  }
  solid(x, 0.11, z, w + 0.1, 0.22, d + 0.1);
  box(x, 0.02, z, w - 0.1, 0.04, d - 0.1, 0x3d2c20, 'stone');
  // Seed trays, the seedlings small, a label to each tray.
  ['w46s1', 'w46s2', 'w46s3'].forEach((key, k) => {
    const u = x - 0.32 + k * 0.32;
    box(u, 0.05, z, 0.28, 0.04, 0.42, 0x2b2a28);
    for (let j = 0; j < 12; j++) {
      const a = (j % 4) * 0.06 - 0.09,
        b = Math.floor(j / 4) * 0.11 - 0.11;
      for (let leaf = 0; leaf < 3; leaf++)
        plane(u + a, 0.08 + leaf * 0.005, z + b, 0.018 + k * 0.004, 0.03, [0x4f7a3a, 0x6b8f3e, 0x8a6a3a][k], 'white', leaf * 2.1 + j, -1.1, 0, 'leaf');
    }
    group(u + 0.1, 0.1, z + 0.18, 0, () => {
      box(0, 0, 0, 0.018, 0.09, 0.003, 0xe0cfa8, 'wood');
      tag(key, 0, 0.02, 0.002, 0.016, 0, 0, pi / 2);
    });
  });
  let first = true;
  swing(
    x,
    0.235,
    z - d / 2,
    -1.05,
    {
      axis: 'x',
      title: ['Lift the sash', 'Lower the sash'],
      sound: 'glass',
      kind: 'lid',
      time: 0.6,
      reach: 1.6,
      then: (open) => {
        if (open && first) first = false;
      },
    },
    () => {
      for (const s of [-1, 1]) {
        box(x + (s * w) / 2, 0.245, z, 0.05, 0.03, d + 0.04, 0xd8d2c2, 'wood');
        box(x, 0.245, z + (s * (d + 0.02)) / 2, w + 0.04, 0.03, 0.05, 0xd8d2c2, 'wood');
      }
      for (const s of [-1, 1]) box(x + (s * w) / 6, 0.245, z, 0.02, 0.025, d, 0xd8d2c2, 'wood');
      box(x, 0.245, z, w, 0.025, 0.02, 0xd8d2c2, 'wood');
      plane(x, 0.24, z, w - 0.02, d - 0.02, 0xd6e2e0, 'white', 0, -pi / 2, 0, 'vitrine');
    },
  );
}
