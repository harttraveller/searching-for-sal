// What the east roofs share: chalk on the tar, a lamp that comes on with
// the dusk, a part put out of sight while it is off. Roof frame (the shop
// frame at roof level: x across the lot, z back from the street wall, y up
// from the deck).
import { animateParts, canvas, plane, pi, point, textures, tintPart, capture } from '../render.js';
import { mover } from '../works.js';
import { variation } from '../street-trees.js';
import { day } from '../hours.js';
import { every } from '../eggs/kit.js';

const { sin } = Math;
// One stroke of sidewalk chalk from (x, z) to (x1, z1). The dust is the
// yard's own sheet (court-life.js paints the same one).
export function chalk(x, z, x1, z1, c, width = 0.046, y = 0.0045) {
  if (!textures.chalkDust)
    canvas('chalkDust', 320, 64, (pen, w, h) => {
      const r = variation(519);
      for (let i = 0; i < 14000; i++) {
        const u = r(),
          v = (r() + r() + r() - 1.5) * 0.3;
        const Y = h * (0.5 + v * (1.3 - 0.36 * u) + 0.037 * sin(9 * u) + 0.014 * sin(38 * u));
        const a = Math.min(1, 0.3 + r() + 0.15 * (1 - u)) * 234;
        pen.fillStyle = 'rgb(' + a + ',' + a + ',' + a + ')';
        pen.fillRect(u * w, Y, r(0.4, 3), r(0.6, 2.9));
      }
    });
  plane((x + x1) / 2, y, (z + z1) / 2, Math.hypot(x1 - x, z1 - z) + 0.003, width, c, 'chalkDust', -Math.atan2(z1 - z, x1 - x), -pi / 2, 0, 'chalk');
}
// A polyline of chalk.
export function scrawl(points, c, width) {
  for (let i = 1; i < points.length; i++) chalk(...points[i - 1], ...points[i], c, width);
}
// Is it dark enough that somebody up here would have a lamp on?
export const dusk = () => {
  const h = ((day.hour % 24) + 24) % 24;
  return h > 18.3 || h < 6.4;
};
// A set of glowing pieces that follow the dusk until somebody works them by
// hand, and after that stay as they were left. 'also' is told each change.
export function evening(build, also = () => {}) {
  const parts = capture(build);
  const state = { on: true, byHand: false };
  const set = (on) => {
    if (on === state.on) return;
    state.on = on;
    for (const p of parts) tintPart(p, on ? 1 : 0.16);
    also(on);
  };
  every(() => {
    if (!state.byHand) set(dusk());
  });
  return {
    state,
    toggle() {
      state.byHand = true;
      set(!state.on);
      return state.on;
    },
    set,
  };
}
// Parts that stand where they are built while 'shown()' says so, and are
// put three metres under the deck while not (a stream of water, a lamp's
// light on the tar). Never scaled to nothing.
export function shownWhile(shown, build) {
  const a = animateParts(
    0,
    0,
    0,
    (m) => {
      m.makeTranslation(0, shown() ? 0 : -3, 0);
      return true;
    },
    build,
    12,
  );
  return a;
}
// The red handwheel of a tank's feed valve (towers.js builds it in the
// tank's own frame, the stem at (0.462, 0.937, 0)). On the roofs listed
// here it turns, and the water is heard in the pipe while it stands open.
export function handwheel(id, build) {
  if (id !== 3 && id !== 7) return build();
  const at = point(0.462, 0.9, 0);
  mover(
    0.462,
    0.937,
    0,
    (m, s) => m.makeRotationY(-2.5 * Math.PI * s),
    {
      title: ['Open the valve under the tank', 'Shut the valve under the tank'],
      sound: 'crank',
      kind: 'valve',
      time: 1.1,
      reach: 2.0,
      hit: [0.462, 0.937, 0, 0.22, 0.1, 0.22],
      then(open, audio) {
        audio.fixture('tap', open, [at.x, at.y, at.z], 0.7);
      },
    },
    build,
  );
}
