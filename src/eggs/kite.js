import { ribbon } from '../assets/minuscule.js';
// Up in the plane tree outside 46, caught in the lower crown: a red paper
// kite on two garden canes, with a tail of rag bows, and its string
// hanging down through the branches to just within a grown-up's reach. Pull the string and the kite comes out of the leaves
// and sideslips down to the pavement. World frame, from street().
import { animateParts, group, ball, line, plane, pi } from '../render.js';
import { touch } from '../touch.js';
import { egg, play } from './kit.js';

// The tree is the first west bed (garden-height.js: 1.06, -0.84); the kite
// hangs on its street side, clear of the trunk.
const K = [1.72, 3.75, -0.45],
  // The loose end of the string, at a stretch from the pavement.
  E = [1.58, 2.0, -0.15],
  tilt = -0.35,
  span = 0.5;
export function kite() {
  const now = () => performance.now() / 1000;
  let since = -99;
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  // The kite: from where it hangs, down to the flags north of the bed.
  const fall = [-0.27, 0.004 - K[1], -1.6];
  const body = animateParts(
    ...K,
    (m) => {
      if (since < 0) return true;
      const t = (now() - since) / 2.6,
        e = ease(t),
        sway = Math.sin(t * 7) * 0.25 * (1 - e) * (t < 1 ? 1 : 0);
      m.makeRotationX((-pi / 2 - tilt) * e + 0.3 * sway).setPosition(fall[0] * e + sway, fall[1] * e, fall[2] * e);
      return t >= 1;
    },
    () => {
      const paper = 0xc23a2c,
        cane = 0xb59a62;
      // Built hanging: facing south toward the search's start, leaning
      // back into the branches.
      const f = (x, y) => [K[0] + x, K[1] + y * Math.cos(tilt), K[2] + y * Math.sin(tilt)];
      plane(...K, span, span, paper, 'white', 0, tilt, pi / 4, 'lit');
      plane(
        K[0],
        K[1] - 0.001 * Math.sin(tilt),
        K[2] - 0.001 * Math.cos(tilt),
        span,
        span,
        0x8e2a20,
        'white',
        pi,
        -tilt,
        pi / 4,
        'lit',
      );
      line(...f(0, -0.35), ...f(0, 0.35), 0.0035, cane);
      line(...f(-0.35, 0), ...f(0.35, 0), 0.0035, cane);
      // The tail: a string and six bows of torn sheet, red and white.
      let prev = f(0, -0.35);
      for (let k = 0; k < 6; k++) {
        const p = f(0.02 * Math.sin(k * 1.7), -0.42 - k * 0.12);
        line(...prev, ...p, 0.0012, 0xd8d0c0);
        prev = p;
        const col = k % 2 ? 0xe8e2d6 : 0xb8332b;
        group(
          ...p,
          0,
          () => {
            ball(0, 0, 0, 0.011, 0.011, 0.007, col);
            for (const s of [-1, 1])
              ribbon(
                'ragBow' + s,
                7,
                (t, d) => [
                  s * t * 0.036,
                  (2 * d - 1) * (0.002 + 0.011 * t) - 0.01 * t * t,
                  0.003 * Math.sin(t * 7 + s * d),
                ],
                col,
              );
          },
          1,
          tilt,
          0.37 * Math.sin(k * 12),
        );
      }
    },
    6,
  );
  body.asleep = true;
  // The string: from the bridle down through the leaves. Once the kite is
  // down it lies along the flags from where its end hung.
  const d = [K[0] - E[0], K[1] - E[1], K[2] - E[2]],
    lie = -Math.atan2(d[1], -d[2]);
  const cord = animateParts(
    ...E,
    (m) => {
      if (since < 0) return true;
      const t = (now() - since - 0.2) / 2.4,
        e = ease(t);
      m.makeRotationX(lie * e).setPosition(0, (0.003 - E[1]) * e, 0);
      return t >= 1;
    },
    () => line(...E, ...K, 0.0013, 0xd8d0c0),
    6,
  );
  cord.asleep = true;
  let down = false;
  const end = touch(
    ...E,
    0.05,
    1.9,
    () => (down ? 'Pick up the string' : 'Pull the string'),
    () => {
      if (down) return;
      down = true;
      since = now();
      body.asleep = cord.asleep = false;
      play('kite', 0);
      setTimeout(() => play('kite', 1), 2500);
      end.at.set(E[0], 0.02, E[2]);
      egg(
        'kite',
        'Out of the tree',
        'Pulled the string hanging from the plane tree outside 46 and brought its kite down.',
      );
    },
  );
}
