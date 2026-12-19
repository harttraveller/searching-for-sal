import { mm, sweep, sectioned, coat, bands, oval } from './assets/wildlife.js';
// A praying mantis on the street-cleaning sign pole at the curb. It is the end
// of October and she is a big Chinese mantis gone half to straw colour,
// clinging head-up to the green post at eye height, rocking a little in
// the wind the way mantises do to pass for a leaf. A hand's breadth
// below her is the frothy tan egg case she laid on the pole last week.
// She watches people go by: walk past and the triangular head turns on
// its thin neck to follow you, the dark false pupils in her eyes always
// looking straight back. Reach out and she raises her folded forelegs,
// cocks her head, and lowers them again.
import * as T from "three";
import { add, line, group, animateParts, eye, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";

const { sin, cos, min, max, hypot, atan2, exp } = Math;

// The regulation sign pole (street-furniture.js: regulations(10.274,
// -1.749, 1, false)), radius 0.041. Our frame is turned so that local +z
// points out of the pole towards the sidewalk and the houses (world +x),
// on the side under the sign face that people stop to read.
const post = { x: 10.274, z: -1.749, r: 0.041 };
const yaw = pi / 2;
const body = 0x8c9353,
  straw = 0xb3a46b,
  leaf = 0x6d8a3c,
  joint = 0x6f6a3f,
  eyeTint = 0xcfc883,
  pupil = 0x15140f,
  froth = 0xc7ad86,
  seam = 0x8f7655;

const R = post.r;
const head = new T.Vector3(0, 1.458, 0.057);
const shoulder = new T.Vector3(0, 1.448, 0.058);

const state = { last: null, a: 0, e: 0.35, raise: 0, poke: -100 };
const swayOf = (t) =>
  0.045 * sin(t * 1.63) * (0.55 + 0.45 * sin(t * 0.31 + 1.2)) +
  0.012 * sin(t * 4.1);

// Where the visitor's eye is, in the pole's frame.
function toLocal(v) {
  return new T.Vector3(post.z - v.z, v.y, v.x - post.x);
}
const look = new T.Matrix4(),
  roll = new T.Matrix4(),
  turn = new T.Matrix4(),
  there = new T.Matrix4(),
  back = new T.Matrix4(),
  dir = new T.Vector3(),
  zero = new T.Vector3(),
  up = new T.Vector3(0, 1, 0);

// Sway about the pole axis, carried into a pivot frame centred on p.
function swayAbout(m, p, s) {
  back.makeTranslation(-p.x, -p.y, -p.z);
  turn.makeRotationY(s);
  there.makeTranslation(p.x, p.y, p.z);
  return m.copy(back).multiply(turn).multiply(there);
}

// Ease the head towards the visitor once per frame, whichever pose runs.
function think(t) {
  if (state.last === t) return;
  const dt = state.last === null ? 0 : min(0.1, max(0, t - state.last));
  state.last = t;
  const v = toLocal(eye.position).sub(head);
  const near = v.length() < 3.2;
  let a = 0,
    e = 0.35;
  if (near) {
    a = max(-1.25, min(1.25, atan2(v.x, v.z)));
    e = max(-0.85, min(0.95, atan2(v.y, hypot(v.x, v.z))));
  }
  const k = 1 - exp(-dt * (near ? 3.2 : 1.1));
  state.a += (a - state.a) * k;
  state.e += (e - state.e) * k;
  const since = t - state.poke;
  const goal = since >= 0 && since < 3.4 ? 1 : 0;
  state.raise += (goal - state.raise) * (1 - exp(-dt * (goal ? 5 : 1.6)));
}

function leg(a, b, c, r) {
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const key = 'mantisLimb' + a.join(',');
  sweep(
    key,
    [
      [...a, r * 1.22],
      [...lerp(a, b, 0.5), r],
      [...lerp(a, b, 0.93), 0.74 * r],
      [...b, 1.04 * r],
      [...lerp(b, c, 0.16), 0.75 * r],
      [...lerp(b, c, 0.82), 0.57 * r],
      [...c, 0.42 * r],
      [c[0] * 1.06, c[1] + 0.002, c[2] * 0.95, 0],
    ],
    joint,
    'white',
    7,
    20,
  );
}
function eggCase() {
  group(0, 0, 0, 0.5, () =>
    mm(
      () => {
        const profile = [];
        for (let j = 0; j < 42; j++) {
          const t = j / 41,
            r = 12 * sin(t * pi) ** 0.52 * (j % 2 ? 0.88 : 1);
          profile.push([36 * t - 18, r, r * 0.76]);
        }
        sectioned('ootheca', profile, froth, coat('hatchCase', ['#cca87a', '#d9c19b', '#c29a72'], undefined, true));
        sweep(
          'hatchSeam',
          profile.map(([y, w, d]) => [0, y, d, Math.min(1.3, w * 0.25)]),
          seam,
          'white',
          8,
          56,
        );
      },
      0,
      1.08,
      R + 0.008,
    ),
  );
}

export function mantis() {
  group(post.x, 0, post.z, yaw, () => {
    eggCase();

    // Abdomen, wings and the six legs that grip the pole sway together
    // about the pole's axis.
    animateParts(
      0,
      0,
      0,
      (m, t) => {
        think(t);
        m.makeRotationY(swayOf(t));
      },
      () => {
        mm(
          () => {
            sectioned(
              'mantisBody',
              [
                [-32, 0],
                [-28, 3.7, 3],
                [-17, 6, 4],
                [-6, 7, 6],
                [7, 7.4, 5.5],
                [21, 5.5, 4.6],
                [33, 4.8, 4, 1],
                [42, 2.6, 2, 1],
                [44, 0, 0, 1],
              ],
              0xffffff,
              bands('mantisSegments', '#a69e5a', '#848841', 9),
            );
            for (const s of [-1, 1])
              group(
                s * 3,
                0,
                6,
                0,
                () => {
                  sectioned(
                    'mantisWing',
                    [
                      [-28, 0],
                      [-22, 2.2, 0.6],
                      [-11, 3.3, 0.86],
                      [10, 4.1, 0.95],
                      [24, 3.3, 0.89],
                      [31, 0],
                    ],
                    straw,
                  );
                  sweep(
                    'mantisVein' + s,
                    [
                      [s * 0.2, -28, 0, 0],
                      [s * 2.3, -17, 0.57, 0.35],
                      [s * 3.8, 9, 0.64, 0.54],
                      [s * 2.6, 25, 0.65, 0.48],
                      [0, 31, 0, 0],
                    ],
                    leaf,
                  );
                  for (let i = 0; i < 6; i++) line(2.75 * s, 19 - i * 5, 0.72, -2 * s, 11 - i * 5, 0.85, 0.11, joint);
                },
                1,
                0.05,
                0,
              );
            sweep(
              'mantisNeck',
              [
                [0, 34, 1, 3.5],
                [0, 45, 2, 2.2],
                [0, 60, 3, 2.3],
                [0, 71, 5, 1.6],
              ],
              body,
            );
          },
          0,
          1.385,
          0.052,
        );
        for (const s of [-1, 1]) {
          // Middle legs reach up and round the pole, hind legs down.
          const fm = 0.75,
            fh = 0.86;
          leg([s * 0.004, 1.421, 0.051], [s * 0.021, 1.428, 0.058], [s * R * sin(fm), 1.437, R * cos(fm)], 0.0009);
          leg([s * 0.004, 1.412, 0.05], [s * 0.023, 1.394, 0.057], [s * R * sin(fh), 1.368, R * cos(fh)], 0.0009);
        }
      },
      9,
    );

    // The raptorial forelegs, folded as if in prayer. They lift on a touch.
    animateParts(
      shoulder.x,
      shoulder.y,
      shoulder.z,
      (m, t) => {
        think(t);
        const r = state.raise;
        swayAbout(m, shoulder, swayOf(t));
        m.multiply(roll.makeRotationX(-0.95 * r + 0.06 * sin(t * 0.9)));
      },
      () => {
        for (const s of [-1, 1]) {
          const c = [s * 0.006, 1.436, 0.064],
            f = [s * 0.0065, 1.453, 0.072],
            tb = [s * 0.0055, 1.439, 0.0685];
          sweep(
            'mantisCoxa' + s,
            [
              [s * 0.002, 1.448, 0.058, 0.00155],
              [...c, 0.0014],
              [s * 0.0063, 1.444, 0.068, 0.0024],
              [...f, 0.0014],
            ],
            body,
          );
          sweep(
            'mantisBlade' + s,
            [
              [...f, 0.00114],
              [...tb, 0.00068],
              [s * 0.004, 1.437, 0.066, 0],
            ],
            joint,
          );
          for (let j = 0; j < 5; j++)
            line(
              s * 0.006,
              1.44 + j * 0.002,
              0.067 + j * 0.001,
              s * 0.006,
              1.439 + j * 0.002,
              0.069 + j * 0.001,
              0.00019,
              joint,
            );
          // The black-ringed spot inside the coxa she flashes when she rears.
          add('ball', s * 0.0045, 1.441, 0.0615, 0.0022, 0.0028, 0.0018, pupil, 'white');
        }
      },
      9,
    );

    // The head, turning on its neck to keep the visitor in view.
    animateParts(
      head.x,
      head.y,
      head.z,
      (m, t) => {
        think(t);
        dir.set(sin(state.a) * cos(state.e), sin(state.e), cos(state.a) * cos(state.e));
        swayAbout(m, head, swayOf(t));
        look.lookAt(dir, zero, up);
        const cock = 0.32 * state.raise + 0.08 * sin(t * 0.53);
        m.multiply(look).multiply(roll.makeRotationZ(cock));
      },
      () => {
        const [x, y, z] = [head.x, head.y, head.z];
        mm(
          () =>
            sectioned(
              'mantisFace',
              [
                [-6, 0, 0, 3],
                [-4, 2, 2, 2],
                [-1, 4.6, 3, 1],
                [2, 6, 3, 1],
                [4, 4, 2, 1],
                [4.6, 0, 0, 1],
              ],
              body,
            ),
          x,
          y,
          z,
        );
        for (const s of [-1, 1]) {
          add('ball', x + s * 0.0056, y + 0.0014, z + 0.0016, 0.0048, 0.0052, 0.0046, eyeTint, 'white');
          // The false pupil, which always seems to look straight at you.
          add('ball', x + s * 0.0058, y + 0.0014, z + 0.0038, 0.0014, 0.0016, 0.0008, pupil, 'white');
          mm(
            () =>
              sweep(
                'mantisAntenna' + s,
                [
                  [s * 1.5, 3, 3, 0.31],
                  [s * 5, 14, 4, 0.28],
                  [s * 9, 25, 8, 0.19],
                  [s * 11, 33, 12, 0],
                ],
                joint,
                'white',
                6,
              ),
            x,
            y,
            z,
          );
        }
      },
      9,
    );
  });

  const hand = touch(
    post.x + R + 0.014,
    1.43,
    post.z,
    0.04,
    1.0,
    () => 'Look closer at the mantis',
    (audio) => {
      state.poke = state.last ?? 0;
      audio?.toy?.('whirr', [[86, 0.2]], 0.18);
      if (!state.seen) {
        state.seen = true;
        worked.listen?.('egg', {
          id: 'mantis',
          name: 'She is watching',
          line: 'A praying mantis on the parking sign pole turned her head to watch me go by and raised her forelegs when I came close. The tan bun below her on the pole is her egg case. In May a hundred mantises the size of eyelashes will come out of it.',
        });
      }
    },
    () => state.raise < 0.2,
  );
  return hand;
}
