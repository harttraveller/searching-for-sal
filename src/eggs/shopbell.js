import { loft, spring } from '../assets/profiles.js';
// Over the door of Tiny Town Toys: a brass shop bell on a coiled spring
// bracket, screwed to the head of the frame inside, at the height a door
// leaf would strike it. The leaf is propped open now and the bell is
// rung by whoever passes under it, a bright peal going in or out. Come in
// backwards, as children do to make it ring, and it rings the other way:
// the peal runs down instead of up. Shop frame of 45, from facade().
import { animateParts, add, ball, line, pole, ring, pi } from '../render.js';
import { egg, every, play, at } from './kit.js';

// interiors.js: the door of 45 at local x -0.3, 1.75 m wide; shopfronts.js:
// set back 0.061, head at 2.41.
const D = -0.3,
  back = 0.061,
  head = 2.41;
export function shopBell(id) {
  if (id !== 1) return;
  const x = D + 0.52,
    y = head - 0.1,
    z = -back - 0.16,
    brass = 0xc29a4e;
  // The bracket: a flat iron arm out of the frame, then a coil.
  line(x, y + 0.1, -back - 0.02, x, y + 0.1, z, 0.008, 0x2b2824);
  add(spring('bellSpring', 6, 0.012, 0.0022, 0.054), x, y + 0.041, z, 1, 1, 1, 0x6b675e, 'white', 0, 0, 0, 'metal');
  for (const h of [0.04, 0.096]) line(x, y + h, z, x + 0.012, y + h, z, 0.003, 0x6b675e);
  pole(x, y + 0.098, -back - 0.02, 0.024, 0.013, 0x413f3c);
  let since = -99,
    down = false;
  const bell = animateParts(
    x,
    y + 0.04,
    z,
    (m) => {
      const t = (performance.now() - since) / 1000;
      m.makeRotationX(t < 3 ? 0.5 * Math.exp(-t * 1.6) * Math.sin(t * 13) : 0);
      return t > 3;
    },
    () => {
      add(
        loft('doorChime', [
          [-0.03, 0.036],
          [-0.029, 0.037],
          [-0.026, 0.037],
          [-0.022, 0.032],
          [-0.013, 0.026],
          [0.015, 0.023],
          [0.024, 0.019],
          [0.03, 0.009],
          [0.03, 0],
          [0.027, 0],
          [0.024, 0.011],
          [0.016, 0.019],
          [-0.012, 0.022],
          [-0.025, 0.029],
          [-0.03, 0.033],
          [-0.03, 0.036],
        ]),
        x,
        y,
        z,
        1,
        1,
        1,
        brass,
        'white',
        0,
        0,
        0,
        'alloy',
      );
      pole(x, y - 0.006, z, 0.002, 0.061, 0x71561d);
      ring(x, y + 0.008, z, 0.024, 0.0012, 0x896630, pi / 2);
      pole(x, y + 0.035, z, 0.008, 0.02, brass, 'white', 'alloy');
      ball(x, y - 0.035, z, 0.014, 0.014, 0.014, 0x8a6a34, 'white', 'alloy');
    },
    14,
  );
  bell.asleep = true;
  const o = at(D, 0, 0),
    i = at(D, 0, -1),
    a = at(D + 1, 0, 0),
    w = [i[0] - o[0], i[2] - o[2]],
    u = [a[0] - o[0], a[2] - o[2]];
  let side = 0;
  every((s) => {
    if (Math.abs(s.feet) > 0.2) return void (side = 0);
    const dx = s.x - o[0],
      dz = s.z - o[2],
      along = dx * u[0] + dz * u[1],
      into = dx * w[0] + dz * w[1];
    if (Math.abs(along) > 0.8 || Math.abs(into) > 0.6) return void (side = 0);
    const now = into > 0.05 ? 1 : into < -0.15 ? -1 : 0;
    if (!now || now === side) return;
    const was = side;
    side = now;
    if (!was || s.size > 1) return;
    // Facing: the look along the floor, against the way in.
    const facing = -Math.sin(s.yaw) * w[0] - Math.cos(s.yaw) * w[1];
    down = now === 1 && facing < -0.3;
    since = performance.now();
    bell.asleep = false;
    play('shopbell', down ? 1 : 0);
    if (down)
      egg(
        'bell-backwards',
        'The other way',
        'Walked backwards into Tiny Town Toys and heard the bell over the door ring the other way.',
      );
  });
}
