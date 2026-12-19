import { vessel } from '../assets/miniatures.js';
// The coffee mill in front of the tea and coffee bay: a two-wheel cast
// iron mill in red with a gold line, on its own oak stand, the hopper
// half full of the house blend and a stack of kraft bags beside it. The
// wheels turn when the handle is worked and the beans crack in the burrs.
// World frame; the stand faces into the shop (+z).
import { add, animateParts, ball, box, group, line, pi, pole, ring, wall } from '../render.js';
import { touch } from '../touch.js';
import { brass } from '../block.js';

const red = 0x8f1f17,
  gold = 0xc9a23e,
  oak = 0x7a4a26,
  now = () => performance.now() / 1000;

export function mill() {
  const st = { start: -9, angle: 0 };
  group(-6.5, 0, -1.98, 0, () => {
    wall(0, 0.41, 0, 0.5, 0.82, 0.4, oak, 'wood');
    box(0, 0.83, 0, 0.54, 0.024, 0.44, 0x8a5631, 'wood');
    box(0, 0.42, 0.203, 0.4, 0.3, 0.006, 0x6a3e1f, 'wood');
    ball(0, 0.5, 0.21, 0.025, 0.025, 0.012, brass, 'white', 'metal');
    // The mill: plinth, barrel, hopper, the grounds cup in front.
    box(0, 0.862, 0, 0.3, 0.04, 0.22, red);
    pole(0, 1.0, 0, 0.075, 0.24, red);
    ring(0, 1.0, 0, 0.076, 0.004, gold, pi / 2);
    add('cap', 0, 1.2, 0, 0.2, 0.15, 0.2, brass, 'white', pi, 0, 0, 'metal');
    pole(0, 1.27, 0, 0.098, 0.008, 0x2b1a12);
    ball(0, 1.34, 0, 0.04, 0.05, 0.04, brass, 'white', 'metal');
    vessel(0, 0.9, 0.11, 0.045, 0.06, brass, 'tin', 'metal');
    pole(0, 0.95, 0.11, 0.04, 0.012, 0x3a2414);
    // Axle and bearing bosses for the two wheels.
    add('pole', 0, 1.08, 0, 0.04, 0.34, 0.04, 0x2a2624, 'white', 0, 0, pi / 2, 'metal');
    const wheels = animateParts(
      0,
      1.08,
      0,
      (m) => {
        const u = Math.min(1, (now() - st.start) / 2.6),
          e = u * u * (3 - 2 * u);
        m.makeRotationX(st.angle + e * 2.5 * 2 * pi);
        if (u >= 1) {
          st.angle = (st.angle + 2.5 * 2 * pi) % (2 * pi);
          st.start = -9;
          return true;
        }
      },
      () => {
        for (const x of [-0.15, 0.15]) {
          ring(x, 1.08, 0, 0.23, 0.016, red, 0, pi / 2);
          add('pole', x, 1.08, 0, 0.07, 0.03, 0.07, red, 'white', 0, 0, pi / 2);
          for (let k = 0; k < 6; k++) {
            const a = (k * pi) / 3 + 0.3;
            line(
              x,
              1.08 + 0.03 * Math.cos(a),
              0.03 * Math.sin(a),
              x,
              1.08 + 0.22 * Math.cos(a),
              0.22 * Math.sin(a),
              0.009,
              red,
            );
          }
        }
        // The handle on the right wheel's rim.
        add('pole', 0.19, 1.08 + 0.22, 0, 0.022, 0.08, 0.022, 0x2b1a12, 'white', 0, 0, pi / 2);
      },
      9,
    );
    // Bags, a scoop and the beans' spill.
    for (let k = 0; k < 5; k++)
      box(-0.19, 0.846 + k * 0.004, 0.08, 0.11, 0.004, 0.17, 0xb48a5c, 'white', 0, 0.05 * k, 0);
    box(0.17, 0.92, 0.1, 0.09, 0.15, 0.06, 0xa77c50);
    line(0.16, 0.85, -0.12, 0.23, 0.85, -0.06, 0.012, 0xb9bcbd, 'pole', 'white', 'metal');
    for (let k = 0; k < 9; k++)
      add(
        'ball',
        0.08 + 0.02 * Math.sin(k * 2.3),
        0.845,
        0.12 + 0.02 * Math.cos(k * 1.7),
        0.009,
        0.006,
        0.007,
        0x3a2414,
        'white',
        0,
        k,
        0,
      );
    touch(0.19, 1.2, 0, 0.12, 1.6, 'Turn the coffee mill', (a) => {
      if (st.start > 0) return;
      st.start = now();
      wheels.asleep = false;
      a.market?.('grind');
    });
  });
}
