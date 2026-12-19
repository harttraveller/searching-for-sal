import { mm, sweep, oval, sectioned } from "./assets/wildlife.js";
// The keystone over the middle window of 48's third floor, Ari and Luis's
// front room. In 1892 the carver who cut the lintels for A. Schulte's new
// building gave this one keystone a face: a curly-headed, bearded fellow
// with his cheeks puffed and his lips pursed as if about to whistle. Since
// Ari's piano came up the stairs he has had a great deal to whistle along
// to. A hundred and thirty years of rain have left dark streaks running
// down from his eyes, and a little moss has taken hold in one curl of his
// hair. Nobody on Hudson Street has noticed him.
//
// If you stop and look straight up at him, his eyes come round to follow
// you, very slowly. Keep looking and, once in a long while, he winks.
//
// Building frame: 48 is row i = 1 on the left, group(-4, 0, -8, pi / 2),
// so local (x, y, z) is world (-4 + z, y, -8 - x); local +z faces the
// street. The third floor (floors[2]) starts at y 7.25. The flat lintel
// over each window is a stone box at y 2.619 (front face z 0.283) with a
// cream cap at y 2.715 (front face z 0.353) (facades.js lintel). The bays
// are x = -3.23, 0, 3.23; the keystone sits on the middle one, x 0. The
// tin-can phone is at the bay by the party wall with 50; the ghost sign is
// a floor below.
import * as T from "three";
import { ball, box, ring, group, animateParts, eye, pi } from "./render.js";
import { floors } from "./geography.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, min, max, hypot, atan2, exp } = Math;

const STONE = 0xffefce, // 48's trim (addresses.js row[4].stone)
  FACE = 0xf4e2bf, // the carved face, a shade grubbier
  GRIME = 0xa99877,
  DEEP = 0x6f6352,
  MOSS = 0x5b7a37,
  MOSS2 = 0x7b9443;

// The face in the floor's frame.
const FY = 2.665, // middle of the face
  F = 0.395, // its front surface
  EYE = { y: 2.712, x: 0.034, z: F - 0.008, r: 0.017 };

// World position of the eyes, for working out where a visitor stands.
const floorY = floors[2];
const at = new T.Vector3(-4 + EYE.z, floorY + EYE.y, -8);

const rand = variation(48192);
const state = {
  last: -1,
  yaw: 0,
  pitch: 0.12,
  watched: 0, // seconds of being looked at
  nextWink: rand(7, 12),
  wink: -10, // time the last wink began
  want: false,
  met: false,
};
const look = new T.Vector3(),
  ahead = new T.Vector3();

function think(time) {
  if (time === state.last) return;
  const dt = state.last < 0 ? 0 : min(0.1, max(0, time - state.last));
  state.last = time;

  // Where the visitor is, in the face's own frame: local x is world -z,
  // local z is world +x.
  look.copy(eye.position).sub(at);
  const dx = -look.z,
    dy = look.y,
    dz = look.x;
  const dist = hypot(dx, dy, dz);
  eye.getWorldDirection(ahead);
  const facing = dist > 0 ? -ahead.dot(look) / dist : 0;
  const seen = dz > 0.3 && dist < 18 && facing > 0.9;

  let yaw = 0,
    pitch = 0.12; // at rest he gazes a little down into the street
  if (seen) {
    state.watched += dt;
    yaw = max(-0.42, min(0.42, atan2(dx, dz)));
    pitch = max(-0.45, min(0.55, -atan2(dy, hypot(dx, dz))));
  }
  // Stone eyes turn slowly.
  const k = 1 - exp(-dt * (seen ? 0.9 : 0.5));
  state.yaw += (yaw - state.yaw) * k;
  state.pitch += (pitch - state.pitch) * k;

  if (state.want) {
    state.want = false;
    if (time - state.wink > 1.2) state.wink = time;
  } else if (seen && state.watched > state.nextWink) {
    state.wink = time;
    state.nextWink = state.watched + rand(14, 32);
  }
}

// 0 open, 1 shut: down quick, a held moment, up slow.
function shut(time) {
  const t = time - state.wink;
  if (t < 0 || t > 0.75) return 0;
  if (t < 0.14) {
    const u = t / 0.14;
    return u * u * (3 - 2 * u);
  }
  if (t < 0.36) return 1;
  const u = (t - 0.36) / 0.39;
  return 1 - u * u * (3 - 2 * u);
}

