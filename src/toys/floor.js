import { loft, spring as helix } from '../assets/profiles.js';
import { cutout } from '../assets/miniatures.js';
// Low things at Tiny Town: a tin penguin that walks a metre when wound, a
// jack-in-the-box on the counter, and the den the children have made under
// the train table.
import { animateParts, add, box, ball, pole, line, ring, group, point, pi } from '../render.js';
import { paint, running, handle, smooth, now } from './kit.js';
import { den } from '../assets/toys/floor/den.js';

const { sin, cos, exp, min, max } = Math;

// Tin penguin, 9 cm, walks a metre along the floor and stops; wound again
// it turns and walks back.
export function penguin(x, z) {
  const st = { dir: 1, from: 0 };
  const T = 9;
  const walk = running(
    x,
    0,
    z,
    (m, e) => {
      const u = min(1, e / T),
        d = Number.isFinite(e) ? u - 0.06 * sin(pi * u) : 0,
        live = e < T ? 1 : 0,
        w = Number.isFinite(e) ? e : 0;
      const at = st.from + st.dir * d * 1.0;
      m.makeRotationY(st.dir > 0 ? 0 : pi);
      m.setPosition(0, 0, at);
      const r = (tmp ??= new m.constructor());
      m.multiply(r.makeRotationZ(live * 0.2 * sin(w * 10) * (1 - u * 0.6)));
      m.multiply(r.makeTranslation(0, live * 0.004 * Math.abs(sin(w * 10)), 0));
      return e >= T;
    },
    () =>
      group(x, 0, z, 0, () => {
        const navy = 0x1f2a44;
        ball(0, 0.045, 0, 0.055, 0.075, 0.05, navy, 'white', 'metal');
        ball(0, 0.042, 0.016, 0.04, 0.06, 0.03, 0xf1ece0, 'white', 'metal');
        ball(0, 0.087, 0.004, 0.04, 0.036, 0.038, navy, 'white', 'metal');
        add(
          loft(
            'tinBeak',
            [
              [0, 0.009, 0.006],
              [0.007, 0.008, 0.005],
              [0.018, 0],
            ],
            12,
          ),
          0,
          0.086,
          0.019,
          1,
          1,
          1,
          0xe58a24,
          'white',
          pi / 2 + 0.13,
          0,
          0,
          'metal',
        );
        line(0, 0.05, -0.018, 0, 0.05, -0.027, 0.006, paint.brass, 'pole', 'white', 'metal');
        for (const s of [-1, 1]) {
          ball(s * 0.011, 0.093, 0.02, 0.008, 0.008, 0.004, 0xffffff, 'white', 'metal');
          ball(s * 0.011, 0.093, 0.022, 0.004, 0.004, 0.003, 0x111111);
          add('ball', s * 0.03, 0.05, 0, 0.012, 0.05, 0.026, navy, 'white', 0, 0, s * 0.25, 'metal');
          add(
            cutout(
              'webFoot',
              [
                [-0.007, -0.008],
                [0.007, -0.008],
                [0.012, 0.019],
                [0.006, 0.016],
                [0.001, 0.023],
                [-0.006, 0.016],
                [-0.012, 0.019],
              ],
              0.005,
            ),
            s * 0.011,
            0,
            0.008,
            1,
            1,
            1,
            0xe58a24,
            'white',
            0,
            s * 0.07,
            0,
            'metal',
          );
          pole(0.011 * s, 0.01, 0.005, 0.006, 0.015, 0xea9633);
        }
        ball(0, 0.03, -0.022, 0.03, 0.02, 0.01, 0xc23a2a, 'white', 'metal');
      }),
    7,
  );
  // The key in his back turns while he goes.
  const key = running(
    x,
    0,
    z,
    (m, e) => {
      const u = min(1, e / T),
        d = Number.isFinite(e) ? u - 0.06 * sin(pi * u) : 0;
      m.makeRotationY(st.dir > 0 ? 0 : pi);
      m.setPosition(0, 0, st.from + st.dir * d);
      const r = (tmp ??= new m.constructor());
      if (e < T) {
        m.multiply(r.makeRotationZ(0.2 * sin(e * 10) * (1 - u * 0.6)));
        m.multiply(r.makeTranslation(0, 0.004 * Math.abs(sin(e * 10)), 0));
      }
      m.multiply(r.makeTranslation(0, 0.05, -0.027));
      m.multiply(r.makeRotationZ(e < T ? -e * 4 : 0));
      return e >= T;
    },
    () =>
      group(x, 0, z, 0, () => {
        line(0, 0, 0.009, 0, 0, -0.012, 0.002, paint.brass, 'pole', 'white', 'metal');
        line(-0.005, 0, -0.012, 0.005, 0, -0.012, 0.002, paint.brass);
        for (const s of [-1, 1]) ring(0.008 * s, 0, -0.012, 0.006, 0.0017, paint.brass, 0, 0, 'metal');
      }),
    7,
  );
  const ends = [point(x, 0.06, z), point(x, 0.06, z + 1)];
  const target = handle(
    x,
    0.06,
    z,
    0.08,
    () => (walk.n ? 'Wind him to walk back' : 'Wind the penguin'),
    (audio) => {
      if (now() - walk.t0 < T) return;
      if (walk.n) {
        st.from += st.dir;
        st.dir = -st.dir;
      }
      walk.start();
      key.start();
      target.at.copy(ends[st.dir > 0 ? 1 : 0]);
      audio.toy?.('wind');
    },
    2.1,
  );
}
let tmp = null;

