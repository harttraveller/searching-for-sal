// 48 Hudson, fourth floor, on the boards under the east dormer where the
// light from the street comes in low: a zebra jumping spider, six
// millimetres of black and white fur, hunting the flies that die on the
// sill. It hunts by eye. When a visitor of eight millimetres comes near it
// turns, in jerks, to face them with its two great front eyes, and keeps
// facing them as they go round it.
import { animateParts, ball, group, line, pi, point } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { visitor } from '../eggs/kit.js';
import { tell } from './kit-48-50.js';

const black = 0x14110f,
  white = 0xe8e4dc;

function body() {
  // Cephalothorax, square-fronted, the eyes across its face; abdomen
  // behind with three pale chevrons. +z is the way it faces.
  ball(0, 0.0016, 0.0008, 0.0026, 0.0019, 0.0028, black, 'white', 'petal');
  ball(0, 0.0019, 0.0006, 0.0022, 0.0008, 0.002, 0x2a2622, 'white', 'petal');
  for (const s of [-1, 1]) {
    ball(s * 0.00062, 0.0017, 0.0022, 0.00095, 0.00095, 0.0007, 0x050505, 'white', 'glass');
    ball(s * 0.00062 + s * 0.0001, 0.00185, 0.00245, 0.0003, 0.0003, 0.0002, 0xdfe6ee, 'white', 'glass');
    ball(s * 0.00098, 0.0019, 0.00157, 0.0005, 0.0005, 0.0004, 0x050505, 'white', 'glass');
    ball(s * 0.00071, 0.00232, 0.0006, 0.00035, 0.00035, 0.00035, 0x050505, 'white', 'glass');
  }
  ball(0, 0.00228, 0.00173, 0.0018, 0.0006, 0.0005, white, 'white', 'petal');
  ball(0, 0.0015, -0.0022, 0.0028, 0.0022, 0.0036, black, 'white', 'petal');
  for (let k = 0; k < 3; k++)
    ball(
      0,
      0.00229 + (k === 1 ? 0.0002 : 0),
      -0.0012 - k * 0.0011,
      0.0024 - k * 0.0003,
      0.0004,
      0.0005,
      white,
      'white',
      'petal',
    );
  // Eight legs, the first pair thick and raised a little.
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const a = 0.5 + k * 0.55,
        r = k ? 0.00012 : 0.0002,
        x0 = s * 0.001,
        z0 = 0.0016 - k * 0.0009,
        x1 = s * (0.0028 + 0.0005 * k),
        z1 = z0 + Math.cos(a) * 0.0016,
        x2 = s * (0.004 + 0.0006 * k),
        z2 = z1 + Math.cos(a) * 0.0012;
      line(x0, 0.0014, z0, x1, 0.0026 + (k ? 0 : 0.0006), z1, r, black, 'pole', 'white', 'petal');
      line(x1, 0.0026 + (k ? 0 : 0.0006), z1, x2, 0.0001, z2, r * 0.8, k % 2 ? white : black, 'pole', 'white', 'petal');
    }
  // The palps, white-tipped, held up by the face.
  for (const side of [-1, 1])
    line(side * 0.0004, 0.00129, 0.00176, side * 0.0005, 0.0011, 0.00265, 0.00016, white, 'pole', 'white', 'petal');
  for (const s of [-1, 1]) ball(s * 0.0005, 0.0011, 0.0027, 0.0004, 0.0004, 0.0006, white, 'white', 'petal');
}

export function jumper() {
  // Under the east dormer, a hand in from the wall, clear of the desk.
  const x = 2.42,
    z = -0.31;
  // The world direction of this frame's +z, to turn a world bearing into
  // a turn of the frame.
  const o = point(x, 0, z),
    fz = point(x, 0, z + 1),
    frame = Math.atan2(fz.x - o.x, fz.z - o.z);
  const state = { a: 0.6, last: 0, watch: false };
  animateParts(
    x,
    0,
    z,
    (m) => {
      const now = performance.now() / 1000;
      const d = Math.hypot(visitor.x - o.x, visitor.z - o.z);
      if (visitor.h < 0.02 && d < 0.18 && Math.abs(visitor.feet - o.y) < 0.05) {
        const want = Math.atan2(visitor.x - o.x, visitor.z - o.z) - frame;
        let turn = ((want - state.a + 3 * pi) % (2 * pi)) - pi;
        // It turns in jerks, a third of a second apart.
        if (Math.abs(turn) > 0.12 && now - state.last > 0.33) {
          state.a += Math.sign(turn) * Math.min(Math.abs(turn), 0.9);
          state.last = now;
        }
      }
      m.makeRotationY(state.a);
    },
    () => group(x, 0, z, 0, body),
    1,
  );
  // A dead fly on the boards, a little way off: what it came down for.
  group(x + 0.05, 0, z - 0.03, 1.1, () => {
    ball(0, 0.0012, 0, 0.0022, 0.0018, 0.0042, 0x22201e, 'white', 'petal');
    for (const s of [-1, 1]) ball(s * 0.0022, 0.0019, -0.0008, 0.0026, 0.0003, 0.0046, 0xc8ccd0, 'white', 'glass');
  });
  touch(x, 0.002, z, 0.006, 0.06, 'Look at the spider', (audio, notify) => {
    notify('A zebra jumping spider. It hunts by sight and has turned to watch you with its two great front eyes; behind each lens the retina is at the end of a long tube that the spider moves to look, so the eyes seem to darken as it looks straight at you.', 9000);
    tell('small-48-4-spider', 'The jumping spider', 'Was watched, turn by turn, by a zebra jumping spider on the floor of Celeste Lewis’s attic.');
  }, () => lens.height < 0.02);
}