const turn = new T.Euler(),
  spin = new T.Quaternion(),
  zero = new T.Vector3(),
  unit = new T.Vector3(1, 1, 1);

function eyeball(s = 1) {
  animateParts(
    s * EYE.x,
    EYE.y,
    EYE.z,
    (m, time) => {
      think(time);
      spin.setFromEuler(turn.set(state.pitch, state.yaw, 0, "YXZ"));
      m.compose(zero, spin, unit);
      return false;
    },
    () => {
      mm(
        () => {
          oval(0, 0, 0, 34, 32, 34, FACE);
          ring(0, 0, 15.9, 6.1, 0.75, GRIME);
          oval(0, 0, 16.6, 11, 12, 3, DEEP);
          oval(-1, 1, 17.9, 3, 3, 1, GRIME);
        },
        s * EYE.x,
        EYE.y,
        EYE.z,
      );
    },
    30,
  );
}

// The upper lids are heavy stone hoods. The one on his right (the
// visitor's left) is the one that winks.
function lid(s = 1, winks = false) {
  animateParts(
    s * EYE.x,
    EYE.y,
    EYE.z,
    (m, time) => {
      think(time);
      const a = 0.18 + (winks ? shut(time) * 1.02 : 0);
      m.makeRotationX(a);
      return false;
    },
    () => {
      mm(
        () => {
          sectioned(
            "whistlerLid",
            [
              [3, 17, 16, 2],
              [5, 19, 17, 2],
              [8, 18, 16, 2],
              [12, 15, 13, 2],
              [16, 10, 10, 2],
              [19, 0, 0, 2],
            ],
            FACE,
          );
          sweep(
            "whistlerRim",
            [
              [-18, 4, 3, 0.9],
              [-13, 5, 13, 1.6],
              [0, 5, 19, 2],
              [13, 5, 13, 1.6],
              [18, 4, 3, 0.9],
            ],
            GRIME,
          );
        },
        s * EYE.x,
        EYE.y,
        EYE.z,
      );
    },
    30,
  );
}

// The mouth pulls a little to one side when he winks.
function mouth() {
  animateParts(
    0,
    2.596,
    F - 0.006,
    (m, time) => {
      think(time);
      const w = shut(time);
      m.makeRotationZ(-0.22 * w);
      m.setPosition(-0.004 * w, 0.003 * w, 0);
      return false;
    },
    () => {
      // Pursed lips, a ring of stone round a small dark O.
      mm(
        () => {
          group(
            0,
            0,
            0,
            0,
            () =>
              sectioned(
                "whistlerLips",
                [
                  [0, 18, 12],
                  [7, 17, 11],
                  [14, 12, 8],
                  [17, 10, 7],
                  [19, 8, 6],
                  [17, 5, 3],
                  [9, 5, 3],
                ],
                FACE,
              ),
            1,
            pi / 2,
          );
          oval(0, 0, 13, 10, 6, 4, DEEP);
        },
        0,
        2.596,
        F - 0.006,
      );
    },
    30,
  );
}

function curls(cx = 0, cy = 0, r = 0.118, from = 0.25, to = pi - 0.25, n = 7, size = 0.046, z = 0, seed = 921) {
  const v = variation(seed);
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / (n - 1),
      q = size * v(0.94, 1.12);
    group(
      cx + r * cos(a),
      cy + r * sin(a),
      z + v(-0.002, 0.002),
      0,
      () => {
        oval(0, 0, 0.1, 1.12, 1, 0.65, FACE);
        const spiral = Array.from({ length: 23 }, (_, j) => {
          const t = j / 22,
            b = pi * (t * 3.1 + 0.18),
            d = 0.57 - 0.52 * t;
          return [d * cos(b), d * sin(b), 0.18 + t * 0.32, 0.191 - 0.105 * t];
        });
        sweep("carvedScroll", spiral, FACE, "white", 10, 34);
      },
      q,
      0,
      a,
    );
  }
}

