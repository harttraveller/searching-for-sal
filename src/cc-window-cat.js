import { mm, sectioned, sweep, paw, catEar, catFace, brindle, bands, clothFold } from './assets/wildlife.js';
// Mina Adler's cat in her front window at 48, second floor. Mina is a
// tailor; the cat sleeps on whatever wool she has left on the sill and
// sheds into it (her story: one piece of green wool "had picked up enough
// cat hair to furnish a second cat"). Today it is sitting up on a folded
// length of that green coating, watching the street. Its head follows
// anyone walking below, and now and then an ear flicks or the end of its
// tail lifts and drops.
import * as T from 'three';
import { add, ball, line, group, section, animateParts, eye, pi } from './render.js';

const { sin, cos, atan2, max, min } = Math;
const fur = 0x7d776e,
  dark = 0x4e4a45,
  pale = 0xcfc6b8,
  green = 0x2f5a3a;

// 48 is building 4, section 1 on the west side; floor 2 is level 1 at
// y 4.1. Its first window from the south is at x -3.23 in the home frame,
// with the inner stool at y 0.461, clear of the moving sash.
const at = { x: -3.23, y: 0.461, z: -0.245 };
const turn = pi / 2;

function cloth() {
  // A folded length of green wool, deeper than the stool, a fold hanging
  // over the room side.
  clothFold(
    'greenWool',
    [
      [-0.119, -0.131],
      [-0.121, -0.139],
      [-0.086, -0.141],
      [-0.012, -0.131],
      [0.014, -0.124],
      [0.023, -0.109],
      [0.022, 0.1],
      [0.018, 0.115],
      [0.011, 0.12],
      [0.005, 0.114],
      [0.004, -0.09],
    ],
    0.46,
    green,
  );
  clothFold(
    'greenTurn',
    [
      [0.023, -0.106],
      [0.021, 0.099],
      [0.025, 0.106],
      [0.032, 0.104],
      [0.035, 0.099],
      [0.035, -0.09],
      [0.032, -0.102],
      [0.023, -0.106],
    ],
    0.423,
    0x355f40,
  );
  // Pale hairs on the dark wool.
  for (let j = 0; j < 16; j++)
    add(
      'box',
      -0.16 + j * 0.021,
      0.0375,
      -0.07 + ((j * 37) % 11) * 0.014,
      0.012,
      0.0006,
      0.002,
      pale,
      'white',
      0,
      j * 0.7,
      0,
      'velvet',
    );
}

// Sitting up, facing +z (the street), the base at the origin.
function body() {
  mm(() => {
    sectioned(
      'sittingTabby',
      [
        [0, 0, 0, -30],
        [3, 53, 60, -30],
        [14, 70, 74, -30],
        [49, 81, 88, -29],
        [88, 77, 84, -22],
        [119, 70, 77, -10],
        [145, 62, 64, 9],
        [173, 56, 55, 25],
        [205, 43, 43, 34],
        [228, 35, 37, 39],
        [243, 0, 0, 40],
      ],
      0xffffff,
      brindle(),
    );
    for (const s of [-1, 1]) {
      group(s * 26, 0, 0, 0, () =>
        sweep(
          'sillForearm',
          [
            [0, 151, 46, 23],
            [0, 102, 58, 20],
            [0, 66, 70, 16],
            [0, 30, 75, 13],
            [0, 10, 81, 11],
          ],
          fur,
        ),
      );
      paw(s * 26, 10, 83, pale);
    }
    sweep(
      'sillTail',
      [
        [-49, 46, -76, 18],
        [-84, 23, -61, 16],
        [-89, 15, 7, 15],
        [-76, 14, 59, 14],
        [-29, 14, 75, 14],
        [36, 15, 49, 14],
        [74, 15, 47, 13],
        [79, 16, 51, 9],
      ],
      0xffffff,
      bands('ashTip', '#a69a88', '#4d423d'),
      14,
    );
  });
}
function headParts() { mm(catFace); }
function ear(s) {
  mm(() => catEar(s));
}

export function windowCat() {
  group(-4, 4.1, -8, turn, () =>
    section(1, true, 1, () =>
      group(at.x, at.y, at.z, 0, () => {
        cloth();
        // Where the cat sits in the world, for working out where to look.
        const world = new T.Vector3(-4 + at.z, 4.1 + at.y + 0.26, -8 - at.x);
        group(0.04, 0.03, 0.02, 0, () => {
          body();
          let yaw = 0,
            pitch = 0,
            last = -1,
            flick = 0,
            lift = 0;
          const E = new T.Euler();
          function look(time) {
            if (time === last) return;
            const dt = last < 0 ? 0 : min(0.1, time - last);
            last = time;
            // The home frame is turned a quarter: local +z is world +x and
            // local +x is world -z.
            const dx = eye.position.x - world.x,
              dz = eye.position.z - world.z,
              dy = eye.position.y - world.y;
            const lx = -dz,
              lz = dx;
            let want = atan2(lx, lz),
              down = 0;
            if (lz < 0.2) want = 0.4 * sin(time * 0.13);
            else down = atan2(-dy, Math.hypot(lx, lz));
            want = max(-1.15, min(1.15, want));
            down = max(-0.3, min(0.75, down));
            yaw += (want - yaw) * min(1, dt * 2.5);
            pitch += (down - pitch) * min(1, dt * 2.5);
            if (time > flick + 3 + 5 * ((sin(time * 1.7) + 1) / 2)) flick = time;
            if (time > lift + 6 + 4 * ((cos(time * 0.9) + 1) / 2)) lift = time;
          }
          const N = [0, 0.235, 0.04];
          const headPose = (m, time) => {
            look(time);
            m.makeRotationFromEuler(E.set(pitch, yaw, 0, 'YXZ'));
            return false;
          };
          // The head turns about the neck.
          animateParts(...N, headPose, () => group(...N, 0, headParts), 30);
          // The undercoat rises and falls.
          animateParts(
            0,
            0.07,
            -0.03,
            (m, t) => void m.makeScale(1, 1 + 0.025 * sin(t * 1.9), 1),
            () => ball(0, 0.07, -0.03, 0.1, 0.06, 0.12, fur, 'white', 'velvet'),
            12,
          );
          // Ears go with the head; the right one flicks now and then.
          for (const s of [-1, 1]) {
            const E2 = [s * 0.024, 0.035, -0.005];
            animateParts(
              ...N,
              (m, time) => {
                headPose(m, time);
                const u = time - flick;
                const f = s > 0 && u < 0.25 ? 0.6 * sin((u / 0.25) * pi) : 0;
                m.multiply(new T.Matrix4().makeTranslation(...E2));
                m.multiply(new T.Matrix4().makeRotationZ(-f * s));
                m.multiply(new T.Matrix4().makeTranslation(-E2[0], -E2[1], -E2[2]));
                return false;
              },
              () => group(N[0] + E2[0], N[1] + E2[1], N[2] + E2[2], 0, () => ear(s)),
              30,
            );
          }
          // The tip of the tail lifts off the paws and drops.
          animateParts(
            0.075,
            0.012,
            0.05,
            (m, time) => {
              const u = time - lift;
              const a = u < 1.2 ? 0.7 * sin((u / 1.2) * pi) : 0;
              m.makeRotationX(-a);
              return false;
            },
            () =>
              mm(() =>
                sweep(
                  'sillTip',
                  [
                    [70, 15, 46, 12],
                    [79, 16, 51, 13],
                    [85, 20, 75, 12],
                    [86, 20, 83, 8],
                    [86, 20, 87, 0],
                  ],
                  dark,
                ),
              ),
            30,
          );
        });
      }),
    ),
  );
}