// Pop goes the weasel, cranked: [midi, beats].
const weasel = [
  [60, 1],
  [60, 0.5],
  [62, 1],
  [62, 0.5],
  [64, 0.5],
  [67, 0.5],
  [64, 0.5],
  [60, 1],
  [55, 0.5],
  [60, 1],
  [60, 0.5],
  [62, 1],
  [62, 0.5],
  [64, 1.5],
  [60, 1],
  [55, 0.5],
  [60, 1],
  [60, 0.5],
  [62, 1],
  [62, 0.5],
  [64, 0.5],
  [67, 0.5],
  [64, 0.5],
  [60, 1],
];
const beat = 0.2;
const popAt = weasel.reduce((s, [, b]) => s + b, 0) * beat;

export function jackInTheBox() {
  const st = { up: false, mode: 'rest' };
  const S = 0.1;
  const tinColours = [0xc23a2a, 0xe6b23a, 0x2a5a8a, 0x3a7a4a];
  // The tin box, printed on its four sides.
  box(0, 0.003, 0, S - 0.007, 0.006, S - 0.007, 0x2a2420, 'white', 0, 0, 0, 'metal');
  for (let k = 0; k < 4; k++) {
    const a = (k * pi) / 2;
    group(0, 0, 0, a, () => {
      box(0, S / 2 + 0.001, S / 2 - 0.002, S - 0.008, S - 0.004, 0.004, tinColours[k], 'white', 0, 0, 0, 'metal');
      for (let j = 0; j < 4; j++)
        ball(-0.035 + 0.023 * j, S / 2, S / 2, 0.012, 0.012, 0.003, tinColours[(k + j + 1) % 4], 'white', 'metal');
      box(0, 0.004, S / 2, S - 0.008, 0.006, 0.005, paint.brass, 'white', 0, 0, 0, 'metal');
      pole(0.048, S / 2, 0.048, 0.0038, S, paint.brass);
      box(0, S - 0.004, S / 2, S - 0.008, 0.006, 0.006, 0xe6c46a, 'white', 0, 0, 0, 'metal');
    });
  }
  const crank = running(
    S / 2 + 0.006,
    0.05,
    0,
    (m, e) => {
      m.makeRotationX(st.mode === 'crank' && e < popAt ? e * 9 : 0);
      return st.mode !== 'crank' || e >= popAt;
    },
    () =>
      group(S / 2 + 0.006, 0.05, 0, 0, () => {
        line(-0.007, 0, 0, 0.012, 0, 0, 0.003, paint.brass, 'pole', 'white', 'metal');
        line(0.012, 0, 0, 0.012, 0.03, 0, 0.0025, paint.brass, 'pole', 'white', 'metal');
        line(0.012, 0.03, 0, 0.026, 0.03, 0, 0.004, 0x3a2418);
      }),
    4,
  );
  const lift = (e) =>
    st.mode === 'crank'
      ? e < popAt
        ? 0
        : 1 - exp(-5 * (e - popAt)) * cos(16 * (e - popAt))
      : st.mode === 'down'
        ? 1 - smooth(e / 0.3)
        : 0;
  const lid = running(
    0,
    S,
    -S / 2,
    (m, e) => {
      const open =
        st.mode === 'crank'
          ? e < popAt
            ? 0
            : smooth((e - popAt) / 0.07)
          : st.mode === 'down'
            ? 1 - smooth(e / 0.3)
            : 0;
      m.makeRotationX(-2.3 * open);
      return e > popAt + 3;
    },
    () =>
      group(0, S, -S / 2, 0, () => {
        box(0, 0.003, S / 2, S + 0.004, 0.006, S + 0.004, 0xe6c46a, 'white', 0, 0, 0, 'metal');
        ball(0, 0.008, S - 0.004, 0.012, 0.008, 0.006, 0xc23a2a, 'white', 'metal');
      }),
    4,
  );
  const jack = running(
    0,
    0.02,
    0,
    (m, e) => {
      const h = lift(e);
      m.makeTranslation(0, 0.13 * h, 0);
      const r = (tmp ??= new m.constructor());
      m.multiply(r.makeScale(1, 0.68 + 0.32 * min(1, h), 1));
      return e > popAt + 3;
    },
    () => {
      // A turned wooden head under a pointed cap, a ruff, a felt collar.
      ball(0, 0.055, 0, 0.05, 0.055, 0.05, 0xf0c9a0);
      ball(0, 0.052, 0.023, 0.012, 0.012, 0.01, 0xc23a2a);
      for (const s of [-1, 1]) ball(s * 0.012, 0.064, 0.022, 0.006, 0.008, 0.004, 0x1a1414);
      add('cap', 0, 0.098, 0, 0.044, 0.05, 0.044, 0x2a5a8a);
      ball(0, 0.125, 0, 0.012, 0.012, 0.012, 0xe6b23a);
      for (let k = 0; k < 10; k++) {
        const a = (k * pi) / 5;
        ball(0.026 * cos(a), 0.026, 0.026 * sin(a), 0.022, 0.012, 0.022, k % 2 ? 0xefe1b6 : 0xc23a2a);
      }
    },
    4,
  );
  // The spring stretches between the floor of the box and his collar.
  const spring = running(
    0,
    0.012,
    0,
    (m, e) => {
      m.makeScale(1, 0.12 + 1.31 * lift(e), 1);
      return e > popAt + 3;
    },
    () => {
      add(helix('popSpring', 7, 0.018, 0.0016, 0.1), 0, 0.012, 0, 1, 1, 1, paint.steel, 'white', 0, 0, 0, 'metal');
    },
    4,
  );
  const all = [crank, lid, jack, spring];
  handle(
    0,
    0.06,
    0,
    0.08,
    () => (st.up ? 'Push the jack back in' : 'Turn the handle'),
    (audio) => {
      const busy = st.mode === 'crank' && now() - jack.t0 < popAt + 0.5;
      if (busy) return;
      if (st.up) {
        st.mode = 'down';
        st.up = false;
        audio.hand('lid', false);
      } else {
        st.mode = 'crank';
        st.up = true;
        audio.toy?.('crank', weasel, beat);
        setTimeout(() => audio.toy?.('pop'), popAt * 1000);
      }
      for (const p of all) p.start();
    },
  );
}

export { den };