export function keystoneFace() {
  // For checking renders: __duetKeystone.wink() starts a wink.
  globalThis.__duetKeystone = { wink: () => (state.want = true), state };
  group(-4, 0, -8, pi / 2, () =>
    group(0, floorY, 0, 0, () => {
      // The keystone, standing a little proud of the lintel and its cap,
      // flaring at the top as keystones do.
      box(0, 2.635, 0.25, 0.26, 0.29, 0.24, STONE);
      box(0, 2.83, 0.255, 0.31, 0.1, 0.25, STONE);
      box(0, 2.884, 0.27, 0.33, 0.012, 0.26, STONE);

      // The face: a broad oval with a heavy brow.
      oval(0, FY, F - 0.03, 0.2, 0.27, 0.06, FACE);
      for (const s of [-1, 1]) {
        mm(
          () => {
            sweep(
              "stoneBrow" + s,
              [
                [4 * s, 21, 9, 4],
                [21 * s, 24, 12, 10],
                [49 * s, 28, 9, 10],
                [70 * s, 19, 1, 3],
              ],
              FACE,
            );
            oval(s * 34, 0, 2, 44, 34, 14, DEEP);
            sweep(
              "stoneRim" + s,
              [
                [14 * s, 0, 6, 3],
                [23 * s, -11, 11, 4],
                [37 * s, -14, 13, 4],
                [51 * s, -8, 11, 4],
                [57 * s, 1, 5, 2],
              ],
              FACE,
            );
            oval(s * 50, -74, 0, 56, 50, 36, FACE);
            sweep(
              "whisker" + s,
              [
                [0, -90, 9, 4],
                [11 * s, -88, 17, 8],
                [25 * s, -91, 18, 9],
                [49 * s, -90, 14, 7],
                [59 * s, -82, 13, 5],
                [53 * s, -78, 12, 1],
              ],
              FACE,
            );
          },
          0,
          EYE.y,
          EYE.z,
        );
        // Rain has run from his eyes for a century: two dark streaks.
        box(s * (EYE.x + 0.004), 2.68, F + 0.002, 0.004, 0.03, 0.004, GRIME);
        box(s * (EYE.x + 0.006), 2.585, F - 0.001, 0.004, 0.05, 0.004, GRIME);
        box(s * (EYE.x - 0.008), 2.575, F - 0.002, 0.003, 0.04, 0.004, GRIME);
      }
      // A long nose with a bump in it, and two nostrils.
      ball(0, 2.668, F + 0.006, 0.026, 0.056, 0.03, FACE);
      ball(0, 2.646, F + 0.012, 0.03, 0.022, 0.026, FACE);
      for (const s of [-1, 1]) ball(s * 0.008, 2.641, F + 0.016, 0.006, 0.005, 0.006, DEEP);

      // Hair, a crown of curls; beard, another ring of them under the chin.
      curls(0, 2.69, 0.118, 0.25, pi - 0.25, 7, 0.046, F - 0.026, 921);
      curls(0, 2.63, 0.088, pi + 0.35, 2 * pi - 0.35, 6, 0.04, F - 0.02, 377);
      ball(0, 2.535, F - 0.022, 0.05, 0.034, 0.03, FACE);
      // Dirt gathers along the top of the stone and under the beard.
      box(0, 2.84, 0.381, 0.28, 0.016, 0.003, GRIME);
      box(0, 2.505, F - 0.04, 0.12, 0.008, 0.004, GRIME);

      // Moss in the curl over his right temple (the visitor's left).
      const v = variation(5150);
      const mx = 0.118 * cos(pi - 0.25 - 0.33),
        my = 2.69 + 0.118 * sin(pi - 0.25 - 0.33);
      for (let i = 0; i < 6; i++) {
        const q = v(0.008, 0.014);
        ball(
          mx + v(-0.016, 0.012),
          my + v(-0.012, 0.012),
          F - 0.004 + v(-0.004, 0.004),
          q,
          q,
          q * 0.7,
          i % 2 ? MOSS : MOSS2,
          "white",
          "fur",
        );
      }

      for (const s of [-1, 1]) {
        eyeball(s);
        lid(s, s < 0);
      }
      mouth();

      touch(0, FY, F + 0.02, 0.22, 22, "Wave at the stone face", (audio) => {
        state.want = true;
        // Stone on stone: a low grind and a click.
        audio?.toy?.(
          "crank",
          [
            [33, 0.6],
            [31, 0.6],
            [36, 1],
          ],
          0.07,
        );
        if (!state.met) {
          state.met = true;
          worked.listen?.("egg", {
            id: "keystone-face",
            name: "The face in the keystone",
            line: "Wave at the bearded stone face over the middle window of Ari and Luis's floor at 48. The 1892 carver left him whistling, and he has had Ari's piano to whistle along to ever since. Look up at him long enough and he winks.",
          });
        }
      });
    }),
  );
}
