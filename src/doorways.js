import { ribbon } from './assets/minuscule.js';
import { vessel } from './assets/miniatures.js';
// Things just inside the street doors of the east row that a hand tries
// first: a mat with something under it, a crock of pinwheels, a box of
// takeout menus. Each is called from its shop's own answers file, in the
// shop's frame (x along the street, the street toward +z, the floor at 0).
import { add, box, ball, pole, line, group, animateParts, point, pi } from './render.js';
import { swing } from './works.js';
import { touch } from './touch.js';

const { sin, cos } = Math;
const now = () => performance.now() / 1000;

// A coir mat lifted by its edge nearest the street. 'under' builds what
// lies under it, at floor level, before the mat goes down over it.
export function doormat(x, z, w, d, under, { coir = 0x8d6a3c, edge = 0x3b2a1b, kind = 'mat' } = {}) {
  under?.();
  swing(
    x,
    0.002,
    z - d / 2,
    -1.05,
    {
      axis: 'x',
      title: ['Lift the mat', 'Put the mat down'],
      sound: 'cloth',
      kind,
      time: 0.55,
      reach: 1.9,
    },
    () => {
      box(x, 0.008, z, w, 0.014, d, coir, 'white', 0, 0, 0, 'velvet');
      for (const s of [-1, 1]) {
        box(x, 0.0155, z + s * (d / 2 - 0.025), w - 0.02, 0.002, 0.03, edge, 'white', 0, 0, 0, 'velvet');
        box(x + s * (w / 2 - 0.025), 0.0155, z, 0.03, 0.002, d - 0.02, edge, 'white', 0, 0, 0, 'velvet');
      }
    },
  );
}

// A thing turned by the wall clock for a while after a hand starts it.
// pose(m, e) gets e, the seconds since the start (Infinity before any),
// and returns true once it rests.
export function turning(x, y, z, pose, build, radius = 6) {
  const st = { t0: -Infinity };
  const motion = animateParts(x, y, z, (m) => pose(m, now() - st.t0), build, radius);
  st.start = () => {
    st.t0 = now();
    motion.asleep = false;
  };
  st.busy = (t) => now() - st.t0 < t;
  return st;
}

// A crock of paper pinwheels on sticks; a breath of air from the door, or
// a hand, sets every one going for a few seconds.
export function pinwheels(x, z, colours) {
  const T = 7;
  group(x, 0, z, 0, () => {
    // The crock: salt-glazed, a blue band.
    vessel(0, 0, 0, 0.12, 0.32, 0xb8ab90, 'mug', 'porcelain');
    vessel(0, 0.241, 0, 0.12, 0.024, 0x3a5a8a, 'sleeve', 'porcelain');
    pole(0, 0.27, 0, 0.101, 0.007, 0x372b1d);
  });
  const heads = [];
  for (let k = 0; k < 7; k++) {
    const a = k * 2.4,
      r = 0.035 + 0.02 * (k % 3),
      hx = x + r * sin(a) + 0.12 * sin(a) * (k % 2 ? 1 : 0.6),
      hz = z + r * cos(a) + 0.1 * cos(a),
      hy = 0.72 + 0.11 * ((k * 5) % 4),
      dir = k % 2 ? 1 : -1;
    line(x + 0.6 * r * sin(a), 0.3, z + 0.6 * r * cos(a), hx, hy, hz, 0.004, 0xd8c8a0);
    line(hx, hy, hz, hx, hy, hz + 0.018, 0.002, 0x8b836e);
    heads.push(
      turning(
        hx,
        hy,
        hz + 0.012,
        (m, e) => {
          const w = 18 + 3 * k;
          m.makeRotationZ(dir * (e < T ? w * (e - (e * e) / (2 * T)) : 0));
          return e >= T;
        },
        () => {
          ball(hx, hy, hz + 0.014, 0.012, 0.012, 0.01, 0xe9d7a8);
          for (let v = 0; v < 4; v++) {
            const b = (v * pi) / 2 + 0.3 * k;
            group(
              hx,
              hy,
              hz + 0.01,
              0,
              () => {
                ribbon(
                  'foldedPinwheel',
                  14,
                  (t, s) => {
                    const bend = sin(pi * t);
                    return s
                      ? [0.056 * (1 - t), 0.025 * (1 - t), 0.014 * bend]
                      : [0.007 + 0.04 * bend, -0.023 * bend, 0.019 * bend - 0.003 * t];
                  },
                  colours[(k + v) % colours.length],
                );
              },
              1,
              0,
              b,
            );
          }
        },
      ),
    );
  }
  touch(
    x,
    0.86,
    z,
    0.22,
    1.9,
    () => (heads[0].busy(T - 1) ? 'Blow on the pinwheels again' : 'Blow on the pinwheels'),
    (audio) => {
      for (const h of heads) h.start();
      audio.hand('paper');
      audio.answers?.('propeller');
    },
  );
}

// A wall box of takeout menus: one is drawn out, looked at, and pushed
// back. In the box's own frame, its face toward +z, its foot at y 0.
export function menuBox(build, menu) {
  const st = turning(
    0,
    0,
    0,
    (m, e) => {
      const u = e < 0.35 ? e / 0.35 : e < 2.6 ? 1 : e < 3 ? 1 - (e - 2.6) / 0.4 : 0;
      m.makeTranslation(0, 0.11 * u, 0.012 * u);
      return e >= 3;
    },
    menu,
  );
  build?.();
  touch(
    0,
    0.1,
    0.03,
    0.12,
    1.8,
    () => (st.busy(2.6) ? 'Put the menu back' : 'Draw out a menu'),
    (audio) => {
      if (st.busy(2.6)) st.t0 = now() - Math.max(2.6, now() - st.t0);
      else st.start();
      audio.answers?.('paper');
    },
  );
  return st;
}
