import { loft } from '../assets/profiles.js';
// 47, fourth floor, at the foot of the flue casing: a house cricket, at
// 8 mm. Crickets keep to warm masonry in old houses, and this one has come
// up the chase from the pizzeria's oven to the warm floor at its foot. To
// someone eight millimetres tall she is the size of a horse: a female (the
// spike of her ovipositor behind), her feelers longer than her body,
// sweeping the air, her palps working at a crumb of crust.
// Built in the storey's frame at (x, z), facing 'yaw'.
import { add, animateParts, ball, group, line } from '../render.js';
import { around, found, pi } from './kit-45-47.js';

const tan = 0xb08a5a,
  dark = 0x5a3e22,
  pale = 0xd8b88a;

export function cricket47(x, z, yaw) {
  group(x, 0, z, yaw, () => {
    // Head, the shield behind it, the body in segments, all on six legs.
    const body = loft(
      'houseCricket',
      [
        [-11, 0],
        [-9, 1.8, 1.5, 0.6],
        [-4, 2.5, 1.7, 0.32],
        [2, 2.91, 2],
        [4, 2.5, 1.9],
        [7, 2.32, 1.95],
        [8, 1.6, 1.71],
        [10, 2.21, 2.15],
        [11.25, 1.74, 1.97],
        [11.8, 0],
      ],
      14,
    );
    add(body, 0, 0.0042, 0, 0.001, 0.001, 0.001, tan, 'white', pi / 2);
    for (const s of [-1, 1]) {
      add('ball', s * 0.0011, 0.00565, -0.003, 0.0029, 0.00134, 0.014, 0x72502e, 'white', -0.06, 0, 0, 'petal');
      ball(s * 0.00172, 0.005, 0.01022, 0.00149, 0.00178, 0.0014, 0x1a1208);
      for (const [z, knee, foot] of [
        [0.0055, 0.0065, 0.0095],
        [0.002, 0.0015, 0.0025],
      ]) {
        line(s * 0.0018, 0.0035, z, s * 0.004, 0.0044, knee, 0.00045, tan);
        line(s * 0.004, 0.0044, knee, s * 0.0058, 0.00029, foot, 0.00029, dark);
        line(s * 0.0058, 0.00029, foot, s * 0.00665, 0.00013, foot + 0.00079, 0.00019, pale);
      }
      const thigh = loft(
        'cricketFemur',
        [
          [-0.5, 0.32],
          [-0.31, 0.62],
          [0, 0.57],
          [0.36, 0.31],
          [0.5, 0.21],
        ],
        10,
      );
      line(s * 0.002, 0.0036, -0.002, s * 0.0042, 0.0072, -0.0085, 0.001, pale, thigh);
      line(s * 0.0042, 0.0072, -0.0085, s * 0.0046, 0.00037, -0.0055, 0.00035, tan);
      line(s * 0.0046, 0.00037, -0.0055, s * 0.0058, 0.00021, -0.003, 0.00028, dark);
      for (let k = 0; k < 4; k++)
        line(
          s * 0.0044,
          0.0056 - k * 0.0012,
          -0.0078 + k * 0.00055,
          s * 0.0052,
          0.0058 - k * 0.0012,
          -0.0076 + k * 0.0006,
          0.00012,
          dark,
        );
      // Two cerci, and between them the ovipositor.
      line(s * 0.0008, 0.0034, -0.0105, s * 0.0028, 0.0042, -0.0175, 0.00018, tan);
      // The palps, working.
      animateParts(
        s * 0.001,
        0.0025,
        0.0112,
        (m) => {
          const t = performance.now() / 1000;
          m.makeRotationX(0.3 * Math.sin(t * 7 + s));
        },
        () => line(s * 0.001, 0.0025, 0.0112, s * 0.0014, 0.0006, 0.0128, 0.0002, pale),
        0.5,
      );
      // The feelers, sweeping slowly, each in five joints.
      animateParts(
        s * 0.0012,
        0.0058,
        0.0112,
        (m) => {
          const t = performance.now() / 1000;
          m.makeRotationY(0.25 * Math.sin(t * 0.9 + s * 1.3) + 0.1 * Math.sin(t * 2.3));
        },
        () => {
          let p = [s * 0.0012, 0.0058, 0.0112];
          for (let k = 1; k <= 6; k++) {
            const q = [s * (0.0012 + k * 0.004), 0.0058 + 0.004 * Math.sin(k * 0.5), 0.0112 + k * 0.0045];
            line(p[0], p[1], p[2], q[0], q[1], q[2], 0.00011, dark);
            p = q;
          }
        },
        0.6,
      );
    }
    line(0, 0.0033, -0.0105, 0, 0.0028, -0.026, 0.0002, dark);
    // The crumb of crust she is at.
    ball(0.0005, 0.0018, 0.016, 0.006, 0.0036, 0.0052, 0xc89a5a);
    ball(0.0012, 0.0024, 0.0158, 0.004, 0.0022, 0.0034, 0xe8cf9e);
  });
  found(
    around(x, z, 0.06, [0.008], 0.03),
    '47-4-cricket',
    'By the warm flue',
    'You came face to face with a house cricket at the foot of Luca’s flue at 8 mm.',
  );
  void pi;
}
