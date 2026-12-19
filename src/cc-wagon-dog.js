import { mm, sectioned, coat as pelt, oval, sweep, clothFold, dogHead, dogEar, paw } from './assets/wildlife.js';
// A dog asleep on the back seat of the silver wagon at the Perry end, the
// car nearest the water main work. Somebody on the crew brought him, and
// the blanket hung over the seat back is his. He sleeps curled with his
// chin on his paws. When someone stands close to the car his head comes up
// and follows them, his ears lift, and the end of his tail goes on the
// seat; when they leave he puts his chin down again.
import * as T from 'three';
import { add, ball, line, group, animateParts, eye, pi } from './render.js';
import { lens } from './lens.js';

const { sin, cos, atan2, min, max, hypot } = Math;
const coat = 0xa8743f,
  pale = 0xe4d2b4,
  nose = 0x1c1715,
  collar = 0xb3261e;

// The silver wagon (CLP 1332) stands at (8.611, -19.124) facing north;
// its rear seat cushion tops out at y 0.553 between z -18.40 and -17.92,
// and the blanket hangs over the seat back at x 8.25.
const seat = new T.Vector3(8.64, 0.553, -18.17);

function body() {
  mm(() => {
    sectioned(
      'wagonTrunk',
      [
        [0, 0, 0],
        [6, 145, 77, 7, -46],
        [30, 207, 112, 1, -41],
        [67, 236, 129, 0, -41],
        [98, 232, 128, 4, -40],
        [133, 202, 106, 16, -46],
        [156, 156, 79, 21, -58],
        [171, 83, 41, 33, -92],
        [175, 0, 0, 40, -104],
      ],
      0xffffff,
      pelt('retriever', ['#926033', '#a46b38', '#c29460', '#ebcba0'], undefined, true),
    );
    for (const s of [-1, 1]) {
      group(0, 0, -95 + 39 * s, 0, () => {
        sweep(
          'retrieverLeg',
          [
            [94, 76, 0, 46],
            [134, 36, 0, 33],
            [193, 24, 0, 24],
            [250, 19, 0, 16],
            [286, 17, 0, 14],
          ],
          coat,
        );
        group(284, 16, 0, pi / 2, () => paw(0, 0, 0, pale), 1.46);
      });
    }
    sweep(
      'wagonHock',
      [
        [-216, 81, 64, 47],
        [-222, 52, 112, 43],
        [-162, 31, 137, 26],
        [-122, 23, 146, 18],
      ],
      coat,
    );
    group(-155, 0, 47, -pi / 2, () =>
      clothFold(
        'blanketTurn',
        [
          [18, -167],
          [66, -153],
          [123, -128],
          [162, -77],
          [177, -35],
          [178, 30],
          [164, 88],
          [129, 120],
          [63, 147],
          [20, 160],
          [24, 154],
          [67, 140],
          [129, 111],
          [152, 84],
          [171, 30],
          [168, -35],
          [152, -75],
          [116, -120],
          [62, -146],
          [18, -161],
        ],
        291,
        0x74392c,
        'white',
        4,
      ),
    );
  });
}
function head() {
  mm(
    () => {
      dogHead(false);
      sweep(
        'wagonNeck',
        [
          [-83, -15, 0, 63],
          [-19, -5, 0, 57],
          [22, -4, 0, 52],
        ],
        coat,
      );
      group(
        -4,
        -4,
        0,
        0,
        () =>
          sectioned(
            'retrieverCollar',
            [
              [-11, 57],
              [-9, 60],
              [9, 60],
              [11, 57],
              [11, 49],
              [-11, 49],
              [-11, 57],
            ],
            collar,
          ),
        1,
        0,
        pi / 2,
      );
    },
    0,
    0,
    0,
    0,
    0.93,
  );
}
function ear(s) {
  mm(() => dogEar(s, 0x75492b));
}

export function wagonDog() {
  group(seat.x, seat.y, seat.z, 0, () => {
    let up = 0,
      yaw = 0,
      last = -1;
    const E = new T.Euler(),
      neck = [0.18, 0.08, -0.1];
    function think(time) {
      if (time === last) return;
      const dt = last < 0 ? 0 : min(1, time - last);
      last = time;
      const dx = eye.position.x - seat.x,
        dz = eye.position.z - seat.z,
        near = lens.height > 0.2 && hypot(dx, dz) < 3.6;
      up += ((near ? 1 : 0) - up) * min(1, dt * (near ? 3 : 0.6));
      // Face the person: the head's rest direction is +x.
      const want = near ? max(-1.2, min(1.2, atan2(-dz, dx))) : 0;
      yaw += (want - yaw) * min(1, dt * 3);
    }
    const headPose = (m, time) => {
      think(time);
      // Chin on the paws when asleep; lifted and turned when awake.
      const breathe = (1 - up) * 0.02 * sin(time * 1.3);
      m.makeRotationFromEuler(E.set(0, yaw * up, -0.1 * (1 - up) + 0.15 * up + breathe, 'YXZ'));
      return false;
    };
    animateParts(
      ...neck,
      (m, t) => {
        think(t);
        m.makeScale(1, 1 + 0.03 * sin(t * 1.3) * (1 - up), 1);
        return false;
      },
      body,
      25,
    );
    animateParts(...neck, headPose, () => group(...neck, 0, head), 25);
    for (const s of [-1, 1])
      animateParts(
        ...neck,
        (m, time) => {
          headPose(m, time);
          // Ears go from soft and flat to half up.
          m.multiply(new T.Matrix4().makeTranslation(0.047, 0.034, s * 0.037));
          m.multiply(new T.Matrix4().makeRotationX(-s * (0.5 - 0.46 * up)));
          m.multiply(new T.Matrix4().makeTranslation(-0.047, -0.034, -s * 0.037));
          return false;
        },
        () => group(neck[0] + 0.047, neck[1] + 0.034, neck[2] + s * 0.037, 0, () => ear(s)),
        25,
      );
    // The tail end on the seat, which thumps when he is awake.
    animateParts(
      -0.28,
      0.04,
      0.1,
      (m, time) => {
        think(time);
        m.makeRotationY(up * 0.5 * sin(time * 9));
        return false;
      },
      () => {
        mm(() =>
          sweep(
            'wagonTail',
            [
              [-231, 58, 86, 28],
              [-280, 40, 100, 23],
              [-254, 27, 180, 21],
              [-161, 22, 204, 18],
              [-101, 19, 192, 13],
              [-75, 18, 185, 0],
            ],
            0xffffff,
            pelt('wagonBrush', ['#ead1ae', '#c89660', '#ac743e'], undefined, true),
          ),
        );
      },
      25,
    );
  });
}
