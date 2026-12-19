import { box, line, group, pi } from '../../../render.js';
import { mover } from '../../../works.js';

export function canvases() {
  // Stretched canvases leaning face to the wall; the front one turns.
  for (let k = 0; k < 3; k++) {
    const w = 0.7 - k * 0.12,
      h = 0.9 - k * 0.14;
    group(
      0,
      0,
      0.064 + k * 0.052,
      0,
      () => {
        box(0, h / 2, 0, w, h, 0.02, 0xe8dfcd);
        for (const s of [-1, 1]) box(s * (w / 2 - 0.02), h / 2, 0.018, 0.04, h, 0.02, 0xc9a774, 'wood');
        for (const y of [0.02, h - 0.02]) box(0, y, 0.018, w - 0.08, 0.04, 0.02, 0xc9a774, 'wood');
        for (const s of [-1, 1]) {
          box(s * (w / 2 - 0.007), h / 2, 0.029, 0.014, h, 0.003, 0xe8dfcd);
          for (const t of [-1, 1]) {
            const y = h / 2 + t * (h / 2 - 0.012);
            box(0, y, 0.031, w, 0.024, 0.003, 0xede4cd);
            line((s * w) / 2, y + t * 0.012, 0.033, s * (w / 2 - 0.027), y - t * 0.012, 0.033, 0.001, 0xbeb297);
          }
          for (let j = 1; j < 9; j++) box(s * (w / 2 - 0.01), (h * j) / 9, 0.031, 0.002, 0.011, 0.002, 0x635952);
        }
      },
      1,
      -0.05,
    );
  }
  const w = 0.5,
    h = 0.62;
  mover(
    -0.32,
    0,
    0.25,
    (m, s) => m.makeRotationY(pi * s),
    { title: ['Turn the canvas round', 'Turn it back'], sound: 'cloth', time: 0.8, kind: 'thing', reach: 1.6 },
    () =>
      group(
        -0.32,
        0,
        0.25,
        0,
        () => {
          box(0, h / 2, 0, w, h, 0.02, 0xc9a774, 'wood');
          // The other side: a brownstone at night, one window lit.
          box(0, h / 2, -0.012, w - 0.03, h - 0.03, 0.004, 0x2a221e);
          for (let r = 0; r < 3; r++)
            for (let c = 0; c < 3; c++) {
              const lit = r === 1 && c === 2;
              box(
                -0.15 + c * 0.15,
                0.16 + r * 0.17,
                -0.0145,
                0.07,
                0.1,
                0.002,
                lit ? 0xf1c25a : 0x18161a,
                'white',
                0,
                0,
                0,
                'lit',
              );
            }
          box(-0.05, 0.33, -0.0148, 0.022, 0.05, 0.001, 0x3a2a20);
        },
        1,
        -0.15,
      ),
  );
}
