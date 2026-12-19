// The Park twins' shuttlecock, on top of the street lamp in front of 45.
// Robin and Lou play badminton on the sidewalk after school with the net
// strung between the tree guard and the lamp, and on Tuesday Lou served
// one straight up. It came down on the lantern and stuck, its cork jammed
// between the top of the glass and the brim of the cap, its skirt
// hanging out over the sidewalk. You only see it if you look up: a yellow
// tuft against the glass, which stirs when the wind comes down the
// street, and at night shows dark against the lit lantern. Robin has
// written R+L on the cork.
import { loft } from './assets/profiles.js';
import { add, line, ring, group, animateParts, pi } from './render.js';

const { sin, cos } = Math;
// The yellow nylon kind from the hardware store, not feathers.
const nylon = 0xf2c81f,
  rib = 0xe8b818;

// Built standing on the cork at the origin, skirt opening upward.
function shuttle() {
  // A leather-covered cork with a flat shoulder to receive the ribs.
  const cork = loft('parksCork', [
    [0, 0], [0.0008, 0.0046], [0.003, 0.0084], [0.007, 0.0115],
    [0.011, 0.01285], [0.0195, 0.013], [0.02, 0],
  ]);
  add(cork, 0, 0, 0, 1, 1, 1, 0xefe6cf);
  add('round', 0, 0.0215, 0, 0.0262, 0.004, 0.0262, 0x263d62);
  add('round', 0, 0.0239, 0, 0.0258, 0.0011, 0.0258, 0xf0ebe2);
  // Robin's R+L in marker, written across the curved side of the cork.
  for (const [x0, y0, x1, y1] of [
    [-6, 11, -6, 17], [-6, 17, -3, 16.6], [-3, 16.6, -3, 14.6],
    [-3, 14.6, -6, 14], [-5, 14, -2.8, 11], [-1, 14, 2, 14],
    [0.5, 12.5, 0.5, 15.5], [3.5, 17, 3.5, 11], [3.5, 11, 6, 11.2],
  ]) {
    const mark = (x, y) => [0.0131 * sin(x / 13), y / 1000, 0.0131 * cos(x / 13)];
    line(...mark(x0, y0), ...mark(x1, y1), 0.00037, 0x3e363f, 'twig');
  }
  // Cross ribs alternate direction in successive courses. Leave open cells
  // between the ribs so the lamp can shine through the swinging skirt.
  const at = (a, h) => {
    const r = 0.011 + (h - 0.024) * (0.021 / 0.054);
    return [r * sin(a), h, r * cos(a)];
  };
  for (let k = 0; k < 16; k++) {
    const a = k * pi / 8, b = a + pi / 8;
    line(...at(a, 0.024), ...at(a, 0.078), 0.00095, rib);
    for (let j = 0; j < 4; j++) {
      const y = 0.042 + j * 0.009;
      line(...at(a, y), ...at(b, y), 0.00082, nylon, 'twig');
      line(...at(a, y + (j % 2 ? 0.009 : 0)), ...at(b, y + (j % 2 ? 0 : 0.009)), 0.00077, nylon, 'twig');
    }
  }
  ring(0, 0.078, 0, 0.032, 0.0011, nylon, pi / 2);
  // The two threads that bind the quills.
  ring(0, 0.035, 0, 0.0165, 0.0012, 0x5f6a8a, pi / 2, 0, 'lit');
  ring(0, 0.048, 0, 0.0215, 0.0012, 0x5f6a8a, pi / 2, 0, 'lit');
}

export function shuttlecock() {
  // The east-curb lamp at (10.26, 6). Its cap spans y 4.49 to 4.75, 0.353
  // m in radius at the brim; the lantern's ribs come up to radius 0.278
  // at 4.5. The cork is wedged under the brim on the sidewalk side, at
  // radius 0.31, and the skirt hangs down and sideways from it.
  group(10.26, 4.465, 6, pi / 2 - 0.25, () =>
    group(0, 0, 0.305, 0, () =>
      animateParts(
        0,
        0,
        0,
        (m, t) => {
          // A gust now and then; still air in between.
          const gust = Math.max(0, sin(t * 0.37) * sin(t * 0.91 + 1)) ** 2;
          // Skirt pointing along the brim and down, a little outward, so
          // that from the sidewalk it is seen side on.
          m.makeRotationZ(2.27 + 0.07 * gust * sin(t * 6.3)).multiply(
            m.clone().makeRotationX(0.3 + 0.05 * gust * cos(t * 4.7)),
          );
          return false;
        },
        shuttle,
        30,
      ),
    ),
  );
}
