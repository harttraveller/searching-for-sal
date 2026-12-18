// The road-side cap of the hydrant outside 46 unscrews. The main valve is
// shut, but its seat has wept for years: the barrel stands full to the
// nozzle, so what is in it pours out over the flags, into the gutter and
// down the grate, and dwindles to a drip. Put the cap back and it waits to
// fill again.
import * as T from 'three';
import { animateParts, add, line, plane, point } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';

const { min, max, sin } = Math;
const now = () => performance.now() / 1000;
const ease = (s) => s * s * (3 - 2 * s);
const spin = new T.Matrix4();
const st = { off: false, t: -9, back: -9, filled: true, audio: null, at: null };
// How much is running, 0…1, t seconds after the cap came off.
function flow(t) {
  if (!st.filled) return 0;
  if (t < 0.5) return 0;
  return min(1, (t - 0.5) / 0.7) * (t < 26 ? 1 : max(0.06, 1 - (t - 26) / 14));
}
// The cap, in the frame of the nozzle (axis +z, tip at z 0.29, y 0.564).
// 'build' makes it as it stands screwed on.
export function hydrantCap(build) {
  const motion = animateParts(
    0,
    0.564,
    0.26,
    (m) => {
      const t = now();
      const s = st.off ? min(1, (t - st.t) / 0.9) : max(0, 1 - (t - st.back) / 0.9);
      // A turn and a half off the thread, then down onto the flags.
      const u = min(1, s / 0.55),
        d = ease(max(0, (s - 0.55) / 0.45));
      m.makeRotationZ(-9.4 * ease(u) * (st.off ? 1 : 1));
      m.premultiply(spin.makeRotationX(1.45 * d));
      m.premultiply(spin.makeTranslation(0.03 * d, -0.53 * d, 0.04 * ease(u) + 0.17 * d));
      return st.off ? s >= 1 : s <= 0;
    },
    build,
    14,
  );
  motion.asleep = true;
  st.cap = motion;
  st.at = point(0, 0.564, 0.3);
  touch(
    0,
    0.564,
    0.29,
    0.11,
    1.5,
    () => (st.off ? 'Screw the cap back on' : 'Unscrew the cap'),
    (audio, notify) => {
      st.audio = audio;
      const t = now();
      if (!st.off && t - st.back < 1) return;
      st.off = !st.off;
      motion.asleep = false;
      if (st.off) {
        st.t = t;
        // The seat weeps: a minute and a half with the cap on fills it.
        if (!st.filled && t - st.back > 90) st.filled = true;
        audio.hand('metal', true);
        if (st.filled) {
          audio.fixture('bath', true, [st.at.x, 0.3, st.at.z], 0.8);
          st.water.asleep = false;
          worked.listen?.('egg', {
            id: 'hydrant-cap',
            name: 'Standing water',
            line: 'Took the cap off the hydrant outside 46 and let the barrel run out into the gutter.',
          });
        } else notify('A few drops, and the barrel echoes. It has not filled again yet.', 3000);
        worked.listen?.('tap', { id: 'hydrant', on: true });
      } else {
        st.back = t;
        audio.hand('metal', false);
        audio.fixture('bath', false, [st.at.x, 0.3, st.at.z]);
        worked.listen?.('tap', { id: 'hydrant', on: false });
      }
    },
  ).arm = true;
}
// The water, in the hydrant's own frame (world-aligned, centre at its foot,
// the road-side nozzle along +x). It grows out of the nozzle, runs, and
// shrinks back to it.
export function hydrantWater(kerb, grate) {
  const blue = 0x9fb3b8,
    film = 0xc7d2d4;
  st.water = animateParts(
    0.29,
    0.564,
    0,
    (m) => {
      const t = now() - st.t;
      let f = st.off ? flow(t) : 0;
      if (st.off && t > 40) {
        st.filled = false;
        st.audio?.fixture('bath', false, [st.at.x, 0.3, st.at.z]);
      }
      if (!st.off || t > 40) {
        m.makeScale(0, 0, 0);
        return !st.off || t > 40;
      }
      const g = max(0.001, f);
      m.makeScale(g, g, g);
      // A little waver in the pour.
      m.elements[4] += 0.012 * sin(now() * 23);
    },
    () => {
      // The pour: out of the nozzle and down, a fat stream that thins.
      let last = [0.29, 0.564, 0];
      for (let k = 1; k <= 7; k++) {
        const u = k / 7,
          p = [0.29 + 0.16 * u, 0.564 - 0.56 * u * u, 0.004 * sin(k)];
        line(...last, ...p, 0.07 - 0.03 * u, blue, 'pole', 'white', 'dew');
        last = p;
      }
      // Spread on the flags, a run to the kerb, over its face, the gutter
      // to the grate.
      plane(0.43, 0.0022, 0, 0.26, 0.3, film, 'white', 0, -Math.PI / 2, 0, 'rainpool');
      const [kx, gx, gz] = [kerb, grate[0], grate[1]];
      plane((0.45 + kx) / 2, 0.0021, 0.03, kx - 0.45, 0.2, film, 'white', 0, -Math.PI / 2, 0, 'rainpool');
      plane(kx + 0.004, -0.06, 0.03, 0.18, 0.12, film, 'white', Math.PI / 2, 0, 0, 'rainpool');
      const dx = gx - kx,
        dz = gz;
      plane(
        kx + dx / 2,
        -0.1175,
        dz / 2,
        0.16,
        Math.hypot(dx, dz) + 0.1,
        film,
        'white',
        Math.atan2(dx, dz),
        -Math.PI / 2,
        0,
        'rainpool',
      );
      for (let k = 0; k < 5; k++)
        add(
          'pebble',
          kx + 0.01,
          -0.03 - 0.02 * k,
          0.03 + 0.03 * sin(k * 2),
          0.03,
          0.04,
          0.02,
          blue,
          'white',
          0,
          0,
          0,
          'dew',
        );
    },
    // Far enough that it is posed away before anyone sees it.
    60,
  );
}
